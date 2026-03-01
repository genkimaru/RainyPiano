import type { JudgeResult, Raindrop, HitEffect } from '@/types';
import { JUDGE_WINDOW_MS, PERFECT_WINDOW_MS, GOOD_WINDOW_MS, LONG_PRESS_THRESHOLD, JUDGE_LINE_Y, getLaneX, CANVAS_WIDTH } from '@/config/constants';
import { RaindropManager } from './RaindropManager';
import { AudioEngine } from '@/audio/AudioEngine';
import { pitchToLane, noteToMidi } from '@/score/ScoreParser';
import { Clock } from './Clock';
import type { KeyNote } from '@/input/keyMappings';

export class JudgmentSystem {
  private raindropManager: RaindropManager;
  private audioEngine: AudioEngine;
  private clock: Clock;
  private currentKey: string;
  private hitEffects: HitEffect[] = [];

  onJudge: ((result: JudgeResult, combo: number) => void) | null = null;
  onMiss: (() => void) | null = null;

  private combo = 0;
  private score = 0;
  private maxCombo = 0;
  private perfectCount = 0;
  private goodCount = 0;
  private missCount = 0;

  constructor(
    raindropManager: RaindropManager,
    audioEngine: AudioEngine,
    clock: Clock,
    key: string,
  ) {
    this.raindropManager = raindropManager;
    this.audioEngine = audioEngine;
    this.clock = clock;
    this.currentKey = key;
  }

  setKey(key: string): void {
    this.currentKey = key;
  }

  handleKeyDown(keyNote: KeyNote): void {
    const { degree, octaveOffset } = keyNote;
    const lane = pitchToLane(degree, octaveOffset);
    const midi = noteToMidi(degree, octaveOffset, this.currentKey);
    const currentTime = this.clock.getCurrentTime();
    const windowSec = JUDGE_WINDOW_MS / 1000;

    const drop = this.raindropManager.findDropInJudgeWindow(lane, currentTime, windowSec);

    if (drop) {
      const diffMs = Math.abs(drop.beatTime - currentTime) * 1000;
      let result: JudgeResult;

      if (diffMs <= PERFECT_WINDOW_MS) {
        result = 'perfect';
        this.score += 100;
        this.perfectCount++;
      } else if (diffMs <= GOOD_WINDOW_MS) {
        result = 'good';
        this.score += 60;
        this.goodCount++;
      } else {
        result = 'good';
        this.score += 60;
        this.goodCount++;
      }

      this.combo++;
      this.maxCombo = Math.max(this.maxCombo, this.combo);
      this.raindropManager.markHit(drop.id);

      const laneX = this.getLaneX(lane);
      this.hitEffects.push({
        x: laneX,
        y: JUDGE_LINE_Y,
        time: performance.now(),
        result,
        opacity: 1,
      });

      if (drop.durationSec > 0.5) {
        this.audioEngine.startSustain(`${degree}_${octaveOffset}`, midi, drop.durationSec);
      } else {
        this.audioEngine.playNoteWithDuration(midi, drop.durationSec);
      }

      this.onJudge?.(result, this.combo);
    } else {
      this.audioEngine.playNote(midi);
    }
  }

  handleKeyUp(keyNote: KeyNote): void {
    const { degree, octaveOffset } = keyNote;
    const midi = noteToMidi(degree, octaveOffset, this.currentKey);
    const key = `${degree}_${octaveOffset}`;
    const ratio = this.audioEngine.endSustain(key);

    if (ratio > 0 && ratio < LONG_PRESS_THRESHOLD) {
      this.combo = 0;
      this.missCount++;
      this.onMiss?.();
    }

    this.audioEngine.stopNote(midi);
  }

  handleMiss(): void {
    this.combo = 0;
    this.missCount++;
    this.onMiss?.();
  }

  updateEffects(): void {
    const now = performance.now();
    this.hitEffects = this.hitEffects.filter((e) => {
      e.opacity = Math.max(0, 1 - (now - e.time) / 500);
      return e.opacity > 0;
    });
  }

  getHitEffects(): HitEffect[] {
    return this.hitEffects;
  }

  private getLaneX(lane: number): number {
    return getLaneX(lane, CANVAS_WIDTH);
  }

  getScore(): number { return this.score; }
  getCombo(): number { return this.combo; }
  getMaxCombo(): number { return this.maxCombo; }
  getPerfectCount(): number { return this.perfectCount; }
  getGoodCount(): number { return this.goodCount; }
  getMissCount(): number { return this.missCount; }

  reset(): void {
    this.combo = 0;
    this.score = 0;
    this.maxCombo = 0;
    this.perfectCount = 0;
    this.goodCount = 0;
    this.missCount = 0;
    this.hitEffects = [];
  }
}
