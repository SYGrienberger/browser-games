// De reiskaart van Germania Inferior: plekken, de paden ertussen en wie waar wanneer heen mag.
// Coördinaten zijn podiumpixels (640×360) op /bg/kaart.webp.

export const PLEKKEN = {
  kamp: { naam: "Het kamp", x: 160, y: 288, tekst: "Het kamp van je stam aan de rivier. Hier rust je uit, koop je spullen en train je.", label: "r" },
  woud: { naam: "Het Woud", gebied: 1, x: 92, y: 214, tekst: "Oeroude eiken, stropers en de struikrovers van Gerulf Wolfshoofd.", label: "r" },
  noviomagus: { naam: "Noviomagus", gebied: 2, x: 383, y: 146, tekst: "De Romeinse stad aan de Waal, met de arena waar het publiek om bloed roept.", label: "r" },
  venen: { naam: "De Venen", gebied: 3, x: 296, y: 84, tekst: "Mistig veen vol dwaallichten, smokkelaars en verdwenen reizigers.", later: true, label: "l" },
  castellum: { naam: "Castellum", gebied: 4, x: 520, y: 98, tekst: "Een legerkamp van het Tiende Legioen. Hier trainen de beste Romeinse soldaten.", later: true, label: "l" },
  hoogland: { naam: "Het Hoogland", gebied: 5, x: 614, y: 66, tekst: "Kale rotsen, koude mijnen en een stam die nooit voor Rome boog.", later: true, label: "l" },
  dorp: { naam: "Het brandende dorp", gebied: 6, x: 598, y: 246, tekst: "Plunderaars hebben de boerderijen in brand gestoken. Wie helpt de boeren?", later: true, label: "l" },
  kust: { naam: "De Kust", gebied: 7, x: 104, y: 96, tekst: "Duinen, wadden en Friese zeerovers die alles roven wat drijft.", later: true, label: "r" },
};

// Paden met tussenpunten (van → naar). Samen vormen ze een boom, dus er is altijd één route.
const PADEN = [
  ["kamp", "woud", [[136, 262], [112, 240]]],
  ["kamp", "noviomagus", [[196, 262], [214, 214], [226, 176], [268, 166], [320, 160]]],
  ["noviomagus", "venen", [[372, 118], [346, 102], [318, 92]]],
  ["venen", "kust", [[262, 80], [214, 82], [160, 90]]],
  ["noviomagus", "castellum", [[428, 140], [452, 120], [488, 108]]],
  ["castellum", "hoogland", [[556, 88], [588, 74]]],
  ["castellum", "dorp", [[546, 132], [556, 168], [572, 206], [590, 230]]],
];

export const paden = () => PADEN.map(([a, b, tussen]) => ({ a, b, punten: [[PLEKKEN[a].x, PLEKKEN[a].y], ...tussen, [PLEKKEN[b].x, PLEKKEN[b].y]] }));

// De punten van de route van plek a naar plek b.
export function route(van, naar) {
  const buren = {};
  for (const p of paden()) { (buren[p.a] ??= []).push([p.b, p.punten]); (buren[p.b] ??= []).push([p.a, [...p.punten].reverse()]); }
  const vorige = { [van]: null }, rij = [van];
  while (rij.length) { const n = rij.shift(); for (const [m, pts] of buren[n] ?? []) if (!(m in vorige)) { vorige[m] = [n, pts]; rij.push(m); } }
  if (!(naar in vorige)) return [];
  const stukken = [];
  for (let n = naar; vorige[n]; n = vorige[n][0]) stukken.unshift(vorige[n][1]);
  return stukken.flatMap((pts, i) => (i ? pts.slice(1) : pts));
}
