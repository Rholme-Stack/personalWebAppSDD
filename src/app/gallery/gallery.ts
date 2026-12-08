/** Data and rules of the Instagram gallery (feature 009). See specs/009-carrusel-instagram/data-model.md. */

export const MAX_POSTS = 24;
export const MAX_CAPTION_LENGTH = 2200;
export const MAX_ALT_LENGTH = 1000;
/** After the visitor touches, scrolls or closes something, the strip waits this long (HU-3, HU-4). */
export const RESUME_DELAY_MS = 3000;

/** One post of public/instagram/posts.json, written by tools/instagram. */
export interface GalleryPost {
  readonly id: string;
  /** Always instagram/<id>.<jpg|png|webp>: the page never loads images from anywhere else. */
  readonly image: string;
  readonly caption: string;
  readonly alt: string | null;
}

/** Everything that can stop the strip; it moves only when none of it applies (HU-2 to HU-5). */
export interface AutoplayState {
  readonly reducedMotion: boolean;
  readonly userPaused: boolean;
  readonly hovering: boolean;
  readonly keyboardFocus: boolean;
  readonly expandedCaptions: number;
  readonly viewerOpen: boolean;
  readonly touching: boolean;
  /** On screen, with the tab visible. */
  readonly visible: boolean;
  /** Time (ms) from which it may move again; 0 when nothing is pending. */
  readonly resumeAt: number;
  readonly now: number;
}

const ID_PATTERN = /^\d{1,30}$/;
const FIELDS = ['alt', 'caption', 'id', 'image'];

/** The valid posts of the gallery file, in order; anything else is dropped (Art. V). */
export function parseGallery(json: unknown): GalleryPost[] {
  const posts = isRecord(json) ? json['posts'] : undefined;
  if (!Array.isArray(posts)) {
    return [];
  }
  const seen = new Set<string>();
  const result: GalleryPost[] = [];
  for (const raw of posts) {
    const post = toPost(raw);
    if (post && !seen.has(post.id)) {
      seen.add(post.id);
      result.push(post);
      if (result.length === MAX_POSTS) {
        break;
      }
    }
  }
  return result;
}

function toPost(raw: unknown): GalleryPost | null {
  if (!isRecord(raw) || Object.keys(raw).sort().join() !== FIELDS.join()) {
    return null;
  }
  const { id, image, caption, alt } = raw;
  if (typeof id !== 'string' || !ID_PATTERN.test(id)) {
    return null;
  }
  if (typeof image !== 'string' || !new RegExp(`^instagram/${id}\\.(jpg|png|webp)$`).test(image)) {
    return null;
  }
  if (typeof caption !== 'string' || caption.length > MAX_CAPTION_LENGTH) {
    return null;
  }
  if (
    alt !== null &&
    (typeof alt !== 'string' || alt.length === 0 || alt.length > MAX_ALT_LENGTH)
  ) {
    return null;
  }
  return { id, image, caption, alt };
}

export function autoplayAllowed(state: AutoplayState): boolean {
  return (
    !state.reducedMotion &&
    !state.userPaused &&
    !state.hovering &&
    !state.keyboardFocus &&
    state.expandedCaptions === 0 &&
    !state.viewerOpen &&
    !state.touching &&
    state.visible &&
    state.now >= state.resumeAt
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
