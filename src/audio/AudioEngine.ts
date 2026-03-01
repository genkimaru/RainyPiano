import * as Tone from 'tone';
import { PianoSampler } from './PianoSampler';
import { SustainController } from './SustainController';
import { midiToNoteName } from '@/music/transpose';

export class AudioEngine {
  private sampler: PianoSampler;
  private sustainCtrl: SustainController;
  private started = false;

  constructor() {
    this.sampler = new PianoSampler();
    this.sustainCtrl = new SustainController(this.sampler);
  }

  async init(): Promise<void> {
    await Tone.start();
    await this.sampler.load();
    this.started = true;
  }

  isReady(): boolean {
    return this.started && this.sampler.isLoaded();
  }

  playNote(midi: number, velocity = 0.8): void {
    if (!this.isReady()) return;
    const name = midiToNoteName(midi);
    this.sampler.triggerAttack(name, velocity);
  }

  stopNote(midi: number): void {
    if (!this.isReady()) return;
    const name = midiToNoteName(midi);
    this.sampler.triggerRelease(name);
  }

  playNoteWithDuration(midi: number, durationSec: number, velocity = 0.8): void {
    if (!this.isReady()) return;
    const name = midiToNoteName(midi);
    this.sampler.triggerAttackRelease(name, durationSec, velocity);
  }

  startSustain(key: string, midi: number, expectedDuration: number): void {
    if (!this.isReady()) return;
    const name = midiToNoteName(midi);
    this.sampler.triggerAttack(name, 0.8);
    this.sustainCtrl.startSustain(key, name, expectedDuration);
  }

  endSustain(key: string): number {
    const result = this.sustainCtrl.endSustain(key);
    return result?.ratio ?? 0;
  }

  dispose(): void {
    this.sustainCtrl.clear();
    this.sampler.dispose();
    this.started = false;
  }
}
