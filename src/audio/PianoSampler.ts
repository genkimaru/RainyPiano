import * as Tone from 'tone';

export class PianoSampler {
  private sampler: Tone.Sampler | null = null;
  private loaded = false;

  async load(): Promise<void> {
    if (this.loaded) return;

    return new Promise<void>((resolve) => {
      this.sampler = new Tone.Sampler({
        urls: {
          A0: 'A0.mp3', C1: 'C1.mp3', 'D#1': 'Ds1.mp3', 'F#1': 'Fs1.mp3',
          A1: 'A1.mp3', C2: 'C2.mp3', 'D#2': 'Ds2.mp3', 'F#2': 'Fs2.mp3',
          A2: 'A2.mp3', C3: 'C3.mp3', 'D#3': 'Ds3.mp3', 'F#3': 'Fs3.mp3',
          A3: 'A3.mp3', C4: 'C4.mp3', 'D#4': 'Ds4.mp3', 'F#4': 'Fs4.mp3',
          A4: 'A4.mp3', C5: 'C5.mp3', 'D#5': 'Ds5.mp3', 'F#5': 'Fs5.mp3',
          A5: 'A5.mp3', C6: 'C6.mp3', 'D#6': 'Ds6.mp3', 'F#6': 'Fs6.mp3',
          A6: 'A6.mp3', C7: 'C7.mp3', 'D#7': 'Ds7.mp3',
          C8: 'C8.mp3',
        },
        release: 1,
        baseUrl: 'https://tonejs.github.io/audio/salamander/',
        onload: () => {
          this.loaded = true;
          resolve();
        },
      }).toDestination();
    });
  }

  triggerAttack(note: string, velocity = 0.8): void {
    if (!this.sampler || !this.loaded) return;
    this.sampler.triggerAttack(note, Tone.now(), velocity);
  }

  triggerRelease(note: string): void {
    if (!this.sampler || !this.loaded) return;
    this.sampler.triggerRelease(note, Tone.now() + 0.1);
  }

  triggerAttackRelease(note: string, duration: number | string, velocity = 0.8): void {
    if (!this.sampler || !this.loaded) return;
    this.sampler.triggerAttackRelease(note, duration, Tone.now(), velocity);
  }

  isLoaded(): boolean {
    return this.loaded;
  }

  dispose(): void {
    this.sampler?.dispose();
    this.sampler = null;
    this.loaded = false;
  }
}
