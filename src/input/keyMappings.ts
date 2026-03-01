export interface KeyNote {
  degree: number;
  octaveOffset: number;
}

export const KEY_TO_NOTE: Record<string, KeyNote> = {
  '1': { degree: 1, octaveOffset: -1 },
  '2': { degree: 2, octaveOffset: -1 },
  '3': { degree: 3, octaveOffset: -1 },
  '4': { degree: 4, octaveOffset: -1 },
  '5': { degree: 5, octaveOffset: -1 },
  '6': { degree: 6, octaveOffset: -1 },
  '7': { degree: 7, octaveOffset: -1 },
  'q': { degree: 1, octaveOffset: 0 },
  'w': { degree: 2, octaveOffset: 0 },
  'e': { degree: 3, octaveOffset: 0 },
  'r': { degree: 4, octaveOffset: 0 },
  't': { degree: 5, octaveOffset: 0 },
  'y': { degree: 6, octaveOffset: 0 },
  'u': { degree: 7, octaveOffset: 0 },
  'a': { degree: 1, octaveOffset: 1 },
  's': { degree: 2, octaveOffset: 1 },
  'd': { degree: 3, octaveOffset: 1 },
  'f': { degree: 4, octaveOffset: 1 },
  'g': { degree: 5, octaveOffset: 1 },
  'h': { degree: 6, octaveOffset: 1 },
  'j': { degree: 7, octaveOffset: 1 },
};

export const NOTE_TO_KEY: Map<string, string> = new Map(
  Object.entries(KEY_TO_NOTE).map(([key, note]) => [
    `${note.degree}_${note.octaveOffset}`,
    key,
  ])
);

export function getLaneForKey(key: string): number | null {
  const note = KEY_TO_NOTE[key.toLowerCase()];
  if (!note) return null;
  return (note.octaveOffset + 1) * 7 + (note.degree - 1);
}
