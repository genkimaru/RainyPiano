import type { SongInfo } from '@/ui/components/SongCard';

export const SONG_LIST: SongInfo[] = [
  {
    id: 'little-star',
    path: '/songs/little-star.json',
    meta: {
      title: '小星星',
      artist: '莫扎特',
      bpm: 100,
      key: 'C',
      timeSignature: [4, 4],
    },
    difficulty: 'easy',
  },
  {
    id: 'ode-to-joy',
    path: '/songs/ode-to-joy.json',
    meta: {
      title: '欢乐颂',
      artist: '贝多芬',
      bpm: 110,
      key: 'C',
      timeSignature: [4, 4],
    },
    difficulty: 'easy',
  },
  {
    id: 'jasmine',
    path: '/songs/jasmine.json',
    meta: {
      title: '茉莉花',
      artist: '中国民歌',
      bpm: 88,
      key: 'C',
      timeSignature: [4, 4],
    },
    difficulty: 'normal',
  },
];
