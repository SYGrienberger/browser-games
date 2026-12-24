// SPIKE. De regels van een gevecht met een echte vloer in plaats van een lijn. Puur: geen scherm, toeval komt van buiten.
//   Vloer    vakken (x, z); wie erop staat kijkt een van vier kanten op (kijkt: 0 = +z, 1 = +x, 2 = -z, 3 = -x)
//   Beurt    vier passen. Stappen en draaien kosten er een, een klap een tot vier.
//   Bereik   de drie vakken vóór je. Wie daar niet staat, raak je niet: dus moet je draaien.
//   Kant     van voren vangt een schild de helft op, in de zij doet een klap 1,5 keer zoveel en in de rug 2 keer.
//   Uithaal  de vijand heft zijn knots en slaat pas in zijn volgende beurt. Sta je er dan niet meer, dan is hij uit balans.
export const PASSEN = 4, KIJK = [[0, 1], [1, 0], [0, -1], [-1, 0]];
export const KLAP = { snel: { kost: 1, schade: 6 }, normaal: { kost: 2, schade: 13 }, zwaar: { kost: 4, schade: 27 } };
const MAAL = { voor: 1, zij: 1.5, rug: 2 }, RICHTING = { vooruit: 0, links: 1, achteruit: 2, rechts: 3 };
export const opVloer = (x, z) => Math.abs(x) <= 4 && Math.abs(z) <= 4 && Math.abs(x) + Math.abs(z) <= 6;

export function nieuw(rnd = Math.random) {
  const s = (id, naam, hp, x, z, kijkt) => ({ id, naam, hp, max: hp, x, z, kijkt, schild: false, uithaal: null, open: false });
  return { rnd, wie: "jij", passen: PASSEN, ronde: 1, klaar: null, s: { jij: s("jij", "Jij", 70, 0, -2, 0), hij: { ...s("hij", "Ursus", 100, 0, 2, 2), schild: true } } };
}
export const ander = (g, wie) => g.s[wie === "jij" ? "hij" : "jij"];
// waar b staat, gezien vanuit a: hoeveel vakken naar voren en hoeveel naar links
export function vanuit(a, b) { const [vx, vz] = KIJK[a.kijkt], dx = b.x - a.x, dz = b.z - a.z; return { voor: dx * vx + dz * vz, links: dx * vz - dz * vx }; }
export const vakkenVoor = (a) => { const [vx, vz] = KIJK[a.kijkt]; return [1, 0, -1].map((l) => [a.x + vx + vz * l, a.z + vz - vx * l]); };
// een uithaal reikt drie vakken diep: achteruit lopen helpt niet, opzij wel
export const uithaalVakken = (a) => { const [vx, vz] = KIJK[a.kijkt]; return [0, 1, 2].flatMap((d) => vakkenVoor(a).map(([x, z]) => [x + vx * d, z + vz * d])).filter(([x, z]) => opVloer(x, z)); };
export const raakbaar = (a, b) => vakkenVoor(a).some(([x, z]) => x === b.x && z === b.z);
export const kantVan = (doel, van) => { const { voor } = vanuit(doel, van); return voor > 0 ? "voor" : voor === 0 ? "zij" : "rug"; };

const naar = (s, richting) => { const [x, z] = KIJK[(s.kijkt + RICHTING[richting]) % 4]; return [s.x + x, s.z + z]; };
export function kan(g, doe) {
  const ik = g.s[g.wie], hij = ander(g, g.wie);
  if (g.klaar) return false;
  if (doe === "klaar") return true;
  if (doe === "schild") return !ik.schild && g.passen >= 1;
  if (KLAP[doe]) return g.passen >= KLAP[doe].kost && raakbaar(ik, hij);
  if (doe === "uithaal") return g.passen >= 2;
  if (g.passen < 1) return false;
  if (doe === "draailinks" || doe === "draairechts") return true;
  const [x, z] = naar(ik, doe); return opVloer(x, z) && !(hij.x === x && hij.z === z);
}
function raak(g, ik, hij, schade, ev, soort) {
  const kant = kantVan(hij, ik), dekt = hij.schild && !hij.open && !hij.uithaal && kant === "voor";
  const n = Math.max(1, Math.round(schade * MAAL[kant] * (dekt ? 0.5 : 1) * (0.85 + g.rnd() * 0.3)));
  hij.hp = Math.max(0, hij.hp - n); ev.push({ type: "klap", wie: ik.id, soort, kant, dekt, schade: n, hp: hij.hp });
  if (!hij.hp) { g.klaar = ik.id; ev.push({ type: "neer", wie: hij.id }); }
}
// Doet één ding en geeft terug wat er te zien is.
export function doe(g, wat) {
  if (!kan(g, wat)) return [];
  const ik = g.s[g.wie], hij = ander(g, g.wie), ev = [];
  if (wat === "klaar") g.passen = 0;
  else if (wat === "schild") { ik.schild = true; g.passen--; ev.push({ type: "schild", wie: ik.id }); }
  else if (wat === "uithaal") { ik.uithaal = uithaalVakken(ik); g.passen = 0; ev.push({ type: "uithaal", wie: ik.id }); }
  else if (KLAP[wat]) { g.passen -= KLAP[wat].kost; raak(g, ik, hij, KLAP[wat].schade * (ik.id === "hij" ? 0.8 : 1), ev, wat); }
  else if (wat.startsWith("draai")) { ik.kijkt = (ik.kijkt + (wat === "draailinks" ? 1 : 3)) % 4; g.passen--; ev.push({ type: "draai", wie: ik.id, om: wat === "draailinks" ? 1 : -1 }); }
  else { [ik.x, ik.z] = naar(ik, wat); g.passen--; ev.push({ type: "stap", wie: ik.id, x: ik.x, z: ik.z }); }
  if (!g.klaar && g.passen <= 0) wissel(g, ev);
  return ev;
}
function wissel(g, ev) {
  g.s[g.wie].open = false; g.wie = g.wie === "jij" ? "hij" : "jij"; g.passen = PASSEN;
  const ik = g.s[g.wie], doel = ander(g, g.wie);
  if (g.wie === "jij") { g.ronde++; ik.schild = false; }
  ev.push({ type: "beurt", wie: g.wie });
  if (!ik.uithaal) return;
  const mis = !ik.uithaal.some(([x, z]) => x === doel.x && z === doel.z);
  ik.uithaal = null; g.passen = 2;
  if (mis) { ik.open = true; ev.push({ type: "misser", wie: ik.id }); } else raak(g, ik, doel, 32, ev, "zwaar");
}
// Wat de vijand doet: naar je toe draaien, dichterbij komen, en dan slaan of uithalen.
export function brein(g) {
  const ik = g.s[g.wie], jij = ander(g, g.wie);
  if (raakbaar(ik, jij)) {
    if (!ik.open && g.passen >= 2 && g.rnd() < 0.5) return "uithaal";
    return g.passen >= 2 ? "normaal" : "snel";
  }
  const { voor, links } = vanuit(ik, jij);
  if (voor < Math.abs(links) || voor <= 0) return links > 0 ? "draailinks" : links < 0 ? "draairechts" : g.rnd() < 0.5 ? "draailinks" : "draairechts";
  if (kan(g, "vooruit")) return "vooruit";
  return "klaar";
}
