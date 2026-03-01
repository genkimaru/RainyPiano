import { useRef, useEffect, useCallback, useMemo } from 'react';
import { GameEngine } from '@/engine/GameEngine';
import { useGameStore } from '@/store/gameStore';
import type { Score } from '@/types';

export function useGameEngine(canvasRef: React.RefObject<HTMLCanvasElement | null>) {
  const engineRef = useRef<GameEngine | null>(null);
  const store = useGameStore;

  const initEngine = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas || engineRef.current) return;

    const engine = new GameEngine(canvas, {
      onScoreUpdate: (score, combo, maxCombo) => {
        store.getState().setScore(score, combo, maxCombo);
      },
      onJudge: (result, combo) => {
        store.getState().setJudge(result, combo);
      },
      onPhaseChange: (phase) => {
        store.getState().setPhase(phase);
      },
      onProgress: (progress) => {
        store.getState().setProgress(progress);
      },
      onFinish: (stats) => {
        store.getState().setFinishStats(stats);
        store.getState().setPhase('finished');
      },
    });

    await engine.init();
    engineRef.current = engine;
    store.getState().setAudioReady(true);
  }, [canvasRef, store]);

  const loadSong = useCallback((score: Score, key?: string) => {
    engineRef.current?.loadSong(score, key);
  }, []);

  const startCountdown = useCallback(() => {
    engineRef.current?.startCountdown();
  }, []);

  const pause = useCallback(() => {
    engineRef.current?.pause();
  }, []);

  const resume = useCallback(() => {
    engineRef.current?.resume();
  }, []);

  const setKey = useCallback((key: string) => {
    engineRef.current?.setKey(key);
    store.getState().setCurrentKey(key);
  }, [store]);

  useEffect(() => {
    return () => {
      engineRef.current?.destroy();
      engineRef.current = null;
    };
  }, []);

  return useMemo(
    () => ({ initEngine, loadSong, startCountdown, pause, resume, setKey, engine: engineRef }),
    [initEngine, loadSong, startCountdown, pause, resume, setKey],
  );
}
