import { JAW, LMAX } from './constants';

const COL = 2;   // column width in photo pixels
// Depths below the upper lip (photo px) where the jaw's pull is sampled: it rises over the open mouth, holds over
// the chin and fades out towards the neck.
const KNOTS = [0, 16, 32, 48, 64, JAW.lip, JAW.chin, JAW.chin + 22, JAW.chin + 45, JAW.chin + 68, JAW.fade];

const smooth = (t: number) => { const c = Math.min(1, Math.max(0, t)); return c * c * (3 - 2 * c); };
/** How much of the jaw's movement a point this far below the upper lip follows (0 above the lip, 1 on the chin). */
const pull = (d: number) => (d <= JAW.lip ? smooth(d / JAW.lip) : 1 - smooth((d - JAW.chin) / (JAW.fade - JAW.chin)));

/**
 * Nelson's own mouth moves: the lower jaw of the photo is pulled up (chewing, shut at `lift` LMAX) or down (wider
 * than the photo, `lift` below 0). Columns of the photo are restretched between the upper lip and the neck; the
 * part above the upper lip never moves.
 */
export function drawJaw(ctx: CanvasRenderingContext2D, img: HTMLImageElement, lift: number) {
  const up = Math.max(-JAW.open, Math.min(JAW.shut, (lift / LMAX) * JAW.shut)); // + moves the jaw up
  if (Math.abs(up) < 0.3) return;
  for (let x = JAW.x - JAW.w; x < JAW.x + JAW.w; x += COL) {
    const cx = x + COL / 2, side = 1 - smooth((Math.abs(cx - JAW.x) - JAW.core) / (JAW.w - JAW.core));
    if (side <= 0.001) continue;
    const top = JAW.lipY + JAW.slope * (cx - JAW.x), move = up * side;
    for (let i = 0; i < KNOTS.length - 1; i++) {
      const a = KNOTS[i], b = KNOTS[i + 1];
      const da = top + a - move * pull(a), db = top + b - move * pull(b);
      // +0.5 overlaps the neighbour so no seams show between strips
      ctx.drawImage(img, x, top + a, COL, b - a, x, da, COL + 0.5, db - da + 0.5);
    }
  }
}
