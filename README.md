# 雨滴钢琴 Rainy Piano

A web-based visual piano game that turns numbered musical notation (简谱) into falling raindrops. Press the right keys at the right time as neon raindrops cascade down the screen.

## Features

- **Three-octave keyboard mapping** — number row (low), QWERTY row (mid), ASDF row (high), each with 7 keys for degrees 1–7
- **BPM-synced falling animation** — raindrop speed is derived from song BPM; heads land exactly on the judge line at beat time
- **Neon modern-dark visual style** — Deep Blue (low), Emerald Green (mid), Warm Orange (high) with glowing tails, bloom effects, and splash particles
- **Real piano samples** — Tone.js Sampler with Salamander Grand Piano, supporting attack/release and sustain for long notes
- **Judgment system** — PERFECT / GOOD / MISS time windows with combo tracking and scoring
- **Key signature transposition** — switch between C, D, E, F, G, A, B; all notes re-map automatically
- **Built-in songs** — 小星星 (Twinkle Twinkle), 欢乐颂 (Ode to Joy), 茉莉花 (Jasmine Flower)
- **Full game flow** — song selection → countdown → gameplay → pause → result screen

## Tech Stack

| Area        | Choice                       |
| ----------- | ---------------------------- |
| Framework   | React 18 + TypeScript        |
| Build       | Vite                         |
| Rendering   | HTML5 Canvas 2D              |
| Audio       | Tone.js (Web Audio API)      |
| State       | Zustand                      |
| Styling     | Tailwind CSS                 |

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Production build
npm run build

# Preview production build
npm run preview
```

Open `http://localhost:5173` in your browser.

## How to Play

### Keyboard Layout

| Row              | Keys            | Octave | Color         |
| ---------------- | --------------- | ------ | ------------- |
| Number row       | 1 2 3 4 5 6 7  | Low    | Deep Blue     |
| QWERTY row       | Q W E R T Y U  | Mid    | Emerald Green |
| ASDF row         | A S D F G H J  | High   | Warm Orange   |

### Controls

- **Space** — Pause / Resume during gameplay
- **Esc** — Pause (during play) or return to song select

### Rules

1. Raindrops fall from the sky toward the piano bar at the bottom
2. Press the matching key when the raindrop head reaches the judge line
3. For long notes, hold the key — release too early and the combo breaks
4. Timing accuracy: **PERFECT** (±50 ms) > **GOOD** (±100 ms) > **MISS** (±150 ms)

## Song Format

Songs are JSON files in `public/songs/`. Example:

```json
{
  "meta": {
    "title": "小星星",
    "artist": "莫扎特",
    "bpm": 100,
    "key": "C",
    "timeSignature": [4, 4]
  },
  "notes": [
    { "pitch": "1",  "beat": 0, "duration": 1 },
    { "pitch": "5",  "beat": 2, "duration": 1 },
    { "pitch": "1.", "beat": 4, "duration": 1 },
    { "pitch": ".3", "beat": 6, "duration": 2 }
  ]
}
```

**Pitch notation:** `"1"`–`"7"` (mid octave), `"1."`–`"7."` (high, dot suffix), `".1"`–`".7"` (low, dot prefix), `"0"` (rest).

## Project Structure

```
src/
├── audio/           # Tone.js sampler, sustain control
├── config/          # Constants, colors, BPM-derived fall speed
├── engine/          # Game loop, clock, raindrop manager, judgment
├── input/           # Keyboard manager, key-to-note mappings
├── music/           # Transposition utilities
├── renderer/        # Canvas renderers (background, tracks, raindrops, piano bar)
├── score/           # Score parser, loader, types
├── store/           # Zustand game state
├── types/           # Shared TypeScript interfaces
└── ui/              # React components, pages, hooks
```

## License

MIT
