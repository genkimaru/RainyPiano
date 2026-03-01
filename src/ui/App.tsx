import { useState, useCallback } from 'react';
import { HomePage } from '@/ui/pages/HomePage';
import { PlayPage } from '@/ui/pages/PlayPage';
import type { SongInfo } from '@/ui/components/SongCard';

type Page = { type: 'home' } | { type: 'play'; songInfo: SongInfo };

export default function App() {
  const [page, setPage] = useState<Page>({ type: 'home' });

  const handleStartSong = useCallback((songInfo: SongInfo) => {
    setPage({ type: 'play', songInfo });
  }, []);

  const handleBack = useCallback(() => {
    setPage({ type: 'home' });
  }, []);

  return (
    <div className="font-['Noto_Sans_SC']">
      {page.type === 'home' && <HomePage onStartSong={handleStartSong} />}
      {page.type === 'play' && (
        <PlayPage songInfo={page.songInfo} onBack={handleBack} />
      )}
    </div>
  );
}
