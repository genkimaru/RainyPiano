import type { Score, NoteDef, Raindrop } from '@/types';
import { DEGREE_TO_SEMITONE, KEY_SIGNATURES } from '@/config/constants';

function parsePitch(pitch: string): { degree: number; octaveOffset: number } | null {
  if (pitch === '0') return null;

  if (pitch.startsWith('.')) {
    const d = parseInt(pitch[1], 10);
    return { degree: d, octaveOffset: -1 };
  }
  if (pitch.endsWith('.')) {
    const d = parseInt(pitch[0], 10);
    return { degree: d, octaveOffset: 1 };
  }

  const d = parseInt(pitch, 10);
  if (d >= 1 && d <= 7) return { degree: d, octaveOffset: 0 };
  return null;
}

export function pitchToLane(degree: number, octaveOffset: number): number {
  return (octaveOffset + 1) * 7 + (degree - 1);
}

export function noteToMidi(degree: number, octaveOffset: number, key: string): number {
  const baseOctave = 4;
  const keyOffset = KEY_SIGNATURES[key] ?? 0;
  const semitone = DEGREE_TO_SEMITONE[degree - 1];
  return (baseOctave + octaveOffset) * 12 + semitone + keyOffset;
}

export function midiToNoteName(midi: number): string {
  const names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const octave = Math.floor(midi / 12) - 1;
  const note = names[midi % 12];
  return `${note}${octave}`;
}

export function parseScore(score: Score, key?: string): Raindrop[] {
  const bpm = score.meta.bpm;
  const beatDuration = 60 / bpm;
  const resolvedKey = key ?? score.meta.key;
  let id = 0;

  const results: Raindrop[] = [];

  for (const n of score.notes) {
    if (n.pitch === '0') continue;
    const parsed = parsePitch(n.pitch);
    if (!parsed) continue;

    const { degree, octaveOffset } = parsed;
    const beatTime = n.beat * beatDuration;
    const durationSec = n.duration * beatDuration;

    results.push({
      id: id++,
      degree,
      octaveOffset,
      pitch: n.pitch,
      beatTime,
      duration: n.duration,
      durationSec,
      lane: pitchToLane(degree, octaveOffset),
      y: 0,
      height: 0,
      active: false,
      hit: false,
      missed: false,
      opacity: 1,
    });
  }

  return results;
}
