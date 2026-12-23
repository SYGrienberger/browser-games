// Het terrein in beeld (spel/strijd/terrein.js): de vakken op de grond, de mist, en een bordje met wat het doet.
// Het beeld volgt de gebeurtenissen, niet de motor: die is soms al een zet verder.
import { el } from "../../kern/dom.js";
import { GROND } from "../../kern/podium.js";
import { TERREINEN } from "../../data/terrein.js";
import { icoon } from "../../ui/pixel.js";
import { drukknop } from "../../ui/onderdelen.js";

const HOOG = 62, BOVEN = 42, V = BOVEN / 2;                // het doek, in podiumpixels; zoveel ervan boven de voeten. V: de voeten op het doek
const ROTS = 12;                                           // zo hoog sta je op de rots
const golf = (x, t, a) => Math.round(Math.sin(x / 5 + t * 2) * a);
// teken één vak: c = doek op halve grootte (1 = 2 podiumpixels), x0 = links, t = tijd in seconden
const TEKEN = {
  modder(c, x0) {
    for (let x = 0; x < 32; x++) { const y = V - 5 + golf(x0 + x, 0, 1); for (const [d, h, kleur] of [[0, 12, "#1e130c"], [1, 10, "#5a3d26"], [2, 3, "#7d5836"]]) { c.fillStyle = kleur; c.fillRect(x0 + x, y + d, 1, h); } }
    c.fillStyle = "#b48a5a"; for (const [x, y] of [[4, 0], [13, 3], [22, 0], [27, 4], [8, 5]]) c.fillRect(x0 + x, V - 2 + y, 4, 1);
    c.fillStyle = "#1e130c"; for (const [x, y] of [[6, 2], [18, 1], [25, 2]]) c.fillRect(x0 + x, V - 1 + y, 3, 2);
  },
  vuur(c, x0, t) {
    c.fillStyle = "#2b1b17"; c.fillRect(x0 + 2, V, 28, 4); c.fillStyle = "#6a4426"; for (const x of [4, 13, 21]) c.fillRect(x0 + x, V + 1, 7, 2);
    for (let x = 3; x < 29; x++) {
      const bol = 1 - Math.abs(x - 16) / 18, h = Math.round((8 + 7 * Math.abs(Math.sin(x * 0.55 + t * 5)) + 4 * Math.abs(Math.sin(x * 1.3 - t * 8))) * bol) + 1;
      for (const [k, kleur] of [[1, "#d8343c"], [0.7, "#ff8a2a"], [0.35, "#ffd84a"]]) { const n = Math.round(h * k); c.fillStyle = kleur; c.fillRect(x0 + x, V + 2 - n, 1, n); }
    }
  },
  // het water loopt door tot de rand van het beeld
  water(c, x0, t, B) {
    const van = x0 <= 16 ? -x0 : 0, tot = x0 + 48 >= B ? B - x0 : 32;
    for (let x = van; x < tot; x++) { const y = V - 5 + golf(x0 + x, t, 1); c.fillStyle = "#2f6f9add"; c.fillRect(x0 + x, y, 1, HOOG / 2 - y); c.fillStyle = "#bfe8ff"; c.fillRect(x0 + x, y, 1, 1); if ((x0 + x + Math.floor(t * 3)) % 9 < 3) { c.fillStyle = "#7fd0e8"; c.fillRect(x0 + x, y + 4, 1, 1); c.fillRect(x0 + x - 3, y + 9, 1, 1); } }
  },
  rots(c, x0) {
    const y0 = V - 8, vul = (kleur, ...r) => { c.fillStyle = kleur; for (const [x, y, w, h] of r) c.fillRect(x0 + x, y0 + y, w, h); };
    vul("#2b1b17", [3, 0, 26, 3], [1, 2, 30, 4], [0, 5, 32, 10]);
    vul("#8a92a0", [4, 1, 24, 13], [2, 3, 28, 11], [1, 6, 30, 8]); vul("#c9cfd8", [4, 1, 24, 2], [6, 5, 9, 1], [20, 8, 6, 1]);
    vul("#5e6673", [16, 5, 1, 7], [17, 8, 3, 1], [8, 9, 1, 5], [1, 12, 30, 2]);
  },
  bliksem(c, x0, t) {
    const aan = Math.floor(t * 5) % 2;
    c.fillStyle = aan ? "#ffd84a" : "#fff3b0"; for (let i = 0; i < 4; i++) { c.fillRect(x0 + 2 + i * 8, V - 5, 4, 1); c.fillRect(x0 + 2 + i * 8, V + 5, 4, 1); }
    c.fillRect(x0 + 1, V - 4, 1, 9); c.fillRect(x0 + 30, V - 4, 1, 9);
    c.fillStyle = aan ? "#ffd84a88" : "#ffd84a44"; c.fillRect(x0 + 2, V - 4, 28, 9);
  },
  gunst(c, x0, t) {
    const y = V - 8 + golf(0, t, 1);
    c.fillStyle = "#ffd84a55"; c.fillRect(x0 + 6, V - 1, 20, 3); c.fillRect(x0 + 3, V, 26, 1);
    c.fillStyle = "#2b1b17"; c.fillRect(x0 + 8, y, 17, 9); c.fillStyle = "#c98a45"; c.fillRect(x0 + 9, y + 1, 15, 7); c.fillStyle = "#e9b47a"; c.fillRect(x0 + 9, y + 1, 15, 2); c.fillStyle = "#fff3d6"; for (const x of [12, 16, 20]) c.fillRect(x0 + x, y + 2, 1, 3);
  },
};
function palen(c, x, d) {
  for (let i = 0; i < 3; i++) { const p = x + d * i * 6, h = 24 - i * 5; c.fillStyle = "#2b1b17"; c.fillRect(p - 1, V + 5 - h, 5, h); c.fillStyle = i % 2 ? "#6a4426" : "#9a6a3a"; c.fillRect(p, V + 6 - h, 3, h - 2); c.fillStyle = "#f3e6cc"; c.fillRect(p + 1, V + 3 - h, 1, 4); }
}

