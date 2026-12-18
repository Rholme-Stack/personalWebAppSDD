import {
  AUTO_TURN_SECONDS,
  DESKTOP_TURN_SECONDS,
  MIN_EXPLODED_TURN_SPEED,
  autoYaw,
  explodedTurnSpeed,
  damp,
  motionMode,
  mouseInfluence,
  nextAutoPhase,
  pointerToYaw,
  scrollProgress,
} from './motion';

describe('scrollProgress', () => {
  it('should be 0 at the top, 0.5 halfway and 1 at the end of the page', () => {
    expect(scrollProgress(0, 3000, 1000)).toBe(0);
    expect(scrollProgress(1000, 3000, 1000)).toBe(0.5);
    expect(scrollProgress(2000, 3000, 1000)).toBe(1);
  });

  it('should stay within 0..1 when the browser overscrolls', () => {
    expect(scrollProgress(-40, 3000, 1000)).toBe(0);
    expect(scrollProgress(2100, 3000, 1000)).toBe(1);
  });

  it('should be 0 when the page has no scroll', () => {
    expect(scrollProgress(0, 800, 1000)).toBe(0);
    expect(scrollProgress(0, 1000, 1000)).toBe(0);
  });
});

describe('pointerToYaw', () => {
  it('should face the front with the pointer in the middle', () => {
    expect(pointerToYaw(640, 1280)).toBe(0);
  });

  it('should turn to a profile at each edge, facing the pointer', () => {
    expect(pointerToYaw(1280, 1280)).toBeCloseTo(Math.PI / 2);
    expect(pointerToYaw(0, 1280)).toBeCloseTo(-Math.PI / 2);
  });

  it('should not go past a profile outside the window', () => {
    expect(pointerToYaw(1500, 1280)).toBeCloseTo(Math.PI / 2);
    expect(pointerToYaw(-200, 1280)).toBeCloseTo(-Math.PI / 2);
  });
});

describe('autoYaw', () => {
  it('should make a full turn every 20 seconds, without stopping', () => {
    expect(autoYaw(0)).toBe(0);
    expect(autoYaw(5)).toBeCloseTo(Math.PI / 2);
    expect(autoYaw(20)).toBeCloseTo(2 * Math.PI);
    expect(autoYaw(40)).toBeCloseTo(4 * Math.PI);
  });
});

describe('damp', () => {
  it('should move toward the target without passing it', () => {
    const next = damp(0, 1, 0.016, 0.12);
    expect(next).toBeGreaterThan(0);
    expect(next).toBeLessThan(1);
    expect(damp(0, 1, 10, 0.12)).toBeCloseTo(1, 5);
  });

  it('should give the same result whatever the frame rate', () => {
    const twoSteps = damp(damp(0, 1, 0.016, 0.12), 1, 0.016, 0.12);
    expect(damp(0, 1, 0.032, 0.12)).toBeCloseTo(twoSteps, 10);
  });

  it('should stay still when already on the target', () => {
    expect(damp(0.5, 0.5, 0.016, 0.12)).toBe(0.5);
  });
});

describe('motionMode', () => {
  it('should be still with reduced motion, even with a mouse', () => {
    expect(motionMode({ reducedMotion: true, hasMouse: true })).toBe('still');
    expect(motionMode({ reducedMotion: true, hasMouse: false })).toBe('still');
  });

  it('should follow the mouse when there is one', () => {
    expect(motionMode({ reducedMotion: false, hasMouse: true })).toBe('mouse');
  });

  it('should turn by itself without a mouse', () => {
    expect(motionMode({ reducedMotion: false, hasMouse: false })).toBe('auto');
  });
});

