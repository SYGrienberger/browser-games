// Paden op een kaart: de kortste weg van a naar b en hoe lang die is. Voor de wereldkaart (kaart.js) en
// de kaart van een gebied (plaatsen.js). paden: [{ a, b, punten: [[x, y], …] }] (van a naar b).

export const lengte = (punten) => punten.reduce((t, [x, y], i) => (i ? t + Math.hypot(x - punten[i - 1][0], y - punten[i - 1][1]) : 0), 0);

// De punten van de kortste route van a naar b ([] als er geen is).
export function route(paden, van, naar) {
  const buren = {};
  for (const p of paden) { (buren[p.a] ??= []).push([p.b, p.punten]); (buren[p.b] ??= []).push([p.a, [...p.punten].reverse()]); }
  const ver = { [van]: 0 }, vorige = {}, gehad = new Set();
  for (;;) {
    const n = Object.keys(ver).filter((k) => !gehad.has(k)).sort((p, q) => ver[p] - ver[q])[0];
    if (n === undefined || n === naar) break;
    gehad.add(n);
    for (const [m, pts] of buren[n] ?? []) { const d = ver[n] + lengte(pts); if (!(ver[m] <= d)) { ver[m] = d; vorige[m] = [n, pts]; } }
  }
  const stukken = [];
  for (let n = naar; vorige[n] && n !== van; n = vorige[n][0]) stukken.unshift(vorige[n][1]);
  return stukken.flatMap((pts, i) => (i ? pts.slice(1) : pts));
}
