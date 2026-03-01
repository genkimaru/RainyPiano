import type { Raindrop, HitEffect, SplashParticle, OctaveRange } from '@/types';
import {
  OCTAVE_COLORS,
  RAINDROP_HEAD_RADIUS,
  RAINDROP_TAIL_WIDTH,
  JUDGE_LINE_Y,
  TRACK_MARGIN,
  TOTAL_LANES,
  type OctaveColorSet,
} from '@/config/constants';

function octaveOf(offset: number): OctaveRange {
  if (offset < 0) return 'low';
  if (offset === 0) return 'mid';
  return 'high';
}

function degreeLabel(pitch: string): string {
  if (pitch.startsWith('.')) return pitch[1];
  if (pitch.endsWith('.')) return pitch[0];
  return pitch;
}

export class RaindropRenderer {
  private splashParticles: SplashParticle[] = [];
  private time = 0;

  renderDrops(
    ctx: CanvasRenderingContext2D,
    drops: Raindrop[],
    width: number,
    dt: number,
  ): void {
    this.time += dt;
    const usable = width - TRACK_MARGIN * 2;
    const laneW = usable / TOTAL_LANES;

    for (const drop of drops) {
      const x = TRACK_MARGIN + (drop.lane + 0.5) * laneW;
      const c = OCTAVE_COLORS[octaveOf(drop.octaveOffset)];
      ctx.globalAlpha = drop.opacity;

      this.drawTail(ctx, x, drop, c);
      this.drawWaterHead(ctx, x, drop.y, c, degreeLabel(drop.pitch), drop.hit);

      ctx.globalAlpha = 1;
    }
  }

  /* ─────────── TEARDROP TAIL ─────────── */
  private drawTail(
    ctx: CanvasRenderingContext2D,
    x: number,
    drop: Raindrop,
    c: OctaveColorSet,
  ): void {
    const r = RAINDROP_HEAD_RADIUS;
    const tailLen = drop.height - r;
    if (tailLen < 6) return;

    const headY = drop.y;
    const tipY = headY - tailLen;
    const baseHW = RAINDROP_TAIL_WIDTH / 2;

    // Organic teardrop shape: wide at head, tapers to a thin tip
    ctx.beginPath();
    ctx.moveTo(x, tipY);
    // Left curve — cubic bezier for natural taper
    ctx.bezierCurveTo(
      x - baseHW * 0.15, tipY + tailLen * 0.3,
      x - baseHW * 0.9,  tipY + tailLen * 0.7,
      x - baseHW,         headY - r * 0.3,
    );
    // Bottom arc connecting to the head sphere
    ctx.quadraticCurveTo(x - baseHW, headY, x, headY);
    // Right side — mirror
    ctx.quadraticCurveTo(x + baseHW, headY, x + baseHW, headY - r * 0.3);
    ctx.bezierCurveTo(
      x + baseHW * 0.9,  tipY + tailLen * 0.7,
      x + baseHW * 0.15, tipY + tailLen * 0.3,
      x, tipY,
    );
    ctx.closePath();

    // Fill with gradient: transparent tip → translucent water body
    const tailGrad = ctx.createLinearGradient(0, tipY, 0, headY);
    tailGrad.addColorStop(0, c.tailTip);
    tailGrad.addColorStop(0.2, c.tailTip);
    tailGrad.addColorStop(0.5, c.tail);
    tailGrad.addColorStop(1.0, c.body);
    ctx.fillStyle = tailGrad;
    ctx.fill();

    // Inner refraction highlight — thin bright line down the center
    const innerGrad = ctx.createLinearGradient(0, tipY, 0, headY);
    innerGrad.addColorStop(0, 'transparent');
    innerGrad.addColorStop(0.35, 'transparent');
    innerGrad.addColorStop(0.6, 'rgba(255,255,255,0.10)');
    innerGrad.addColorStop(1.0, 'rgba(255,255,255,0.15)');

    ctx.beginPath();
    ctx.moveTo(x - 1, tipY + tailLen * 0.4);
    ctx.quadraticCurveTo(x - 1.5, headY - tailLen * 0.2, x - 1, headY - r * 0.5);
    ctx.lineTo(x + 1, headY - r * 0.5);
    ctx.quadraticCurveTo(x + 1.5, headY - tailLen * 0.2, x + 1, tipY + tailLen * 0.4);
    ctx.closePath();
    ctx.fillStyle = innerGrad;
    ctx.fill();

    // Thin edge sheen on left side of tail
    ctx.beginPath();
    ctx.moveTo(x - baseHW * 0.6, tipY + tailLen * 0.55);
    ctx.quadraticCurveTo(
      x - baseHW * 0.85, tipY + tailLen * 0.75,
      x - baseHW * 0.9,  headY - r * 0.5,
    );
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 0.8;
    ctx.stroke();
  }

