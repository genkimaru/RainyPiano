import { useState, useCallback } from 'react';
import { SongCard, type SongInfo } from '@/ui/components/SongCard';
import { SONG_LIST } from '@/ui/data/songList';
import { useGameStore } from '@/store/gameStore';
import { Tutorial } from '@/ui/components/Tutorial';

interface HomePageProps {
  onStartSong: (song: SongInfo) => void;
}

export function HomePage({ onStartSong }: HomePageProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const showTutorial = useGameStore((s) => s.showTutorial);
  const setShowTutorial = useGameStore((s) => s.setShowTutorial);

  const handlePlay = useCallback(() => {
    const song = SONG_LIST.find((s) => s.id === selectedId);
    if (song) onStartSong(song);
  }, [selectedId, onStartSong]);

  return (
    <div className="min-h-screen bg-[#0a0e27] flex flex-col items-center justify-center p-6">
      {showTutorial && <Tutorial onClose={() => setShowTutorial(false)} />}

      <div className="w-full max-w-2xl">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-3 tracking-tight">
            <span className="bg-gradient-to-r from-blue-400 via-emerald-400 to-amber-400 bg-clip-text text-transparent">
              雨滴钢琴
            </span>
          </h1>
          <p className="text-white/40 text-lg">Rainy Piano</p>
        </div>

        <div className="space-y-3 mb-8">
          {SONG_LIST.map((song) => (
            <SongCard
              key={song.id}
              song={song}
              selected={selectedId === song.id}
              onClick={() => setSelectedId(song.id)}
            />
          ))}
        </div>

        <div className="flex gap-3 justify-center">
          <button
            onClick={handlePlay}
            disabled={!selectedId}
            className={`
              px-8 py-3 rounded-xl font-semibold text-lg transition-all duration-300
              ${
                selectedId
                  ? 'bg-emerald-500 hover:bg-emerald-400 text-white shadow-lg shadow-emerald-500/30 hover:shadow-emerald-400/40'
                  : 'bg-white/10 text-white/30 cursor-not-allowed'
              }
            `}
          >
            开始演奏
          </button>
          <button
            onClick={() => setShowTutorial(true)}
            className="px-6 py-3 rounded-xl font-medium text-white/60 bg-white/5 hover:bg-white/10 border border-white/10 transition-all"
          >
            操作指南
          </button>
        </div>

        <div className="mt-12 text-center">
          <p className="text-white/20 text-sm">
            使用键盘三行按键演奏 · 数字行=低音 · QWERTY行=中音 · ASDF行=高音
          </p>
        </div>
      </div>
    </div>
  );
}
