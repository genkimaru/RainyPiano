import { PianoSampler } from './PianoSampler';

interface SustainEntry {
  note: string;
  startTime: number;
  expectedDuration: number;
}

export class SustainController {
  private activeSustains = new Map<string, SustainEntry>();
  private sampler: PianoSampler;

  constructor(sampler: PianoSampler) {
    this.sampler = sampler;
  }

  startSustain(key: string, note: string, expectedDuration: number): void {
    this.activeSustains.set(key, {
      note,
      startTime: performance.now(),
      expectedDuration,
    });
  }

  endSustain(key: string): { ratio: number; note: string } | null {
    const entry = this.activeSustains.get(key);
    if (!entry) return null;

    this.activeSustains.delete(key);
    const elapsed = (performance.now() - entry.startTime) / 1000;
    const ratio = Math.min(elapsed / entry.expectedDuration, 1);

    this.sampler.triggerRelease(entry.note);

    return { ratio, note: entry.note };
  }

  isActive(key: string): boolean {
    return this.activeSustains.has(key);
  }

  clear(): void {
    for (const entry of this.activeSustains.values()) {
      this.sampler.triggerRelease(entry.note);
    }
    this.activeSustains.clear();
  }
}
