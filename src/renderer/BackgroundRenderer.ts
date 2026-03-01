import type { RainParticle } from '@/types';
import { BG_GRADIENT_STOPS, RAIN_PARTICLE_COUNT } from '@/config/constants';

export class BackgroundRenderer {
  private particles: RainParticle[] = [];
  private gradientCache: CanvasGradient | null = null;
  private cachedWidth = 0;
  private cachedHeight = 0;

  init(width: number, height: number): void {
    this.particles = [];
    for (let i = 0; i < RAIN_PARTICLE_COUNT; i++) {
      this.particles.push(this.createParticle(width, height, true));
    }
  }

  private createParticle(width: number, height: number, randomY = false): RainParticle {
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -10,
      speed: 200 + Math.random() * 300,
      length: 10 + Math.random() * 25,
      opacity: 0.1 + Math.random() * 0.3,
    };
  }

  update(dt: number, width: number, height: number): void {
    for (const p of this.particles) {
      p.y += p.speed * dt;
      if (p.y > height + p.length) {
        Object.assign(p, this.createParticle(width, height));
      }
    }
  }

  render(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    if (!this.gradientCache || this.cachedWidth !== width || this.cachedHeight !== height) {
      this.gradientCache = ctx.createLinearGradient(0, 0, 0, height);
      for (const stop of BG_GRADIENT_STOPS) {
        this.gradientCache.addColorStop(stop.offset, stop.color);
      }
      this.cachedWidth = width;
      this.cachedHeight = height;
    }

    ctx.fillStyle = this.gradientCache;
    ctx.fillRect(0, 0, width, height);

    ctx.lineCap = 'round';
    for (const p of this.particles) {
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - 1, p.y + p.length);
      ctx.strokeStyle = `rgba(150, 180, 255, ${p.opacity})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }
}
