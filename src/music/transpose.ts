import { DEGREE_TO_SEMITONE, KEY_SIGNATURES } from '@/config/constants';

export function degreeToMidi(degree: number, octaveOffset: number, key: string): number {
  const baseOctave = 4;
  const keyOffset = KEY_SIGNATURES[key] ?? 0;
  const semitone = DEGREE_TO_SEMITONE[degree - 1];
  return (baseOctave + octaveOffset) * 12 + semitone + keyOffset;
}

export function midiToFrequency(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function midiToNoteName(midi: number): string {
  const names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const octave = Math.floor(midi / 12) - 1;
  return `${names[midi % 12]}${octave}`;
}

export function getAvailableKeys(): string[] {
  return Object.keys(KEY_SIGNATURES);
}
