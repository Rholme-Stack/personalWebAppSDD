/**
 * What jsdom lacks and the Instagram gallery (feature 009) uses. The components check that these
 * APIs exist before using them; the tests install these stand-ins to exercise that code.
 * `vi` is imported, not global: the app build also type-checks this file (it is not a spec).
 */
import { vi } from 'vitest';

/** The "reduce motion" preference, which a test can change while the page is open. */
export interface FakeReducedMotion {
  change(matches: boolean): void;
}

export function fakeReducedMotion(initial: boolean): FakeReducedMotion {
  const listeners = new Set<() => void>();
  const list = {
    matches: initial,
    media: '(prefers-reduced-motion: reduce)',
    addEventListener: (_type: string, listener: () => void) => listeners.add(listener),
    removeEventListener: (_type: string, listener: () => void) => listeners.delete(listener),
  };
  vi.stubGlobal('matchMedia', () => list);
  return {
    change(matches: boolean) {
      list.matches = matches;
      listeners.forEach((listener) => listener());
    },
  };
}

/** jsdom has <dialog> but not showModal() or close(): the little the photo viewer needs. */
export function installDialogPolyfill(): void {
  const dialog = HTMLDialogElement.prototype as Partial<HTMLDialogElement>;
  dialog.showModal ??= function (this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
  dialog.close ??= function (this: HTMLDialogElement) {
    if (this.hasAttribute('open')) {
      this.removeAttribute('open');
      this.dispatchEvent(new Event('close'));
    }
  };
}

/**
 * jsdom has no layout: every size is 0. This gives sizes to the elements that the strip measures:
 * a caption longer than `clampAfter` characters overflows its three lines, and the track of posts
 * is `trackWidth` wide inside a strip `viewportWidth` wide.
 */
export function fakeStripLayout({
  clampAfter = 100,
  trackWidth = 0,
  viewportWidth = 0,
}: { clampAfter?: number; trackWidth?: number; viewportWidth?: number } = {}): void {
  vi.spyOn(Element.prototype, 'clientHeight', 'get').mockImplementation(function (this: Element) {
    return this.classList.contains('caption') ? 60 : 0;
  });
  vi.spyOn(Element.prototype, 'scrollHeight', 'get').mockImplementation(function (this: Element) {
    return this.classList.contains('caption') && (this.textContent ?? '').length > clampAfter
      ? 120
      : 40;
  });
  vi.spyOn(Element.prototype, 'scrollWidth', 'get').mockImplementation(function (this: Element) {
    return this.classList.contains('track') ? trackWidth : 0;
  });
  vi.spyOn(Element.prototype, 'clientWidth', 'get').mockImplementation(function (this: Element) {
    return this.classList.contains('viewport') ? viewportWidth : 0;
  });
}
