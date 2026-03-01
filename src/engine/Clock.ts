export class Clock {
  private bpm: number;
  private startTime = 0;
  private pausedAt = 0;
  private running = false;

  constructor(bpm: number) {
    this.bpm = bpm;
  }

  get beatDuration(): number {
    return 60 / this.bpm;
  }

  start(): void {
    this.startTime = performance.now() / 1000;
    this.running = true;
  }

  startWithDelay(delaySec: number): void {
    this.startTime = performance.now() / 1000 + delaySec;
    this.running = true;
  }

  pause(): void {
    if (!this.running) return;
    this.pausedAt = this.getCurrentTime();
    this.running = false;
  }

  resume(): void {
    if (this.running) return;
    this.startTime = performance.now() / 1000 - this.pausedAt;
    this.running = true;
  }

  getCurrentTime(): number {
    if (!this.running) return this.pausedAt;
    return performance.now() / 1000 - this.startTime;
  }

  getCurrentBeat(): number {
    return this.getCurrentTime() / this.beatDuration;
  }

  setBpm(bpm: number): void {
    const currentTime = this.getCurrentTime();
    this.bpm = bpm;
    this.startTime = performance.now() / 1000 - currentTime;
  }

  isRunning(): boolean {
    return this.running;
  }

  reset(): void {
    this.startTime = 0;
    this.pausedAt = 0;
    this.running = false;
  }
}
