import { LMAX, MOUTH } from './constants';
import { drawChampion, drawCostume } from './costume';
import { drawJaw } from './mouth';

interface Dot { x: number; y: number; vx: number; vy: number; r: number; col: string }
interface Smear { x: number; y: number; r: number; col: string; until: number }
const SMEAR_MS = 20_000; // sauce wipes itself off after a while

const CHEW_MS = 360, HOT_CHEW_MS = 180;
const FOCUS = { x: 0.5, y: 0.5 }; // keep his mouth in view when the photo is cropped; matches object-position in index.css

/** Owns the canvas, the moving jaw and the particles. Lives outside React so frames never trigger renders. */
export class CanvasController {
  private ctx: CanvasRenderingContext2D;
  private animId = 0;
  speed = 1;                 // chew speed multiplier (frenzy / overdrive)
  tier = 0;                  // costume tier, see TIERS
  medal = 0;                 // best season medal: places 1-3 wear it
  private lift = 0;          // + closes the mouth, - opens it wider
  private anticip = 0;       // target opening while a snack hovers near
  private flying = false;    // a snack is on its way to the mouth
  private chewStart = 0;
  private chewUntil = 0;
  private chewMs = CHEW_MS;
  private burnUntil = 0;
  private lastBeat = -1;
  private chewing = false;
  private crumbColors = ['#b07a3c'];
  private crumbs: Dot[] = [];
  private smears: Smear[] = [];

  constructor(
    private cv: HTMLCanvasElement,
    private img: HTMLImageElement,
    private on: { chewBeat: () => void; chewEnd: () => void },
  ) {
    this.ctx = cv.getContext('2d')!;
    cv.width = img.naturalWidth;
    cv.height = img.naturalHeight;
  }

  start() { this.animId = requestAnimationFrame(this.tick); }
  stop() { cancelAnimationFrame(this.animId); }

  isBusy() { return this.flying || this.chewing; }
  setAnticipation(v: number) { if (!this.isBusy()) this.anticip = v; }

  /** A snack is flying to the mouth: open wide and refuse further snacks. */
  reserve() { this.flying = true; this.anticip = -14; }

  feed(crumbs: string[], hot: boolean, sauce: boolean) {
    const now = performance.now();
    this.flying = false;
    this.anticip = 0;
    this.chewing = true;
    this.crumbColors = crumbs;
    this.chewMs = (hot ? HOT_CHEW_MS : CHEW_MS) / this.speed;
    this.chewStart = now;
    this.chewUntil = now + this.chewMs * (hot ? 10 : 5);
    this.burnUntil = hot ? this.chewUntil : 0;
    if (sauce && this.smears.length < 8) {
      this.smears.push({
        x: MOUTH.x + (Math.random() - 0.5) * 35, y: MOUTH.y + 40 + Math.random() * 8,
        r: 2.5 + Math.random() * 2, col: Math.random() > 0.5 ? '#fcf9ea' : '#ba2b18', until: now + SMEAR_MS,
      });
    }
  }

  /** A small bite: the mouth opens a little for a moment, without chewing (snacks the buildings send). */
  hap() { if (this.isBusy()) return; this.anticip = -12; setTimeout(() => { if (!this.flying) this.anticip = 0; }, 220); }

  /** Mouth wide open for a moment (the burp). */
  gape(ms: number) { this.anticip = -35; setTimeout(() => { this.anticip = 0; }, ms); }

  // Screen <-> photo coordinates. The canvas is drawn with object-fit: cover, cropped around FOCUS (see .nelson canvas in index.css).
  private frame() {
    const r = this.cv.getBoundingClientRect(), s = Math.max(r.width / this.cv.width, r.height / this.cv.height);
    return { s, ox: r.left + (r.width - this.cv.width * s) * FOCUS.x, oy: r.top + (r.height - this.cv.height * s) * FOCUS.y };
  }
  mouthOnScreen() { const f = this.frame(); return { x: f.ox + MOUTH.x * f.s, y: f.oy + MOUTH.y * f.s }; }
  nearMouth(px: number, py: number, k = 1) {
    const f = this.frame();
    return Math.hypot((px - f.ox) / f.s - MOUTH.x, (py - f.oy) / f.s - MOUTH.y) < 85 * k;
  }

  private tick = (now: number) => {
    let target = this.anticip;
    if (now < this.chewUntil) {
      const t = (now - this.chewStart) / this.chewMs;
      target = LMAX * (0.5 - 0.5 * Math.cos(t * Math.PI * 2));
      if (Math.floor(t) !== this.lastBeat && t % 1 > 0.5) {
        this.lastBeat = Math.floor(t);
        this.spawnCrumbs(2);
        this.on.chewBeat();
      }
    } else if (this.chewing) {
      this.chewing = false;
      this.lastBeat = -1;
      this.on.chewEnd();
    }
    this.lift += (target - this.lift) * (now < this.chewUntil ? 0.55 : 0.18);
    for (let i = this.crumbs.length - 1; i >= 0; i--) {
      const c = this.crumbs[i];
      c.vy += 0.5; c.x += c.vx; c.y += c.vy;
      if (c.y > 960) this.crumbs.splice(i, 1);
    }
    this.draw(now);
    this.animId = requestAnimationFrame(this.tick);
  };

  private spawnCrumbs(n: number) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    for (let i = 0; i < n; i++) {
      this.crumbs.push({
        x: MOUTH.x + (Math.random() - 0.5) * 60, y: MOUTH.y + 32, vx: (Math.random() - 0.5) * 4, vy: Math.random() * 2,
        r: 2 + Math.random() * 3, col: this.crumbColors[i % this.crumbColors.length],
      });
    }
  }

  private draw(now: number) {
    const { ctx, cv, img, lift } = this;
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.drawImage(img, 0, 0);

    drawJaw(ctx, img, lift);
    drawCostume(ctx, this.tier);
    drawChampion(ctx, this.medal);

    if (this.smears.length && this.smears[0].until < now) this.smears.shift();
    for (const s of this.smears) {
      ctx.fillStyle = s.col;
      ctx.beginPath();
      ctx.arc(s.x, s.y - (lift / LMAX) * 60, s.r, 0, 7);
      ctx.fill();
    }
    for (const c of this.crumbs) {
      ctx.fillStyle = c.col;
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.r, 0, 7);
      ctx.fill();
    }
    if (now < this.burnUntil) {                                   // "too hot" glow over the face
      ctx.fillStyle = 'rgba(230, 40, 20, 0.18)';
      ctx.beginPath();
      ctx.ellipse(490, 530, 130, 190, 0, 0, 7);
      ctx.fill();
    }
  }
}
