/** How the bust moves: following the mouse, turning by itself, or still (reduced motion). */
export type MotionMode = 'mouse' | 'auto' | 'still';

export const MAX_YAW = Math.PI / 2;
export const AUTO_TURN_SECONDS = 20;
/** The turn by itself on a computer, from "About Me" on: slower than on a phone (feature 011, HU-3). */
export const DESKTOP_TURN_SECONDS = 30;
/** Speed of the turn at the very bottom of the page, as a share of the speed at the top. */
export const MIN_EXPLODED_TURN_SPEED = 0.15;
/** Smoothing while following the mouse (settles in ~0.4 s). */
export const DAMP_FOLLOW_TAU = 0.12;
/** Smoothing while going back to the front view (~1 s). */
export const DAMP_RETURN_TAU = 0.3;

/** 0 at the top of the page, 1 at the end. */
export function scrollProgress(
  scrollY: number,
  scrollHeight: number,
  viewportHeight: number,
): number {
  const scrollable = scrollHeight - viewportHeight;
  if (scrollable <= 0) {
    return 0;
  }
  return Math.min(1, Math.max(0, scrollY / scrollable));
}

/** Front view with the pointer in the middle, a profile facing the pointer at each edge. */
export function pointerToYaw(x: number, width: number): number {
  const offset = Math.min(1, Math.max(-1, (x / width - 0.5) * 2));
  return offset * MAX_YAW;
}

/** One full turn every AUTO_TURN_SECONDS, never stopping. */
export function autoYaw(seconds: number): number {
  return (seconds / AUTO_TURN_SECONDS) * 2 * Math.PI;
}

/**
 * How much the mouse turns the bust: 1 at the top of the page, fading out in proportion to what
 * has been scrolled, and 0 when "About Me" reaches the top of the window (feature 011, HU-3).
 * `aboutTop` is the distance from the top of the page to "About Me"; pass Infinity if there is none.
 */
export function mouseInfluence(scrollY: number, aboutTop: number): number {
  if (aboutTop <= 0) {
    return 0;
  }
  return Math.min(1, Math.max(0, 1 - scrollY / aboutTop));
}

/**
 * Factor for the turn by itself: 1 at the top, down to MIN_EXPLODED_TURN_SPEED at the very bottom.
 * With the cloud spread out, the particles are far from the axis and cross more screen with the
 * same turn, so it would look faster; slowing the turn down keeps it looking calm (feature 011, HU-3).
 */
export function explodedTurnSpeed(progress: number): number {
  const p = Math.min(1, Math.max(0, progress));
  return 1 - (1 - MIN_EXPLODED_TURN_SPEED) * p;
}

/**
 * The angle the bust has turned by itself. It advances, even slower than autoYaw, in proportion
 * to how little the mouse counts, and, as the mouse takes over, goes back to the nearest front
 * view (a multiple of a full turn) instead of unwinding every turn it made.
 */
export function nextAutoPhase(phase: number, influence: number, dt: number, speed = 1): number {
  const turn = 2 * Math.PI;
  const advance = (1 - influence) * speed * (turn / DESKTOP_TURN_SECONDS) * dt;
  const front = Math.round(phase / turn) * turn;
  const pull = influence * (front - phase) * (1 - Math.exp(-dt / DAMP_RETURN_TAU));
  return phase + advance + pull;
}

/** Exponential smoothing toward a target that does not depend on the frame rate. */
export function damp(current: number, target: number, dt: number, tau: number): number {
  return target + (current - target) * Math.exp(-dt / tau);
}

export function motionMode(env: { reducedMotion: boolean; hasMouse: boolean }): MotionMode {
  if (env.reducedMotion) {
    return 'still';
  }
  return env.hasMouse ? 'mouse' : 'auto';
}
