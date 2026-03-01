export const CANVAS_WIDTH = 1200;
export const CANVAS_HEIGHT = 700;

export const TRACK_MARGIN = 50;
export const TOTAL_LANES = 21;

export const JUDGE_LINE_Y = CANVAS_HEIGHT - 100;
export const PIANO_BAR_HEIGHT = 80;

/**
 * Number of beats a raindrop is visible before reaching the judge line.
 * Fall speed in px/s is derived: JUDGE_LINE_Y / (LEAD_IN_BEATS * 60/BPM).
 */
export const LEAD_IN_BEATS = 4;

export const JUDGE_WINDOW_MS = 150;
export const PERFECT_WINDOW_MS = 50;
export const GOOD_WINDOW_MS = 100;

export const LONG_PRESS_THRESHOLD = 0.8;

export const RAINDROP_HEAD_RADIUS = 15;
export const RAINDROP_TAIL_WIDTH = 12;

export const SCORE_PERFECT = 100;
export const SCORE_GOOD = 60;
export const SCORE_MISS = 0;

export function getFallSpeed(bpm: number): number {
  const leadInSec = (LEAD_IN_BEATS * 60) / bpm;
  return JUDGE_LINE_Y / leadInSec;
}

export function getLaneX(lane: number, canvasWidth: number): number {
  const usable = canvasWidth - TRACK_MARGIN * 2;
  const laneW = usable / TOTAL_LANES;
  return TRACK_MARGIN + (lane + 0.5) * laneW;
}

export function getLaneWidth(canvasWidth: number): number {
  return (canvasWidth - TRACK_MARGIN * 2) / TOTAL_LANES;
}

export const OCTAVE_COLORS = {
  low: {
    body: 'rgba(100, 160, 230, 0.55)',
    bodyInner: 'rgba(130, 190, 255, 0.35)',
    edge: 'rgba(60, 110, 190, 0.7)',
    highlight: 'rgba(200, 225, 255, 0.85)',
    tail: 'rgba(100, 160, 230, 0.30)',
    tailTip: 'rgba(100, 160, 230, 0)',
    refract: 'rgba(180, 215, 255, 0.25)',
    splash: 'rgba(130, 190, 255, 0.7)',
    label: 'rgba(220, 235, 255, 0.95)',
  },
  mid: {
    body: 'rgba(120, 210, 200, 0.55)',
    bodyInner: 'rgba(160, 235, 225, 0.35)',
    edge: 'rgba(70, 170, 160, 0.7)',
    highlight: 'rgba(210, 245, 240, 0.85)',
    tail: 'rgba(120, 210, 200, 0.30)',
    tailTip: 'rgba(120, 210, 200, 0)',
    refract: 'rgba(190, 240, 230, 0.25)',
    splash: 'rgba(160, 235, 225, 0.7)',
    label: 'rgba(225, 250, 245, 0.95)',
  },
  high: {
    body: 'rgba(230, 180, 120, 0.55)',
    bodyInner: 'rgba(245, 210, 160, 0.35)',
    edge: 'rgba(200, 140, 70, 0.7)',
    highlight: 'rgba(255, 235, 200, 0.85)',
    tail: 'rgba(230, 180, 120, 0.30)',
    tailTip: 'rgba(230, 180, 120, 0)',
    refract: 'rgba(255, 225, 190, 0.25)',
    splash: 'rgba(245, 210, 160, 0.7)',
    label: 'rgba(255, 245, 230, 0.95)',
  },
} as const;

export type OctaveColorSet = (typeof OCTAVE_COLORS)[keyof typeof OCTAVE_COLORS];

export const DEGREE_TO_SEMITONE = [0, 2, 4, 5, 7, 9, 11];

export const KEY_SIGNATURES: Record<string, number> = {
  C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11,
  'Db': 1, 'Eb': 3, 'Gb': 6, 'Ab': 8, 'Bb': 10,
};

export const RAIN_PARTICLE_COUNT = 60;

export const BG_GRADIENT_STOPS = [
  { offset: 0, color: '#060a1a' },
  { offset: 0.35, color: '#0c1230' },
  { offset: 0.65, color: '#111838' },
  { offset: 1.0, color: '#181e42' },
] as const;