export function maakTerreinBeeld(B) {
  const T = B.g.terrein; if (!T) { B.terrein = null; return; }
  const D = TERREINEN[T.id], doek = el("canvas", { className: "terrein", width: B.BREED / 2, height: HOOG / 2 }), c = doek.getContext("2d");
  Object.assign(doek.style, { width: `${B.BREED}px`, height: `${HOOG}px`, top: `${GROND - BOVEN}px` });
  B.bg.after(doek);
  const sluier = T.id === "mist" ? el("div", { className: "mistsluier" }) : null; if (sluier) B.stage.append(sluier);
  const bord = drukknop({ klas: "terreinbord", titel: `${D.kort} ${D.tip}`, naam: D.naam, onclick: () => B.roep(D.kort) }, icoon(D.icoon, 1), D.naam);
  B.stage.append(bord);
  let vakken = structuredClone(T.vakken), vorige = -1, stil = false;
  const teken = (t) => {
    c.clearRect(0, 0, doek.width, doek.height);
    for (const v of vakken) TEKEN[v.soort]?.(c, 16 + v.x * 32, t, doek.width);
    if (T.id === "palissade") { palen(c, 4, 1); palen(c, doek.width - 6, -1); }
    stil = !vakken.some((v) => ["vuur", "water", "bliksem", "gunst"].includes(v.soort));
  };
  B.terrein = {
    zet(e) { if (e.vakken) { vakken = e.vakken; vorige = -1; } sluier?.classList.toggle("dicht", !!e.mist); bord.classList.toggle("nu", !!e.mist); },
    // elk beeld (camera.js): tien keer per seconde opnieuw, en alleen als er iets beweegt; wie op de rots staat, staat hoger
    frame() {
      const t = Math.floor(performance.now() / 100);
      if (vorige < 0 || (!stil && t !== vorige)) { vorige = t; teken(t / 10); }
      const r = vakken.find((v) => v.soort === "rots"); if (!r) return;
      for (const [id, f] of Object.entries(B.F)) if ((B.g.s[id].grootte ?? 1) === 1) { const ver = Math.abs(f.x - (64 + r.x * 64)); f.grond = GROND - Math.round(ROTS * Math.max(0, Math.min(1, (40 - ver) / 14))); }
    },
    x: (v) => 64 + v * 64,
  };
}
