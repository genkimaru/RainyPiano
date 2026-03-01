import {
  OCTAVE_COLORS,
  PIANO_BAR_HEIGHT,
  JUDGE_LINE_Y,
  TRACK_MARGIN,
  TOTAL_LANES,
} from '@/config/constants';

const DEGREE_LABELS = ['1', '2', '3', '4', '5', '6', '7'];
const OCTAVE_LABELS = ['低', '中', '高'];
const KEY_HINTS = [
  ['1', '2', '3', '4', '5', '6', '7'],
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J'],
];

export class PianoBarRenderer {
  private pressedLanes = new Set<number>();

  setPressedLanes(lanes: Set<number>): void {
    this.pressedLanes = lanes;
  }

  render(ctx: CanvasRenderingContext2D, width: number, _height: number): void {
    const usable = width - TRACK_MARGIN * 2;
    const laneW = usable / TOTAL_LANES;
    const barY = JUDGE_LINE_Y;
    const barH = PIANO_BAR_HEIGHT;

    const bgGrad = ctx.createLinearGradient(0, barY, 0, barY + barH);
    bgGrad.addColorStop(0, 'rgba(6, 10, 26, 0.92)');
    bgGrad.addColorStop(1, 'rgba(6, 10, 26, 0.98)');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(TRACK_MARGIN, barY, usable, barH);

    const octaveColors = [OCTAVE_COLORS.low, OCTAVE_COLORS.mid, OCTAVE_COLORS.high];

    for (let oct = 0; oct < 3; oct++) {
      const c = octaveColors[oct];
      const startLane = oct * 7;
      const sx = TRACK_MARGIN + startLane * laneW;

      ctx.fillStyle = ra(c.body, 0.06);
      ctx.fillRect(sx, barY, 7 * laneW, barH);

      ctx.fillStyle = ra(c.body, 0.25);
      ctx.font = '9px "Noto Sans SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(OCTAVE_LABELS[oct], sx + 3.5 * laneW, barY + 4);

      for (let d = 0; d < 7; d++) {
        const lane = startLane + d;
        const kx = TRACK_MARGIN + lane * laneW;
        const cx = kx + laneW / 2;
        const pressed = this.pressedLanes.has(lane);

        if (pressed) {
          ctx.fillStyle = ra(c.body, 0.35);
          ctx.fillRect(kx + 1, barY, laneW - 2, barH);

          ctx.save();
          ctx.shadowColor = c.highlight;
          ctx.shadowBlur = 18;
          ctx.fillStyle = ra(c.body, 0.6);
          ctx.fillRect(kx + 2, barY, laneW - 4, 3);
          ctx.restore();
        }

        ctx.fillStyle = pressed ? '#fff' : c.label;
        ctx.font = `bold ${pressed ? 16 : 14}px "Noto Sans SC", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(DEGREE_LABELS[d], cx, barY + barH / 2 - 6);

        ctx.fillStyle = pressed
          ? 'rgba(255,255,255,0.75)'
          : ra(c.body, 0.45);
        ctx.font = '10px monospace';
        ctx.textBaseline = 'middle';
        ctx.fillText(KEY_HINTS[oct][d], cx, barY + barH / 2 + 14);
      }
    }

    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1;
    ctx.strokeRect(TRACK_MARGIN, barY, usable, barH);

    for (let i = 1; i < TOTAL_LANES; i++) {
      const x = TRACK_MARGIN + i * laneW;
      ctx.beginPath();
      ctx.moveTo(x, barY + 16);
      ctx.lineTo(x, barY + barH - 4);
      ctx.strokeStyle = i % 7 === 0
        ? 'rgba(255,255,255,0.12)'
        : 'rgba(255,255,255,0.04)';
      ctx.lineWidth = 0.5;
      ctx.stroke();
    }
  }
}

function ra(rgba: string, alpha: number): string {
  return rgba.replace(/[\d.]+\)$/, `${alpha})`);
}
