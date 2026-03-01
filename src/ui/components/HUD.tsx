import { useGameStore } from '@/store/gameStore';
import { useEffect, useState } from 'react';

export function HUD() {
  const { score, combo, progress, lastJudge, phase } = useGameStore();
  const [judgeAnim, setJudgeAnim] = useState<string | null>(null);

  useEffect(() => {
    if (lastJudge) {
      setJudgeAnim(lastJudge.result);
      const t = setTimeout(() => setJudgeAnim(null), 400);
      return () => clearTimeout(t);
    }
  }, [lastJudge]);

  if (phase !== 'playing' && phase !== 'countdown') return null;

  const judgeColors = {
    perfect: 'text-emerald-400',
    good: 'text-blue-400',
    miss: 'text-red-400',
  };

  return (
    <div className="absolute inset-0 pointer-events-none select-none">
      <div className="absolute top-4 left-6 flex flex-col gap-1">
        <div className="text-white/80 text-sm tracking-wider">SCORE</div>
        <div className="text-white text-3xl font-bold tabular-nums">
          {score.toLocaleString()}
        </div>
      </div>

      <div className="absolute top-4 right-6 flex flex-col items-end gap-1">
        {combo > 1 && (
          <div className="flex flex-col items-end">
            <div className="text-white/60 text-xs tracking-wider">COMBO</div>
            <div className="text-white text-4xl font-bold tabular-nums animate-pulse">
              {combo}
            </div>
          </div>
        )}
      </div>

      {judgeAnim && (
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2">
          <div
            className={`text-2xl font-bold ${judgeColors[judgeAnim as keyof typeof judgeColors]} animate-bounce`}
          >
            {judgeAnim.toUpperCase()}
          </div>
        </div>
      )}

      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-1/2">
        <div className="h-1 bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-blue-500 via-emerald-500 to-amber-500 transition-all duration-300 rounded-full"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}
