import {
  Component,
  DestroyRef,
  ElementRef,
  afterRenderEffect,
  computed,
  inject,
  resource,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { LanguageService } from '../../i18n/language.service';
import { GalleryPost, RESUME_DELAY_MS, autoplayAllowed } from '../gallery';
import { GalleryService } from '../gallery.service';
import { PhotoViewer } from '../photo-viewer/photo-viewer';

/** Slow enough to read the captions while they pass (HU-2). */
const SPEED_PX_PER_SECOND = 30;
/** A longer gap between frames (a busy main thread) does not turn into a jump. */
const MAX_FRAME_MS = 100;

type Copy = 'before' | 'main' | 'after';

/**
 * The Instagram posts in a strip that moves by itself from right to left (feature 009).
 *
 * It is a native horizontal scroll, so fingers, the wheel and the keyboard work as usual. To
 * loop, the posts are repeated before and after the main copy (hidden from assistive technology)
 * and the scroll jumps one copy back or forward where both look the same. A requestAnimationFrame
 * loop moves it; it reads and writes scrollLeft directly, outside change detection.
 */
@Component({
  selector: 'app-photo-strip',
  imports: [PhotoViewer],
  styleUrl: './photo-strip.css',
  templateUrl: './photo-strip.html',
})
export class PhotoStrip {
  protected readonly t = inject(LanguageService).t;
  private readonly gallery = inject(GalleryService);

  protected readonly posts = resource({ loader: () => this.gallery.load() });
  protected readonly list = computed(() => (this.posts.hasValue() ? this.posts.value() : []));

  protected readonly reducedMotion = signal(false);
  /** The posts are much wider than the strip, so the copies never show an edge. */
  private readonly canLoop = signal(false);
  protected readonly moves = computed(() => this.canLoop() && !this.reducedMotion());
  protected readonly copies = computed<readonly Copy[]>(() =>
    this.moves() ? ['before', 'main', 'after'] : ['main'],
  );

  protected readonly userPaused = signal(false);
  /** Ids of the captions opened with "See more". */
  protected readonly expanded = signal<ReadonlySet<string>>(new Set());
  /** Ids of the captions longer than three lines, which get the button. */
  protected readonly clamped = signal<ReadonlySet<string>>(new Set());
  protected readonly viewerPost = signal<GalleryPost | null>(null);

  private readonly strip = viewChild<ElementRef<HTMLElement>>('strip');
  private readonly viewport = viewChild<ElementRef<HTMLElement>>('viewport');

  // Read on every frame: plain fields, not signals.
  private hovering = false;
  private keyboardFocus = false;
  private touching = false;
  /** Scrolled by the visitor (finger, wheel, arrows) and not settled yet. */
  private userScrolling = false;
  private onScreen = true;
  private resumeAt = 0;
  /** Where the strip is, with decimals: browsers may round scrollLeft to whole pixels. */
  private position = 0;
  /** Start and width of the main copy, measured after each render and resize. */
  private loop = { start: 0, width: 0 };
  /** Distance from one card to the next, for the arrows. */
  private stepSize = 0;
  private placed = false;
  private trigger: HTMLElement | null = null;

  constructor() {
    this.watchReducedMotion();

    // After each render that may change sizes: measure captions, loop and arrows.
    afterRenderEffect(() => {
      this.list();
      this.copies();
      this.expanded();
      this.t();
      const viewport = this.viewport()?.nativeElement;
      if (viewport) {
        untracked(() => this.measure(viewport));
      }
    });

    // Listeners, observers and the frame loop live while the strip is on the page.
    afterRenderEffect((onCleanup) => {
      const strip = this.strip()?.nativeElement;
      const viewport = this.viewport()?.nativeElement;
      if (strip && viewport) {
        onCleanup(this.listen(strip, viewport));
      }
    });
  }

  protected altOf(post: GalleryPost): string {
    return post.alt ?? this.t().photos.defaultAlt;
  }

  protected captionId(copy: Copy, post: GalleryPost): string {
    return `caption-${copy}-${post.id}`;
  }

  protected togglePause(): void {
    this.userPaused.update((paused) => !paused);
    this.resumeAt = 0;
  }

  protected toggleCaption(id: string): void {
    const expanded = new Set(this.expanded());
    if (expanded.delete(id)) {
      this.waitBeforeMoving();
    } else {
      expanded.add(id);
    }
    this.expanded.set(expanded);
  }

  /** One card back or forward. Counts as an interaction, like the finger. */
  protected step(direction: -1 | 1): void {
    const viewport = this.viewport()?.nativeElement;
    if (!viewport) {
      return;
    }
    this.userScrolling = true;
    this.waitBeforeMoving();
    viewport.scrollBy({
      left: direction * (this.stepSize || viewport.clientWidth * 0.8),
      behavior: this.reducedMotion() ? 'auto' : 'smooth',
    });
  }

  protected open(post: GalleryPost, event: Event): void {
    this.trigger = event.currentTarget as HTMLElement;
    this.viewerPost.set(post);
  }

  protected closeViewer(): void {
    this.viewerPost.set(null);
    this.waitBeforeMoving();
    this.trigger?.focus();
    this.trigger = null;
  }

  private measure(viewport: HTMLElement): void {
    const expanded = this.expanded();
    const clamped = new Set<string>();
    for (const caption of viewport.querySelectorAll<HTMLElement>('.track.main .caption')) {
      const id = caption.dataset['post'] ?? '';
      if (expanded.has(id) || caption.scrollHeight > caption.clientHeight + 1) {
        clamped.add(id);
      }
    }
    if (!sameIds(clamped, this.clamped())) {
      this.clamped.set(clamped);
    }

    const main = viewport.querySelector<HTMLElement>('.track.main');
    const after = viewport.querySelector<HTMLElement>('.track.after');
    this.canLoop.set(!!main && main.scrollWidth > 2 * viewport.clientWidth);

    const cards = main?.querySelectorAll<HTMLElement>('.card') ?? [];
    this.stepSize =
      cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : (cards[0]?.offsetWidth ?? 0);

    if (main && after) {
      this.loop = { start: main.offsetLeft, width: after.offsetLeft - main.offsetLeft };
      if (!this.placed) {
        this.position = this.loop.start;
        viewport.scrollLeft = this.position;
        this.placed = true;
      }
    } else {
      this.loop = { start: 0, width: 0 };
      this.placed = false;
    }
  }

  /** Jumps one copy back or forward when the strip leaves the middle copy. Nothing changes on screen. */
  private wrap(viewport: HTMLElement): void {
    const { start, width } = this.loop;
    if (width <= 0) {
      return;
    }
    const offset = this.position - start;
    const shift = offset > width / 2 ? -width : offset < -width / 2 ? width : 0;
    if (shift !== 0) {
      this.position += shift;
      viewport.scrollLeft = this.position;
    }
  }

  private waitBeforeMoving(): void {
    this.resumeAt = Date.now() + RESUME_DELAY_MS;
  }

  /** Registers everything the strip listens to and returns how to undo it. */
  private listen(strip: HTMLElement, viewport: HTMLElement): () => void {
    const passive = { passive: true };
    const controller = new AbortController();
    const on = (target: EventTarget, type: string, listener: (event: Event) => void) =>
      target.addEventListener(type, listener, { ...passive, signal: controller.signal });

    // Only a real mouse hovers: on a phone, a tap would otherwise leave the strip stopped.
    on(strip, 'pointerenter', (event) => {
      this.hovering ||= (event as PointerEvent).pointerType === 'mouse';
    });
    on(strip, 'pointerleave', (event) => {
      if ((event as PointerEvent).pointerType === 'mouse') {
        this.hovering = false;
      }
    });
    on(viewport, 'touchstart', () => {
      this.touching = true;
      this.userScrolling = true;
    });
    const release = () => {
      this.touching = false;
      this.waitBeforeMoving();
    };
    on(viewport, 'touchend', release);
    on(viewport, 'touchcancel', release);
    on(viewport, 'wheel', () => {
      this.userScrolling = true;
      this.waitBeforeMoving();
    });
    // The inertia of a swipe ends here: the 3 seconds count from now, and the loop can jump again.
    on(viewport, 'scrollend', () => {
      if (this.userScrolling && !this.touching) {
        this.userScrolling = false;
        this.position = viewport.scrollLeft;
        this.wrap(viewport);
        this.waitBeforeMoving();
      }
    });
    // Stopped while the keyboard is inside; a tap or a click on a photo does not count.
    on(viewport, 'focusin', (event) => {
      this.keyboardFocus = isKeyboardFocus(event.target);
    });
    on(viewport, 'focusout', (event) => {
      const next = (event as FocusEvent).relatedTarget;
      this.keyboardFocus =
        next instanceof Element && viewport.contains(next) && isKeyboardFocus(next);
    });

    let observer: IntersectionObserver | undefined;
    if (typeof IntersectionObserver === 'function') {
      observer = new IntersectionObserver(([entry]) => (this.onScreen = entry.isIntersecting));
      observer.observe(viewport);
    }
    // A new width (rotating the phone, crossing 768px) changes the cards: measure and start again.
    // A new height ("See more") does not move anything.
    let resize: ResizeObserver | undefined;
    if (typeof ResizeObserver === 'function') {
      let width = viewport.clientWidth;
      resize = new ResizeObserver(() => {
        if (viewport.clientWidth !== width) {
          width = viewport.clientWidth;
          this.placed = false;
          this.measure(viewport);
        }
      });
      resize.observe(viewport);
    }

    let frame = 0;
    let last = 0;
    /** scrollLeft as the strip left it on the previous frame (the browser may round it). */
    let written = viewport.scrollLeft;
    const tick = (time: number) => {
      frame = requestAnimationFrame(tick);
      const elapsed = last ? Math.min(time - last, MAX_FRAME_MS) : 0;
      last = time;
      const allowed = autoplayAllowed({
        reducedMotion: this.reducedMotion(),
        userPaused: this.userPaused(),
        hovering: this.hovering,
        keyboardFocus: this.keyboardFocus,
        expandedCaptions: this.expanded().size,
        viewerOpen: this.viewerPost() !== null,
        touching: this.touching,
        visible: this.onScreen && !document.hidden,
        resumeAt: this.resumeAt,
        now: Date.now(),
      });
      if (!allowed || !this.moves()) {
        // Stopped: follow whatever the visitor did, and keep inside the loop when idle.
        this.position = viewport.scrollLeft;
        if (!this.userScrolling && !this.touching) {
          this.wrap(viewport);
        }
        written = viewport.scrollLeft;
        return;
      }
      // Scrolled by something else since the last frame (the browser bringing a focused element
      // into view, a link…): go on from there instead of pulling it back.
      if (Math.abs(viewport.scrollLeft - written) > 1) {
        this.position = viewport.scrollLeft;
      }
      this.position += (SPEED_PX_PER_SECOND * elapsed) / 1000;
      viewport.scrollLeft = this.position;
      this.wrap(viewport);
      written = viewport.scrollLeft;
    };
    if (typeof requestAnimationFrame === 'function') {
      frame = requestAnimationFrame(tick);
    }

    return () => {
      controller.abort();
      observer?.disconnect();
      resize?.disconnect();
      if (frame) {
        cancelAnimationFrame(frame);
      }
    };
  }

  private watchReducedMotion(): void {
    const query = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!query) {
      return;
    }
    const update = () => this.reducedMotion.set(query.matches);
    update();
    query.addEventListener('change', update);
    inject(DestroyRef).onDestroy(() => query.removeEventListener('change', update));
  }
}

function sameIds(a: ReadonlySet<string>, b: ReadonlySet<string>): boolean {
  return a.size === b.size && [...a].every((id) => b.has(id));
}

/** jsdom and old browsers may not know :focus-visible: then any focus counts as keyboard focus. */
function isKeyboardFocus(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) {
    return false;
  }
  try {
    return target.matches(':focus-visible');
  } catch {
    return true;
  }
}