describe('mouseInfluence', () => {
  it('should be 1 at the top of the page and 0 when "About Me" reaches the top', () => {
    expect(mouseInfluence(0, 800)).toBe(1);
    expect(mouseInfluence(800, 800)).toBe(0);
  });

  it('should fade out gradually in between', () => {
    expect(mouseInfluence(200, 800)).toBeCloseTo(0.75);
    expect(mouseInfluence(400, 800)).toBeCloseTo(0.5);
    expect(mouseInfluence(600, 800)).toBeCloseTo(0.25);
  });

  it('should stay at 0 below "About Me" and at 1 when the browser overscrolls upwards', () => {
    expect(mouseInfluence(3000, 800)).toBe(0);
    expect(mouseInfluence(-40, 800)).toBe(1);
  });

  it('should keep the mouse when there is no "About Me" to measure', () => {
    expect(mouseInfluence(500, Infinity)).toBe(1);
  });

  it('should not follow the mouse when "About Me" is already at the top', () => {
    expect(mouseInfluence(0, 0)).toBe(0);
    expect(mouseInfluence(0, -10)).toBe(0);
  });
});

describe('nextAutoPhase', () => {
  const TURN = (2 * Math.PI) / DESKTOP_TURN_SECONDS;

  it('should turn slower than on a phone: one turn every 30 s, not 20 s', () => {
    expect(DESKTOP_TURN_SECONDS).toBe(30);
    expect(DESKTOP_TURN_SECONDS).toBeGreaterThan(AUTO_TURN_SECONDS);
    expect(nextAutoPhase(0, 0, 1)).toBeCloseTo(TURN);
    expect(nextAutoPhase(0, 0, 1)).toBeLessThan(autoYaw(1));
    expect(nextAutoPhase(0, 0, 30)).toBeCloseTo(2 * Math.PI);
    expect(nextAutoPhase(2, 0, 0.5)).toBeCloseTo(2 + TURN * 0.5);
  });

  it('should turn to the right, never back', () => {
    expect(nextAutoPhase(1, 0, 0.016)).toBeGreaterThan(1);
  });

  it('should not turn, and go back to the front, while the mouse has full effect', () => {
    const next = nextAutoPhase(1, 1, 0.016);
    expect(next).toBeLessThan(1);
    expect(next).toBeGreaterThan(0);
    expect(nextAutoPhase(1, 1, 10)).toBeCloseTo(0, 5);
  });

  it('should go back to the nearest front view, not unwind every turn made', () => {
    const turns = 3 * 2 * Math.PI;
    expect(nextAutoPhase(turns + 0.5, 1, 10)).toBeCloseTo(turns, 5);
    expect(nextAutoPhase(turns - 0.5, 1, 10)).toBeCloseTo(turns, 5);
  });

  it('should not jump when the effect of the mouse changes a little', () => {
    const a = nextAutoPhase(1, 0.5, 0.016);
    const b = nextAutoPhase(1, 0.51, 0.016);
    expect(Math.abs(a - b)).toBeLessThan(0.001);
  });

  it('should stay put when already at the front with the mouse in control', () => {
    expect(nextAutoPhase(0, 1, 0.016)).toBe(0);
  });
});

describe('explodedTurnSpeed', () => {
  it('should be full speed at the top and the minimum at the very bottom of the page', () => {
    expect(explodedTurnSpeed(0)).toBe(1);
    expect(explodedTurnSpeed(1)).toBeCloseTo(MIN_EXPLODED_TURN_SPEED);
    expect(MIN_EXPLODED_TURN_SPEED).toBe(0.15);
  });

  it('should slow down gradually, never speeding up', () => {
    expect(explodedTurnSpeed(0.5)).toBeCloseTo((1 + MIN_EXPLODED_TURN_SPEED) / 2);
    let last = explodedTurnSpeed(0);
    for (let progress = 0.05; progress <= 1; progress += 0.05) {
      const speed = explodedTurnSpeed(progress);
      expect(speed).toBeLessThanOrEqual(last);
      last = speed;
    }
  });

  it('should stay between the minimum and 100 % if the progress goes out of range', () => {
    expect(explodedTurnSpeed(-1)).toBe(1);
    expect(explodedTurnSpeed(2)).toBeCloseTo(MIN_EXPLODED_TURN_SPEED);
  });
});

describe('nextAutoPhase with a speed factor', () => {
  it('should advance in proportion to the factor', () => {
    const full = nextAutoPhase(0, 0, 1);
    expect(nextAutoPhase(0, 0, 1, 0.3)).toBeCloseTo(full * 0.3);
    expect(nextAutoPhase(0, 0, 1, 1)).toBeCloseTo(full);
  });
});
