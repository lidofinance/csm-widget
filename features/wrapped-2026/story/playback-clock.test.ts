import { FREE_RUN_MS, PlaybackClock } from './playback-clock';

describe('PlaybackClock', () => {
  let now = 0;
  let nextId = 0;
  const frames = new Map<number, FrameRequestCallback>();

  const advance = (ms: number) => {
    now += ms;
    const pending = [...frames.values()];
    frames.clear();
    pending.forEach((callback) => callback(now));
  };

  beforeEach(() => {
    now = 0;
    nextId = 0;
    frames.clear();
    vi.stubGlobal('performance', { now: () => now });
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      frames.set(++nextId, callback);
      return nextId;
    });
    vi.stubGlobal('cancelAnimationFrame', (id: number) => {
      frames.delete(id);
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('completes once after the duration', () => {
    const onComplete = vi.fn();
    const clock = new PlaybackClock();
    clock.configure(100, onComplete);

    advance(50);
    expect(onComplete).not.toHaveBeenCalled();
    advance(60);
    expect(onComplete).toHaveBeenCalledTimes(1);
    advance(60);
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('completes on resume when the pause lands past the duration', () => {
    const onComplete = vi.fn();
    const clock = new PlaybackClock();
    clock.configure(100, onComplete);

    advance(90);
    now += 15;
    clock.setPaused(true);
    expect(clock.elapsed).toBe(105);
    expect(onComplete).not.toHaveBeenCalled();

    clock.setPaused(false);
    expect(onComplete).toHaveBeenCalledTimes(1);

    clock.setPaused(true);
    clock.setPaused(false);
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('completes again after reconfigure', () => {
    const onComplete = vi.fn();
    const clock = new PlaybackClock();
    clock.configure(100, onComplete);
    advance(120);
    clock.configure(100, onComplete);
    advance(120);
    expect(onComplete).toHaveBeenCalledTimes(2);
  });

  it('free-runs without completing when there is no duration', () => {
    const onComplete = vi.fn();
    const clock = new PlaybackClock();
    clock.configure(null, onComplete);

    advance(FREE_RUN_MS + 1);
    expect(clock.elapsed).toBeGreaterThanOrEqual(FREE_RUN_MS);
    expect(onComplete).not.toHaveBeenCalled();
    expect(frames.size).toBe(0);
  });
});
