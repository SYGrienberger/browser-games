// Costume pieces drawn in canvas (photo) coordinates, tuned to the 900x930 photo: he looks down to the left, his eyes
// near (390,482) and (482,463), the top of his hair near (555,110).
const poly = (ctx: CanvasRenderingContext2D, pts: number[][]) => {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
};

/** tier 1: party hat + shades, 2: snack-pope mitre, robe and frikandel scepter, 3: neon cyborg visor. */
export function drawCostume(ctx: CanvasRenderingContext2D, tier: number) {
  if (!tier) return;
  ctx.save();
  if (tier === 2) {
    poly(ctx, [[290, 760], [370, 725], [450, 930], [240, 930]]);                // robe, open in the middle
    ctx.fillStyle = 'rgba(250,245,230,.92)'; ctx.fill();
    ctx.lineWidth = 10; ctx.strokeStyle = '#e0b020'; ctx.stroke();
    poly(ctx, [[770, 590], [900, 660], [900, 930], [620, 930], [680, 740]]);
    ctx.fill(); ctx.stroke();
    ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(830, 930); ctx.lineTo(830, 610); ctx.stroke(); // scepter
    ctx.fillStyle = '#8a4a26'; ctx.beginPath(); ctx.ellipse(830, 560, 22, 60, 0.1, 0, 7); ctx.fill();
    poly(ctx, [[400, 215], [405, 110], [520, 15], [640, 85], [670, 185]]);      // mitre
    ctx.fillStyle = '#f0c030'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#a77a10'; ctx.stroke();
    ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(524, 50); ctx.lineTo(534, 170); ctx.moveTo(484, 105); ctx.lineTo(574, 97); ctx.stroke();
  } else if (tier === 1) {
    poly(ctx, [[435, 170], [630, 145], [510, 25]]);                             // party hat
    ctx.fillStyle = '#e91e8c'; ctx.fill();
    ctx.strokeStyle = '#ffe14d'; ctx.lineWidth = 10;
    for (const [a, b] of [[[458, 136], [590, 118]], [[481, 96], [550, 87]]]) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    ctx.fillStyle = '#ffe14d'; ctx.beginPath(); ctx.arc(510, 28, 18, 0, 7); ctx.fill();
    ctx.fillStyle = '#111';                                                      // shades
    for (const [x, y, r] of [[388, 484, 26], [482, 466, 48]]) { ctx.beginPath(); ctx.ellipse(x, y, r, 34, -0.2, 0, 7); ctx.fill(); }
    ctx.strokeStyle = '#111'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(408, 476); ctx.lineTo(440, 468); ctx.moveTo(526, 452); ctx.lineTo(670, 432); ctx.stroke();
  } else {
    ctx.shadowColor = '#00f0ff'; ctx.shadowBlur = 24;
    poly(ctx, [[362, 448], [550, 415], [560, 495], [366, 526]]);                // visor
    ctx.fillStyle = 'rgba(0,240,255,.35)'; ctx.fill();
    ctx.strokeStyle = '#00f0ff'; ctx.lineWidth = 6; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(555, 450); ctx.lineTo(670, 430); ctx.moveTo(530, 498); ctx.lineTo(560, 550); ctx.lineTo(600, 560); ctx.moveTo(520, 420); ctx.lineTo(560, 350); ctx.lineTo(640, 340); ctx.stroke();
    ctx.shadowColor = '#ff2040'; ctx.fillStyle = '#ff2040';
    ctx.beginPath(); ctx.arc(482, 466, 18, 0, 7); ctx.fill();
  }
  ctx.restore();
}

const PLACE = ['', '#f0c030', '#c9d1d6', '#c27a3a'], EDGE = ['', '#a77a10', '#7d868c', '#7d4a1c'];
/** The season champion's medal on a ribbon, in gold, silver or bronze for places 1 to 3 (nothing for the rest). Drawn over any costume. */
export function drawChampion(ctx: CanvasRenderingContext2D, medal: number) {
  if (medal < 1 || medal > 3) return;
  ctx.save();
  ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 26; ctx.lineCap = 'round';      // ribbon
  ctx.beginPath(); ctx.moveTo(430, 740); ctx.lineTo(560, 810); ctx.lineTo(690, 690); ctx.stroke();
  ctx.fillStyle = PLACE[medal]; ctx.strokeStyle = EDGE[medal]; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.arc(560, 850, 64, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = EDGE[medal]; ctx.font = 'bold 84px Bungee, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(medal), 560, 854);
  ctx.restore();
}
