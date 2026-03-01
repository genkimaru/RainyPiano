import {
  OCTAVE_COLORS,
  JUDGE_LINE_Y,
  TRACK_MARGIN,
  TOTAL_LANES,
} from '@/config/constants';

export class TrackRenderer {
  private time = 0;

  render(ctx: CanvasRenderingContext2D, width: number, _height: number, dt?: number): void {
    this.time += dt ?? 0.016;

    const usable = width - TRACK_MARGIN * 2;
    const laneW = usable / TOTAL_LANES;
    const octaveColors = [OCTAVE_COLORS.low, OCTAVE_COLORS.mid, OCTAVE_COLORS.high];

    for (let oct = 0; oct < 3; oct++) {
      const sx = TRACK_MARGIN + oct * 7 * laneW;
      const sw = 7 * laneW;
      ctx.fillStyle = ra(octaveColors[oct].body, 0.03);
      ctx.fillRect(sx, 0, sw, JUDGE_LINE_Y);
    }

    for (let i = 0; i <= TOTAL_LANES; i++) {
      const x = TRACK_MARGIN + i * laneW;
      const isOctaveBoundary = i % 7 === 0;
      const oct = Math.min(Math.floor(i / 7), 2);
      const c = octaveColors[oct];

      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, JUDGE_LINE_Y);
      ctx.strokeStyle = isOctaveBoundary
        ? ra(c.body, 0.20)
        : ra(c.body, 0.06);
      ctx.lineWidth = isOctaveBoundary ? 1.5 : 0.5;
      ctx.stroke();
    }

    const grad = ctx.createLinearGradient(TRACK_MARGIN, 0, width - TRACK_MARGIN, 0);
    grad.addColorStop(0.000, ra(OCTAVE_COLORS.low.body, 0.5));
    grad.addColorStop(0.330, ra(OCTAVE_COLORS.low.body, 0.5));
    grad.addColorStop(0.334, ra(OCTAVE_COLORS.mid.body, 0.5));
    grad.addColorStop(0.660, ra(OCTAVE_COLORS.mid.body, 0.5));
    grad.addColorStop(0.664, ra(OCTAVE_COLORS.high.body, 0.5));
    grad.addColorStop(1.000, ra(OCTAVE_COLORS.high.body, 0.5));

    ctx.beginPath();
    ctx.moveTo(TRACK_MARGIN, JUDGE_LINE_Y);
    ctx.lineTo(width - TRACK_MARGIN, JUDGE_LINE_Y);
    ctx.strokeStyle = grad;
    ctx.lineWidth = 2;
    ctx.stroke();

    const pulse = 0.30 + Math.sin(this.time * 3) * 0.10;
    ctx.save();
    ctx.shadowColor = `rgba(140, 210, 240, ${pulse})`;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(TRACK_MARGIN, JUDGE_LINE_Y);
    ctx.lineTo(width - TRACK_MARGIN, JUDGE_LINE_Y);
    ctx.strokeStyle = grad;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }
}

function ra(rgba: string, alpha: number): string {
  return rgba.replace(/[\d.]+\)$/, `${alpha})`);
}
