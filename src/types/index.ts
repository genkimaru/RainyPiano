export interface NoteDef {
  pitch: string;
  beat: number;
  duration: number;
}

export interface SongMeta {
  title: string;
  artist: string;
  bpm: number;
  key: string;
  timeSignature: [number, number];
}

export interface Score {
  meta: SongMeta;
  notes: NoteDef[];
}

export type JudgeResult = 'perfect' | 'good' | 'miss';

export type OctaveRange = 'low' | 'mid' | 'high';

export interface Raindrop {
  id: number;
  degree: number;
  octaveOffset: number;
  pitch: string;
  beatTime: number;
  duration: number;
  durationSec: number;
  lane: number;
  y: number;
  height: number;
  active: boolean;
  hit: boolean;
  missed: boolean;
  judgeResult?: JudgeResult;
  hitTime?: number;
  opacity: number;
}

export interface RainParticle {
  x: number;
  y: number;
  speed: number;
  length: number;
  opacity: number;
}

export interface HitEffect {
  x: number;
  y: number;
  time: number;
  result: JudgeResult;
  opacity: number;
}

export interface SplashParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export type GamePhase = 'idle' | 'countdown' | 'playing' | 'paused' | 'finished';

export interface GameState {
  phase: GamePhase;
  score: number;
  combo: number;
  maxCombo: number;
  perfectCount: number;
  goodCount: number;
  missCount: number;
  progress: number;
  currentSong: Score | null;
  currentKey: string;
}
