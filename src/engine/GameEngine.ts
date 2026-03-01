import { GameLoop } from './GameLoop';
import { Clock } from './Clock';
import { RaindropManager } from './RaindropManager';
import { JudgmentSystem } from './JudgmentSystem';
import { CanvasRenderer } from '@/renderer/CanvasRenderer';
import { AudioEngine } from '@/audio/AudioEngine';
import { KeyboardManager } from '@/input/KeyboardManager';
import { getLaneForKey } from '@/input/keyMappings';
import { parseScore, noteToMidi } from '@/score/ScoreParser';
import { OCTAVE_COLORS, JUDGE_LINE_Y, getLaneX } from '@/config/constants';
import type { Score, GamePhase, OctaveRange } from '@/types';

export interface GameCallbacks {
  onScoreUpdate: (score: number, combo: number, maxCombo: number) => void;
  onJudge: (result: 'perfect' | 'good' | 'miss', combo: number) => void;
  onPhaseChange: (phase: GamePhase) => void;
  onProgress: (progress: number) => void;
  onFinish: (stats: {
    score: number;
    maxCombo: number;
    perfect: number;
    good: number;
    miss: number;
  }) => void;
}

export class GameEngine {
  private canvas: HTMLCanvasElement;
  private renderer!: CanvasRenderer;
  private gameLoop!: GameLoop;
  private clock!: Clock;
  private raindropManager: RaindropManager;
  private judgmentSystem!: JudgmentSystem;
  private audioEngine: AudioEngine;
  private keyboardManager: KeyboardManager;
  private callbacks: GameCallbacks;
  private pressedLanes = new Set<number>();
  private phase: GamePhase = 'idle';
  private countdownValue = 3;
  private countdownTimer = 0;
  private currentKey = 'C';
  private freePlayMode = false;
  private visibilityHandler: (() => void) | null = null;

  constructor(canvas: HTMLCanvasElement, callbacks: GameCallbacks) {
    this.canvas = canvas;
    this.callbacks = callbacks;
    this.raindropManager = new RaindropManager();
    this.audioEngine = new AudioEngine();
    this.keyboardManager = new KeyboardManager();
  }

  async init(): Promise<void> {
    const width = this.canvas.width;
    const height = this.canvas.height;

    this.renderer = new CanvasRenderer(this.canvas, width, height);
    this.clock = new Clock(120);
    this.judgmentSystem = new JudgmentSystem(
      this.raindropManager,
      this.audioEngine,
      this.clock,
      this.currentKey,
    );

    this.judgmentSystem.onJudge = (result, combo) => {
      this.callbacks.onJudge(result, combo);
      this.callbacks.onScoreUpdate(
        this.judgmentSystem.getScore(),
        this.judgmentSystem.getCombo(),
        this.judgmentSystem.getMaxCombo(),
      );
    };

    this.judgmentSystem.onMiss = () => {
      this.callbacks.onJudge('miss', 0);
      this.callbacks.onScoreUpdate(
        this.judgmentSystem.getScore(),
        0,
        this.judgmentSystem.getMaxCombo(),
      );
    };

    this.gameLoop = new GameLoop((dt) => this.update(dt));

    this.keyboardManager.start(
      (key, note, _ts) => {
        const lane = getLaneForKey(key);
        if (lane !== null) this.pressedLanes.add(lane);

        if (this.phase === 'playing') {
          this.judgmentSystem.handleKeyDown(note);
          if (lane !== null) {
            const octaveRange: OctaveRange = note.octaveOffset < 0 ? 'low' : note.octaveOffset === 0 ? 'mid' : 'high';
            const color = OCTAVE_COLORS[octaveRange].splash;
            const laneX = getLaneX(lane, this.canvas.width);
            this.renderer.raindrops.addSplash(laneX, JUDGE_LINE_Y, color);
          }
        } else {
          const midi = noteToMidi(note.degree, note.octaveOffset, this.currentKey);
          this.audioEngine.playNote(midi);
        }
      },
      (key, note, _ts) => {
        const lane = getLaneForKey(key);
        if (lane !== null) this.pressedLanes.delete(lane);

        if (this.phase === 'playing') {
          this.judgmentSystem.handleKeyUp(note);
        } else {
          const midi = noteToMidi(note.degree, note.octaveOffset, this.currentKey);
          this.audioEngine.stopNote(midi);
        }
      },
    );

    await this.audioEngine.init();
    this.gameLoop.start();
    this.freePlayMode = true;

    this.visibilityHandler = () => {
      if (document.hidden && this.phase === 'playing') {
        this.pause();
      }
    };
    document.addEventListener('visibilitychange', this.visibilityHandler);
  }

