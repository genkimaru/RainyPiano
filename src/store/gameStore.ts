import { create } from 'zustand';
import type { GamePhase, Score } from '@/types';

interface GameStoreState {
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
  lastJudge: { result: 'perfect' | 'good' | 'miss'; combo: number } | null;
  audioReady: boolean;
  showTutorial: boolean;

  setPhase: (phase: GamePhase) => void;
  setScore: (score: number, combo: number, maxCombo: number) => void;
  setJudge: (result: 'perfect' | 'good' | 'miss', combo: number) => void;
  setProgress: (progress: number) => void;
  setCurrentSong: (song: Score | null) => void;
  setCurrentKey: (key: string) => void;
  setAudioReady: (ready: boolean) => void;
  setShowTutorial: (show: boolean) => void;
  setFinishStats: (stats: {
    score: number;
    maxCombo: number;
    perfect: number;
    good: number;
    miss: number;
  }) => void;
  resetGame: () => void;
}

export const useGameStore = create<GameStoreState>((set) => ({
  phase: 'idle',
  score: 0,
  combo: 0,
  maxCombo: 0,
  perfectCount: 0,
  goodCount: 0,
  missCount: 0,
  progress: 0,
  currentSong: null,
  currentKey: 'C',
  lastJudge: null,
  audioReady: false,
  showTutorial: false,

  setPhase: (phase) => set({ phase }),
  setScore: (score, combo, maxCombo) => set({ score, combo, maxCombo }),
  setJudge: (result, combo) => set({ lastJudge: { result, combo } }),
  setProgress: (progress) => set({ progress }),
  setCurrentSong: (song) => set({ currentSong: song }),
  setCurrentKey: (key) => set({ currentKey: key }),
  setAudioReady: (ready) => set({ audioReady: ready }),
  setShowTutorial: (show) => set({ showTutorial: show }),
  setFinishStats: (stats) =>
    set({
      score: stats.score,
      maxCombo: stats.maxCombo,
      perfectCount: stats.perfect,
      goodCount: stats.good,
      missCount: stats.miss,
    }),
  resetGame: () =>
    set({
      phase: 'idle',
      score: 0,
      combo: 0,
      maxCombo: 0,
      perfectCount: 0,
      goodCount: 0,
      missCount: 0,
      progress: 0,
      lastJudge: null,
    }),
}));
