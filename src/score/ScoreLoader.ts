import type { Score } from '@/types';

const scoreCache = new Map<string, Score>();

export async function loadScore(path: string): Promise<Score> {
  const cached = scoreCache.get(path);
  if (cached) return cached;

  const response = await fetch(path);
  if (!response.ok) throw new Error(`Failed to load score: ${path}`);

  const score: Score = await response.json();
  scoreCache.set(path, score);
  return score;
}

export function clearScoreCache(): void {
  scoreCache.clear();
}
