import type { Raindrop } from '@/types';
import { getFallSpeed, JUDGE_LINE_Y, RAINDROP_HEAD_RADIUS } from '@/config/constants';

export class RaindropManager {
  private raindrops: Raindrop[] = [];
  private fallSpeed = 300;
  private lookAheadSec = 4;

  load(raindrops: Raindrop[], bpm: number): void {
    this.fallSpeed = getFallSpeed(bpm);
    this.lookAheadSec = JUDGE_LINE_Y / this.fallSpeed + 0.5;
    this.raindrops = raindrops.map((r) => ({
      ...r,
      active: false,
      hit: false,
      missed: false,
      opacity: 1,
      y: 0,
      height: 0,
    }));
  }

  getFallSpeed(): number {
    return this.fallSpeed;
  }

  update(currentTime: number): void {
    for (const drop of this.raindrops) {
      if (drop.hit && drop.opacity <= 0) continue;

      const timeUntilJudge = drop.beatTime - currentTime;

      // Head Y: exactly at JUDGE_LINE_Y when timeUntilJudge === 0
      const headY = JUDGE_LINE_Y - timeUntilJudge * this.fallSpeed;

      // Tail length proportional to note duration
      const tailLength = drop.durationSec * this.fallSpeed;

      drop.y = headY;
      drop.height = Math.max(tailLength, RAINDROP_HEAD_RADIUS * 2);

      const topOfDrop = headY - drop.height;
      const isOnScreen = headY > -RAINDROP_HEAD_RADIUS * 2 && topOfDrop < JUDGE_LINE_Y + 200;
      const isUpcoming = timeUntilJudge < this.lookAheadSec && timeUntilJudge > -1;

      drop.active = (isOnScreen || isUpcoming) && !drop.hit;

      if (drop.hit) {
        drop.opacity = Math.max(0, drop.opacity - 0.06);
      } else if (!drop.missed && headY > JUDGE_LINE_Y + 60) {
        drop.missed = true;
        drop.opacity = 1;
      }

      if (drop.missed) {
        drop.opacity = Math.max(0, drop.opacity - 0.035);
      }
    }
  }

  getVisibleDrops(): Raindrop[] {
    return this.raindrops.filter(
      (d) => d.active || (d.opacity > 0 && (d.hit || d.missed))
    );
  }

  findDropInJudgeWindow(lane: number, currentTime: number, windowSec: number): Raindrop | null {
    let best: Raindrop | null = null;
    let bestDist = Infinity;

    for (const drop of this.raindrops) {
      if (drop.hit || drop.missed) continue;
      if (drop.lane !== lane) continue;

      const diff = Math.abs(drop.beatTime - currentTime);
      if (diff <= windowSec && diff < bestDist) {
        bestDist = diff;
        best = drop;
      }
    }
    return best;
  }

  markHit(dropId: number): void {
    const drop = this.raindrops.find((d) => d.id === dropId);
    if (drop) {
      drop.hit = true;
      drop.hitTime = performance.now();
    }
  }

  getTotalCount(): number {
    return this.raindrops.length;
  }

  getHitCount(): number {
    return this.raindrops.filter((d) => d.hit).length;
  }

  getProcessedCount(): number {
    return this.raindrops.filter((d) => d.hit || d.missed).length;
  }

  isAllProcessed(): boolean {
    if (this.raindrops.length === 0) return false;
    return this.raindrops.every((d) => d.hit || d.missed || d.opacity <= 0);
  }

  getLastBeatTime(): number {
    if (this.raindrops.length === 0) return 0;
    return Math.max(...this.raindrops.map((d) => d.beatTime + d.durationSec));
  }

  reset(): void {
    this.raindrops = [];
  }
}