  /* ─────────── WATER DROP HEAD ─────────── */
  private drawWaterHead(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    c: OctaveColorSet,
    label: string,
    isHit: boolean,
  ): void {
    const r = RAINDROP_HEAD_RADIUS;

    // Subtle ambient shadow beneath the drop
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.3)';
    ctx.shadowBlur = 6;
    ctx.shadowOffsetY = 2;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,0,0,0)';
    ctx.fill();
    ctx.restore();

    // Main glass body — translucent with tinted edges
    const body = ctx.createRadialGradient(
      x, y - r * 0.15, r * 0.1,
      x, y, r,
    );
    body.addColorStop(0, c.bodyInner);
    body.addColorStop(0.5, c.body);
    body.addColorStop(0.85, c.edge);
    body.addColorStop(1.0, 'rgba(255,255,255,0.08)');

    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = body;
    ctx.fill();

    // Glass rim — faint bright ring from refraction
    ctx.beginPath();
    ctx.arc(x, y, r - 0.5, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 0.8;
    ctx.stroke();

    // Primary specular highlight (top-left crescent)
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.clip();

    const specX = x - r * 0.32;
    const specY = y - r * 0.35;
    const spec = ctx.createRadialGradient(specX, specY, 0, specX, specY, r * 0.6);
    spec.addColorStop(0, c.highlight);
    spec.addColorStop(0.4, 'rgba(255,255,255,0.25)');
    spec.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = spec;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
    ctx.restore();

    // Secondary smaller specular dot (top)
    const dot = ctx.createRadialGradient(
      x - r * 0.15, y - r * 0.5, 0,
      x - r * 0.15, y - r * 0.5, r * 0.2,
    );
    dot.addColorStop(0, 'rgba(255,255,255,0.90)');
    dot.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.beginPath();
    ctx.arc(x - r * 0.15, y - r * 0.5, r * 0.2, 0, Math.PI * 2);
    ctx.fillStyle = dot;
    ctx.fill();

    // Bottom caustic — light gathering at the bottom of the sphere
    const caustic = ctx.createRadialGradient(
      x + r * 0.1, y + r * 0.35, 0,
      x + r * 0.1, y + r * 0.35, r * 0.45,
    );
    caustic.addColorStop(0, c.refract);
    caustic.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = caustic;
    ctx.fill();

    // Hit: expanding ripple rings like water surface
    if (isHit) {
      const t = (performance.now() - (0)) * 0.003;
      ctx.globalAlpha *= 0.4;
      for (let i = 0; i < 2; i++) {
        ctx.beginPath();
        ctx.arc(x, y, r + 4 + i * 6, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255,255,255,0.3)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.globalAlpha /= 0.4;
    }

    // Degree number — rendered inside like seen through water
    ctx.fillStyle = c.label;
    ctx.font = `bold ${r * 0.95}px "Noto Sans SC", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + 0.5, y + 1);
  }

  /* ─────────── HIT EFFECTS ─────────── */
  renderEffects(ctx: CanvasRenderingContext2D, effects: HitEffect[]): void {
    for (const e of effects) {
      const palette = {
        perfect: { ring: 'rgba(160,235,225,0.8)', text: 'PERFECT', textFill: 'rgba(160,235,225,0.9)' },
        good:    { ring: 'rgba(130,190,255,0.8)', text: 'GOOD',    textFill: 'rgba(130,190,255,0.9)' },
        miss:    { ring: 'rgba(255,140,140,0.7)', text: 'MISS',    textFill: 'rgba(255,140,140,0.8)' },
      };
      const c = palette[e.result];
      const expand = (1 - e.opacity) * 35;

      ctx.globalAlpha = e.opacity;

      // Water ripple rings — concentric expanding circles
      for (let i = 0; i < 3; i++) {
        const ringR = 12 + expand + i * 8;
        const ringAlpha = e.opacity * (1 - i * 0.3);
        ctx.beginPath();
        ctx.arc(e.x, e.y, ringR, 0, Math.PI * 2);
        ctx.strokeStyle = c.ring;
        ctx.lineWidth = (2.5 - i * 0.7) * ringAlpha;
        ctx.globalAlpha = ringAlpha;
        ctx.stroke();
      }

      // Floating text
      ctx.globalAlpha = e.opacity;
      ctx.fillStyle = c.textFill;
      ctx.font = 'bold 12px "Noto Sans SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(c.text, e.x, e.y - 24 - (1 - e.opacity) * 20);

      ctx.globalAlpha = 1;
    }
  }

  /* ─────────── WATER SPLASH PARTICLES ─────────── */
  addSplash(x: number, y: number, color: string): void {
    // Tiny water droplets spraying outward
    const count = 10;
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI * 0.15 - Math.random() * Math.PI * 0.7;
      const speed = 40 + Math.random() * 120;
      this.splashParticles.push({
        x: x + (Math.random() - 0.5) * 6,
        y,
        vx: Math.cos(angle) * speed * (Math.random() > 0.5 ? 1 : -1),
        vy: Math.sin(angle) * speed - 60,
        life: 1,
        maxLife: 0.3 + Math.random() * 0.25,
        color,
        size: 1 + Math.random() * 2.5,
      });
    }
  }

  updateSplash(dt: number): void {
    for (const p of this.splashParticles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 300 * dt;
      p.life -= dt / p.maxLife;
    }
    this.splashParticles = this.splashParticles.filter((p) => p.life > 0);
  }

  renderSplash(ctx: CanvasRenderingContext2D): void {
    for (const p of this.splashParticles) {
      const a = Math.max(0, p.life);
      const sz = p.size * (0.3 + p.life * 0.7);
      ctx.globalAlpha = a * 0.8;

      // Each splash particle is a tiny water droplet with highlight
      const grad = ctx.createRadialGradient(
        p.x - sz * 0.2, p.y - sz * 0.2, 0,
        p.x, p.y, sz,
      );
      grad.addColorStop(0, 'rgba(255,255,255,0.6)');
      grad.addColorStop(0.4, p.color);
      grad.addColorStop(1, 'rgba(255,255,255,0.05)');

      ctx.beginPath();
      ctx.arc(p.x, p.y, sz, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}
