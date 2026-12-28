// De krachten van de spelmodus overleven: na elke gewonnen golf kies je er één van drie. Ze gelden tot de run voorbij
// is, en ze zijn er alleen in die run. Puur, ook voor de server (overleven.regels.js).
//   pas(ik)   past jouw strijder aan voordat de golf begint (bouwOpzet in data/gevechten.js)
//   eens      kun je maar één keer kiezen; de rest stapelt
import { toeval, hash } from "../../spel/toeval.js";

const heel = (x) => Math.max(1, Math.round(x));
const mod = (id, kracht) => (ik) => { ik.mods.push({ id, kracht: heel(kracht(ik)) }); };
const klap = (ik) => (ik.W.schade[0] + ik.W.schade[1]) / 2 + ik.kracht * 0.5;
const meer = (k, n) => (ik) => { ik[k] += n(ik); };

export const KRACHTEN = {
  beer: { naam: "Kracht van de beer", icoon: "vuist", tekst: "Je slaat 15% harder.", pas: (ik) => { ik.W.schade = ik.W.schade.map((s) => heel(s * 1.15)); ik.kracht = heel(ik.kracht * 1.15); } },
  eik: { naam: "Hart van eik", icoon: "hart", tekst: "20% meer leven, nu en in elke golf hierna.", pas: (ik) => { const n = heel(ik.maxHp * 0.2); ik.maxHp += n; ik.hp += n; } },
  hert: { naam: "Benen van het hert", icoon: "ren", tekst: "+3 behendigheid: vaker raak, en minder vaak geraakt.", pas: meer("beh", () => 3) },
  os: { naam: "Adem van de os", icoon: "bliksem", tekst: "30% meer uithouding.", pas: (ik) => { const n = heel(ik.maxSta * 0.3); ik.maxSta += n; ik.sta += n; } },
  huid: { naam: "Everzwijnhuid", icoon: "schild", tekst: "Elke klap die je krijgt, doet minder schade.", eens: true, pas: mod("steenhuid", (ik) => ik.maxHp * 0.015 + 0.5) },
  muur: { naam: "Schildmuur", icoon: "schild", tekst: "Als je verdedigt, komt er een kwart minder doorheen.", eens: true, pas: (ik) => { ik.blok = Math.round(ik.blok * 75) / 100; } },
  wolf: { naam: "Bloed van de wolf", icoon: "wolf", tekst: "Je krijgt een deel van je schade terug als leven.", eens: true, pas: mod("levensdief", () => 15) },
  bliksem: { naam: "Donars vuist", icoon: "bliksem", tekst: "Eén op de zes treffers doet de helft meer schade.", eens: true, pas: mod("bliksem", () => 50) },
  eerste: { naam: "Eerste slag", icoon: "zwaard", tekst: "Je eerste treffer van elke golf is twee keer zo hard.", eens: true, pas: mod("eersteslag", () => 100) },
  stug: { naam: "Taaie Bataaf", icoon: "ster", tekst: "Eén keer per golf overleef je de klap die je zou vellen, met 1 leven.", eens: true, pas: mod("onverzettelijk", () => 1) },
  kruik: { naam: "Kruik van Wiske", icoon: "fles", tekst: "In elke golf een drankje extra, van het huis.", eens: true, pas: (ik) => { ik.drank = (ik.drank ?? 0) + 1; } },
  doorn: { naam: "Doornen", icoon: "schild", tekst: "Blok je een klap, dan prikt je schild terug.", eens: true, pas: mod("kaatser", (ik) => klap(ik) * 0.4) },
};
const KEUS = 3;

// Welke drie je na deze golf mag kiezen: volgt uit het grootboek, dus het spel en de server komen op hetzelfde uit.
export const kansenNa = (save, golf, heb = []) => kansen(`kracht:${golf}:${save.winst}:${save.verlies}`, heb);
// Drie verschillende, uit een vaste worp.
export function kansen(worp, heb = []) {
  const rnd = toeval(hash(worp)), over = Object.keys(KRACHTEN).filter((id) => !KRACHTEN[id].eens || !heb.includes(id));
  return Array.from({ length: KEUS }, () => over.splice(Math.floor(rnd() * over.length), 1)[0]);
}
export function geefKrachten(ik, heb = []) { for (const id of heb) KRACHTEN[id]?.pas(ik); }
// "Hart van eik ×2"
export const krachtNamen = (heb = []) => [...new Set(heb)].map((id) => { const n = heb.filter((x) => x === id).length; return `${KRACHTEN[id].naam}${n > 1 ? ` ×${n}` : ""}`; });
