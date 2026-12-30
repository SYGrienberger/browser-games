import { LMAX, MOUTH } from './constants';

const RX = 62;
/**
 * The cartoon mouth, a sticker over the photo: the photo itself is never deformed. `lift` LMAX is shut, 0 a hungry
 * smile, below 0 wide open.
 */
export function drawMouth(ctx: CanvasRenderingContext2D, lift: number) {
  const open = Math.max(0, (LMAX - lift) / LMAX), h = 6 + 40 * open; // jaw drop below the upper lip
  ctx.save();
  ctx.translate(MOUTH.x, MOUTH.y);
  ctx.rotate(MOUTH.tilt);
  ctx.lineJoin = 'round';
  // sticker: a drawn beard patch with a white cut-out edge, growing along with the jaw
  const bottom = Math.max(56, h + 6);
  const patch = () => { ctx.beginPath(); ctx.ellipse(0, 0, 84, 50, 0, Math.PI, 0); ctx.ellipse(0, 0, 84, bottom, 0, 0, Math.PI); ctx.closePath(); };
  patch(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 16; ctx.stroke();
  patch(); ctx.fillStyle = '#6B4023'; ctx.fill(); ctx.strokeStyle = '#141617'; ctx.lineWidth = 5; ctx.stroke();
  // mouth: a flat upper lip and a bowl that drops
  const top = -26;
  const bowl = () => { ctx.beginPath(); ctx.moveTo(-RX, top); ctx.quadraticCurveTo(0, top - 10, RX, top); ctx.bezierCurveTo(RX, top + h * 1.45, -RX, top + h * 1.45, -RX, top); ctx.closePath(); };
  bowl(); ctx.fillStyle = '#5A1414'; ctx.fill();
  ctx.save(); bowl(); ctx.clip();
  ctx.fillStyle = '#F0707C'; ctx.beginPath(); ctx.ellipse(0, top + h * 1.15, 36, h * 0.45, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.fillRect(-RX, top - 12, RX * 2, 12 + Math.min(14, h * 0.4));
  ctx.restore();
  bowl(); ctx.strokeStyle = '#D9606A'; ctx.lineWidth = 13; ctx.stroke();
  ctx.restore();
}
