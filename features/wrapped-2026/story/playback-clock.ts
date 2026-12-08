type Listener = (elapsedMs: number) => void;

// Without a duration the clock free-runs this long so entrance count-ups finish.
export const FREE_RUN_MS = 3000;

export class PlaybackClock {
  elapsed = 0;
  private duration: number | null = null;
  private onComplete: (() => void) | undefined;
  private paused = false;
  private tickedAt: number | null = null;
  private frameId = 0;
  private listeners = new Set<Listener>();

  subscribe(listener: Listener) {
    this.listeners.add(listener);
    listener(this.elapsed);
    return () => {
      this.listeners.delete(listener);
    };
  }

  configure(duration: number | null, onComplete?: () => void) {
    this.duration = duration;
    this.onComplete = onComplete;
    this.elapsed = 0;
    this.tickedAt = null;
    this.emit();
    this.update();
  }

  setPaused(paused: boolean) {
    if (this.paused === paused) return;
    this.paused = paused;
    this.update();
  }

  destroy() {
    cancelAnimationFrame(this.frameId);
    this.tickedAt = null;
  }

  private get limit() {
    return this.duration ?? FREE_RUN_MS;
  }

  private emit() {
    this.listeners.forEach((listener) => listener(this.elapsed));
  }

  private record(now: number) {
    if (this.tickedAt !== null)
      this.elapsed += Math.max(0, now - this.tickedAt);
    this.tickedAt = now;
  }

  private update() {
    cancelAnimationFrame(this.frameId);
    if (this.paused || this.elapsed >= this.limit) {
      if (this.tickedAt !== null) {
        this.record(performance.now());
        this.emit();
      }
      this.tickedAt = null;
      return;
    }
    this.tickedAt = performance.now();
    this.frameId = requestAnimationFrame(this.tick);
  }

  private tick = (now: number) => {
    this.record(now);
    this.emit();
    if (this.elapsed >= this.limit) {
      this.tickedAt = null;
      if (this.duration !== null) this.onComplete?.();
      return;
    }
    this.frameId = requestAnimationFrame(this.tick);
  };
}