  loadSong(score: Score, key?: string): void {
    this.currentKey = key ?? score.meta.key;
    this.clock = new Clock(score.meta.bpm);
    this.judgmentSystem.setKey(this.currentKey);

    const raindrops = parseScore(score, this.currentKey);
    this.raindropManager.load(raindrops, score.meta.bpm);
    this.judgmentSystem.reset();

    this.judgmentSystem = new JudgmentSystem(
      this.raindropManager,
      this.audioEngine,
      this.clock,
      this.currentKey,
    );
    this.judgmentSystem.onJudge = (result, combo) => {
      this.callbacks.onJudge(result, combo);
      this.callbacks.onScoreUpdate(
        this.judgmentSystem.getScore(),
        this.judgmentSystem.getCombo(),
        this.judgmentSystem.getMaxCombo(),
      );
    };
    this.judgmentSystem.onMiss = () => {
      this.callbacks.onJudge('miss', 0);
      this.callbacks.onScoreUpdate(
        this.judgmentSystem.getScore(),
        0,
        this.judgmentSystem.getMaxCombo(),
      );
    };

    this.freePlayMode = false;
  }

  startCountdown(): void {
    this.setPhase('countdown');
    this.countdownValue = 3;
    this.countdownTimer = 0;
  }

  pause(): void {
    if (this.phase === 'playing') {
      this.clock.pause();
      this.setPhase('paused');
    }
  }

  resume(): void {
    if (this.phase === 'paused') {
      this.clock.resume();
      this.setPhase('playing');
    }
  }

  setKey(key: string): void {
    this.currentKey = key;
    this.judgmentSystem.setKey(key);
  }

  private setPhase(phase: GamePhase): void {
    this.phase = phase;
    this.callbacks.onPhaseChange(phase);
  }

  private update(dt: number): void {
    if (this.phase === 'countdown') {
      this.countdownTimer += dt;
      if (this.countdownTimer >= 1) {
        this.countdownTimer -= 1;
        this.countdownValue--;
        if (this.countdownValue <= 0) {
          this.setPhase('playing');
          this.clock.start();
        }
      }
    }

    if (this.phase === 'playing') {
      const currentTime = this.clock.getCurrentTime();
      this.raindropManager.update(currentTime);
      this.judgmentSystem.updateEffects();

      const total = this.raindropManager.getTotalCount();
      if (total > 0) {
        const processed = this.raindropManager.getProcessedCount();
        this.callbacks.onProgress(processed / total);
      }

      if (this.raindropManager.isAllProcessed()) {
        this.setPhase('finished');
        this.callbacks.onFinish({
          score: this.judgmentSystem.getScore(),
          maxCombo: this.judgmentSystem.getMaxCombo(),
          perfect: this.judgmentSystem.getPerfectCount(),
          good: this.judgmentSystem.getGoodCount(),
          miss: this.judgmentSystem.getMissCount(),
        });
      }
    }

    const drops = this.raindropManager.getVisibleDrops();
    const effects = this.judgmentSystem.getHitEffects();
    this.renderer.render(dt, drops, effects, this.pressedLanes);

    if (this.phase === 'countdown') {
      this.renderCountdown();
    }
  }

  private renderCountdown(): void {
    const ctx = this.renderer.getContext();
    const w = this.canvas.width;
    const h = this.canvas.height;

    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(0, 0, w, h);

    const progress = this.countdownTimer;
    const scale = 1 + (1 - progress) * 0.5;
    const alpha = 1 - progress * 0.3;

    ctx.save();
    ctx.translate(w / 2, h / 2 - 40);
    ctx.scale(scale, scale);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 72px "Noto Sans SC"';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(this.countdownValue), 0, 0);
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  getPhase(): GamePhase {
    return this.phase;
  }

  getAudioEngine(): AudioEngine {
    return this.audioEngine;
  }

  destroy(): void {
    this.gameLoop.stop();
    this.keyboardManager.stop();
    this.audioEngine.dispose();
    if (this.visibilityHandler) {
      document.removeEventListener('visibilitychange', this.visibilityHandler);
    }
  }
}
