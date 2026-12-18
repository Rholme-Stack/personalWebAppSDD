import { DESKTOP_TURN_SECONDS, MIN_EXPLODED_TURN_SPEED } from './motion';
import { TestBed } from '@angular/core/testing';
import { BustService } from './bust.service';
import { Constellation } from './constellation';
import { ConstellationRenderer } from './renderer';

describe('Constellation', () => {
  let frames: FrameRequestCallback[];

  function fakeRenderer() {
    return { setNodes: vi.fn(), resize: vi.fn(), draw: vi.fn(), dispose: vi.fn() };
  }

  async function render() {
    const fixture = TestBed.createComponent(Constellation);
    await fixture.whenStable();
    // Let the async start (bust download) finish.
    await new Promise((resolve) => setTimeout(resolve));
    await fixture.whenStable();
    return fixture;
  }

  function canvasOf(fixture: { nativeElement: HTMLElement }) {
    return fixture.nativeElement.querySelector('canvas') as HTMLCanvasElement;
  }

  /** Runs the animation frames queued so far (Angular also queues some for change detection). */
  function runQueuedFrames() {
    frames.splice(0).forEach((callback) => callback(16));
  }

  beforeEach(() => {
    frames = [];
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) =>
      frames.push(callback),
    );
    vi.stubGlobal('cancelAnimationFrame', vi.fn());
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('should be a decorative canvas, hidden from screen readers and keyboard', async () => {
    const canvas = canvasOf(await render());
    expect(canvas.getAttribute('aria-hidden')).toBe('true');
    expect(canvas.hasAttribute('tabindex')).toBe(false);
  });

  it('should stay hidden, without errors, when WebGL2 is not available', async () => {
    const load = vi.spyOn(TestBed.inject(BustService), 'load');

    const fixture = await render();
    runQueuedFrames();
    await fixture.whenStable();

    expect(canvasOf(fixture).classList.contains('ready')).toBe(false);
    expect(load).not.toHaveBeenCalled();
  });

  it('should stay hidden when the bust cannot be loaded', async () => {
    const renderer = fakeRenderer();
    vi.spyOn(ConstellationRenderer, 'create').mockReturnValue(
      renderer as unknown as ConstellationRenderer,
    );
    vi.spyOn(TestBed.inject(BustService), 'load').mockResolvedValue(null);

    const fixture = await render();
    runQueuedFrames();
    await fixture.whenStable();

    expect(canvasOf(fixture).classList.contains('ready')).toBe(false);
    expect(renderer.draw).not.toHaveBeenCalled();
    expect(renderer.dispose).toHaveBeenCalled();
  });

  it('should show the canvas after drawing the first frame', async () => {
    const renderer = fakeRenderer();
    vi.spyOn(ConstellationRenderer, 'create').mockReturnValue(
      renderer as unknown as ConstellationRenderer,
    );
    vi.spyOn(TestBed.inject(BustService), 'load').mockResolvedValue(new Float32Array(3000));

    const fixture = await render();
    runQueuedFrames();
    await fixture.whenStable();

    expect(renderer.setNodes).toHaveBeenCalled();
    expect(renderer.draw).toHaveBeenCalledTimes(1);
    expect(canvasOf(fixture).classList.contains('ready')).toBe(true);
  });

  it('should remove its listeners and stop drawing when destroyed', async () => {
    const renderer = fakeRenderer();
    vi.spyOn(ConstellationRenderer, 'create').mockReturnValue(
      renderer as unknown as ConstellationRenderer,
    );
    vi.spyOn(TestBed.inject(BustService), 'load').mockResolvedValue(new Float32Array(3000));
    const added = vi.spyOn(window, 'addEventListener');
    const removed = vi.spyOn(window, 'removeEventListener');

    const fixture = await render();
    fixture.destroy();

    const addedTypes = added.mock.calls.map(([type]) => type);
    for (const type of ['pointermove', 'pointerout', 'resize']) {
      expect(addedTypes).toContain(type);
      expect(removed.mock.calls.map(([t]) => t)).toContain(type);
    }
    expect(cancelAnimationFrame).toHaveBeenCalled();
    expect(renderer.dispose).toHaveBeenCalled();
  });

  describe('with a mouse (HU-3)', () => {
    const ABOUT_TOP = 800;
    const FRAME_SECONDS = 0.1;
    const FRAMES = 51;
    const AUTO_RATE = (2 * Math.PI) / DESKTOP_TURN_SECONDS;

    /** Draws FRAMES frames, 0.1 s apart, and returns the angle of each one. */
    async function turns(options: { scrollY: number; pointerX: number }) {
      const renderer = fakeRenderer();
      vi.spyOn(ConstellationRenderer, 'create').mockReturnValue(
        renderer as unknown as ConstellationRenderer,
      );
      vi.spyOn(TestBed.inject(BustService), 'load').mockResolvedValue(new Float32Array(3000));
      vi.stubGlobal('matchMedia', (query: string) => ({
        matches: query.includes('hover: hover'),
        addEventListener: () => {},
        removeEventListener: () => {},
      }));
      vi.spyOn(window, 'scrollY', 'get').mockReturnValue(options.scrollY);
      const about = document.createElement('section');
      about.id = 'about';
      vi.spyOn(about, 'getBoundingClientRect').mockReturnValue({
        top: ABOUT_TOP - options.scrollY,
      } as DOMRect);
      document.body.append(about);

      try {
        await render();
        const pointer = new MouseEvent('pointermove', { clientX: options.pointerX });
        Object.defineProperty(pointer, 'pointerType', { value: 'mouse' });
        window.dispatchEvent(pointer);

        for (let i = 0; i < FRAMES; i++) {
          frames.splice(0).forEach((callback) => callback(1 + i * FRAME_SECONDS * 1000));
        }
        return renderer.draw.mock.calls.map(([frame]) => frame.yaw as number);
      } finally {
        about.remove();
      }
    }

    it('should follow the mouse at the top of the page', async () => {
      const yaws = await turns({ scrollY: 0, pointerX: window.innerWidth });
      expect(yaws.at(-1)).toBeGreaterThan(Math.PI / 2 - 0.1);
      expect(yaws.at(-1)).toBeLessThan(Math.PI / 2 + 0.1);
    });

    it('should ignore the mouse in "About Me" and turn by itself, slowly, to the right', async () => {
      const left = await turns({ scrollY: ABOUT_TOP, pointerX: 0 });
      const expected = AUTO_RATE * FRAME_SECONDS * (FRAMES - 1);
      expect(left.at(-1)).toBeCloseTo(expected, 3);
      expect(left.every((yaw, i) => i === 0 || yaw > left[i - 1])).toBe(true);
    });

    it('should turn at the minimum speed at the very bottom of the page', async () => {
      vi.spyOn(document.documentElement, 'scrollHeight', 'get').mockReturnValue(
        window.innerHeight + 3000,
      );
      const yaws = await turns({ scrollY: 3000, pointerX: window.innerWidth });
      const expected = AUTO_RATE * MIN_EXPLODED_TURN_SPEED * FRAME_SECONDS * (FRAMES - 1);
      expect(yaws.at(-1)).toBeCloseTo(expected, 3);
    });

    it('should turn the same in "About Me" wherever the mouse is', async () => {
      const left = await turns({ scrollY: ABOUT_TOP, pointerX: 0 });
      TestBed.resetTestingModule();
      const right = await turns({ scrollY: ABOUT_TOP, pointerX: window.innerWidth });
      expect(right.at(-1)).toBeCloseTo(left.at(-1)!, 5);
    });
  });
});
