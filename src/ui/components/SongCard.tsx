import type { SongMeta } from '@/types';

interface SongInfo {
  id: string;
  path: string;
  meta: SongMeta;
  difficulty?: string;
}

interface SongCardProps {
  song: SongInfo;
  selected?: boolean;
  onClick: () => void;
}

export function SongCard({ song, selected, onClick }: SongCardProps) {
  const difficultyColor: Record<string, string> = {
    easy: 'bg-emerald-500/20 text-emerald-400',
    normal: 'bg-blue-500/20 text-blue-400',
    hard: 'bg-amber-500/20 text-amber-400',
  };

  return (
    <button
      onClick={onClick}
      className={`
        group relative w-full text-left p-5 rounded-xl transition-all duration-300
        border backdrop-blur-sm
        ${
          selected
            ? 'border-emerald-500/50 bg-emerald-500/10 shadow-lg shadow-emerald-500/10'
            : 'border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20'
        }
      `}
    >
      <div className="flex items-center justify-between">
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-semibold text-white truncate">
            {song.meta.title}
          </h3>
          <p className="text-sm text-white/50 mt-1">{song.meta.artist}</p>
        </div>
        <div className="flex items-center gap-3 ml-4">
          <span className="text-xs text-white/40">
            BPM {song.meta.bpm}
          </span>
          <span className="text-xs text-white/40">
            {song.meta.key}
          </span>
          {song.difficulty && (
            <span
              className={`text-xs px-2 py-0.5 rounded-full ${
                difficultyColor[song.difficulty] ?? 'bg-white/10 text-white/60'
              }`}
            >
              {song.difficulty}
            </span>
          )}
        </div>
      </div>

      <div
        className={`
          absolute inset-0 rounded-xl transition-opacity duration-300
          bg-gradient-to-r from-emerald-500/5 to-blue-500/5
          ${selected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}
        `}
      />
    </button>
  );
}

export type { SongInfo };
