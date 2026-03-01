import { BackgroundRenderer } from './BackgroundRenderer';
import { TrackRenderer } from './TrackRenderer';
import { PianoBarRenderer } from './PianoBarRenderer';
import { RaindropRenderer } from './RaindropRenderer';
import type { Raindrop, HitEffect } from '@/types';

export class CanvasRenderer {
  private ctx: CanvasRenderingContext2D;
  private width: number;
  private height: number;

  readonly background: BackgroundRenderer;
  readonly tracks: TrackRenderer;
  readonly pianoBar: PianoBarRenderer;
  readonly raindrops: RaindropRenderer;

  constructor(canvas: HTMLCanvasElement, width: number, height: number) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Cannot get 2D context');

    this.ctx = ctx;
    this.width = width;
    this.height = height;

    this.background = new BackgroundRenderer();
    this.tracks = new TrackRenderer();
    this.pianoBar = new PianoBarRenderer();
    this.raindrops = new RaindropRenderer();

    this.background.init(width, height);
  }

  resize(width: number, height: number): void {
    this.width = width;
    this.height = height;
    this.background.init(width, height);
  }

  render(
    dt: number,
    drops: Raindrop[],
    effects: HitEffect[],
    pressedLanes: Set<number>,
  ): void {
    const { ctx, width, height } = this;

    this.background.update(dt, width, height);
    this.background.render(ctx, width, height);

    this.tracks.render(ctx, width, height, dt);

    this.raindrops.updateSplash(dt);
    this.raindrops.renderDrops(ctx, drops, width, dt);
    this.raindrops.renderEffects(ctx, effects);
    this.raindrops.renderSplash(ctx);

    this.pianoBar.setPressedLanes(pressedLanes);
    this.pianoBar.render(ctx, width, height);
  }

  getContext(): CanvasRenderingContext2D {
    return this.ctx;
  }
}
