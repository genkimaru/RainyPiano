import { useCallback, useEffect, useState, useRef } from 'react';
import { GameCanvas } from '@/ui/components/GameCanvas';
import { HUD } from '@/ui/components/HUD';
import { KeySignatureSelector } from '@/ui/components/KeySignatureSelector';
import { useGameStore } from '@/store/gameStore';
import { loadScore } from '@/score/ScoreLoader';
import type { SongInfo } from '@/ui/components/SongCard';
import type { Score } from '@/types';
import type { useGameEngine } from '@/ui/hooks/useGameEngine';

interface PlayPageProps {
  songInfo: SongInfo;
  onBack: () => void;
}

export function PlayPage({ songInfo, onBack }: PlayPageProps) {
  const [score, setScore] = useState<Score | null>(null);
  const [songKey, setSongKey] = useState(songInfo.meta.key);
  const [loading, setLoading] = useState(true);
  const controlsRef = useRef<ReturnType<typeof useGameEngine> | null>(null);
  const phase = useGameStore((s) => s.phase);
  const gameScore = useGameStore((s) => s.score);
  const maxCombo = useGameStore((s) => s.maxCombo);
  const perfectCount = useGameStore((s) => s.perfectCount);
  const goodCount = useGameStore((s) => s.goodCount);
  const missCount = useGameStore((s) => s.missCount);
  const resetGame = useGameStore((s) => s.resetGame);

  useEffect(() => {
    loadScore(songInfo.path).then((s) => {
      setScore(s);
      setLoading(false);
    });
  }, [songInfo.path]);

  const handleReady = useCallback(
    (controls: ReturnType<typeof useGameEngine>) => {
      controlsRef.current = controls;
    },
    [],
  );

  const handleStart = useCallback(() => {
    if (score && controlsRef.current) {
      controlsRef.current.loadSong(score, songKey);
      controlsRef.current.startCountdown();
    }
  }, [score, songKey]);

  const handleKeyChange = useCallback(
    (key: string) => {
      setSongKey(key);
      controlsRef.current?.setKey(key);
    },
    [],
  );

  const handleBackToHome = useCallback(() => {
    resetGame();
    onBack();
  }, [resetGame, onBack]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (phase === 'playing') {
          controlsRef.current?.pause();
        } else if (phase !== 'countdown') {
          handleBackToHome();
        }
      }
      if (e.key === ' ' && (phase === 'playing' || phase === 'paused')) {
        e.preventDefault();
        if (phase === 'playing') controlsRef.current?.pause();
        else controlsRef.current?.resume();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [phase, handleBackToHome]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0e27] flex items-center justify-center">
        <div className="text-white/60 text-lg animate-pulse">加载中...</div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-[#0a0e27] flex flex-col overflow-hidden">
      <div className="flex-none w-full max-w-[1240px] mx-auto px-4 pt-2 pb-1">
        <div className="flex items-center justify-between">
          <button
            onClick={handleBackToHome}
            className="text-white/50 hover:text-white transition-colors flex items-center gap-2"
          >
            <span>←</span>
            <span>返回</span>
          </button>

          <div className="text-center">
            <h2 className="text-white font-semibold text-sm">{songInfo.meta.title}</h2>
            <p className="text-white/40 text-xs">{songInfo.meta.artist}</p>
          </div>

          <KeySignatureSelector value={songKey} onChange={handleKeyChange} />
        </div>
      </div>

      <div className="flex-1 min-h-0 w-full max-w-[1240px] mx-auto px-4 pb-2 relative">
          <GameCanvas onReady={handleReady} />
          <HUD />

          {phase === 'idle' && score && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm rounded-lg">
              <button
                onClick={handleStart}
                className="px-10 py-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-white text-xl font-bold shadow-lg shadow-emerald-500/30 transition-all hover:scale-105"
              >
                开始演奏
              </button>
            </div>
          )}

          {phase === 'paused' && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm rounded-lg">
              <div className="text-center">
                <h3 className="text-white text-3xl font-bold mb-6">已暂停</h3>
                <div className="flex gap-4">
                  <button
                    onClick={() => controlsRef.current?.resume()}
                    className="px-8 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white font-semibold transition-all"
                  >
                    继续
                  </button>
                  <button
                    onClick={handleBackToHome}
                    className="px-8 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold transition-all"
                  >
                    退出
                  </button>
                </div>
              </div>
            </div>
          )}

          {phase === 'finished' && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm rounded-lg z-10">
              <div className="bg-[#1a1a3e]/90 rounded-2xl p-8 min-w-[340px] border border-white/10 shadow-2xl text-center">
                <h3 className="text-3xl font-bold text-white mb-2">演奏完成</h3>
                <p className="text-white/40 mb-6">{songInfo.meta.title}</p>

                <div className="text-5xl font-bold bg-gradient-to-r from-blue-400 via-emerald-400 to-amber-400 bg-clip-text text-transparent mb-6">
                  {gameScore.toLocaleString()}
                </div>

                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div>
                    <div className="text-emerald-400 text-2xl font-bold">{perfectCount}</div>
                    <div className="text-white/40 text-sm">PERFECT</div>
                  </div>
                  <div>
                    <div className="text-blue-400 text-2xl font-bold">{goodCount}</div>
                    <div className="text-white/40 text-sm">GOOD</div>
                  </div>
                  <div>
                    <div className="text-red-400 text-2xl font-bold">{missCount}</div>
                    <div className="text-white/40 text-sm">MISS</div>
                  </div>
                </div>

                <div className="text-white/50 text-sm mb-6">
                  最大连击: <span className="text-amber-400 font-semibold">{maxCombo}</span>
                </div>

                <div className="flex gap-3 justify-center">
                  <button
                    onClick={() => {
                      resetGame();
                      handleStart();
                    }}
                    className="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white font-semibold transition-all"
                  >
                    再来一次
                  </button>
                  <button
                    onClick={handleBackToHome}
                    className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold transition-all"
                  >
                    选择曲目
                  </button>
                </div>
              </div>
            </div>
          )}
      </div>
    </div>
  );
}
