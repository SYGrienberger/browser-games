// Prestaties: wat je bijzonders deed, en de titel die je ervoor krijgt. Een nieuwe prestatie = een regel hier.
//   titel     zo mag je jezelf daarna noemen (spel/prestaties.js); tekst: wat je moet doen; doel: hoe vaak
//   stand     (save) → hoe ver je bent; uit de save zelf, of uit de tellers van save.prestaties.tel (TELLERS)
// Puur: de server rekent ze ook na.
import { REGELS } from "./gevechten.js";
import { levelNu } from "../spel/level.js";
import { moveLevel } from "../spel/moves.js";

const tel = (k) => (save) => save.prestaties?.tel[k] ?? 0;
const som = (o) => Object.values(o ?? {}).reduce((t, n) => t + n, 0);
const klaar = (save) => { try { return REGELS.vetera.klaar(save); } catch { return false; } };

export const PRESTATIES = {
  vechter: { titel: "de Vechter", icoon: "zwaard", tekst: "Win 25 gevechten.", doel: 25, stand: (s) => s.winst },
  onvermoeibaar: { titel: "de Onvermoeibare", icoon: "zwaard", tekst: "Win 250 gevechten.", doel: 250, stand: (s) => s.winst },
  ongeraakt: { titel: "de Ongeraakte", icoon: "schild", tekst: "Win 5 gevechten zonder een schrammetje.", doel: 5, stand: tel("gaaf") },
  taai: { titel: "de Taaie", icoon: "hart", tekst: "Win 3 gevechten met minder dan een tiende van je leven.", doel: 3, stand: tel("kantje") },
  bliksem: { titel: "de Bliksem", icoon: "ren", tekst: "Win 10 gevechten binnen vijf rondes.", doel: 10, stand: tel("snel") },
  herrezen: { titel: "de Herrezene", icoon: "bed", tekst: "Ga 10 keer neer, en sta 10 keer op.", doel: 10, stand: tel("neer") },
  wreker: { titel: "de Wreker", icoon: "vuist", tekst: "Versla iemand die jou eerst versloeg, en terugkwam.", doel: 1, stand: tel("vete") },
  nachtmerrie: { titel: "de Nachtmerrie", icoon: "vuist", tekst: "Beëindig 5 vetes.", doel: 5, stand: tel("vete") },
  leerling: { titel: "de Leergierige", icoon: "rol", tekst: "Leer 10 moves.", doel: 10, stand: (s) => s.moves?.geleerd.length ?? 0 },
  meester: { titel: "de Meester", icoon: "ster", tekst: "Breng een move naar level 10.", doel: 10, stand: (s) => Math.max(0, ...(s.moves?.geleerd ?? []).map((id) => moveLevel(s, id))) },
  reuzendoder: { titel: "de Reuzendoder", icoon: "adelaar", tekst: "Win 5 raids.", doel: 5, stand: (s) => som(s.raids) },
  onbreekbaar: { titel: "de Onbreekbare", icoon: "vuur", tekst: "Haal golf 10 in Overleven.", doel: 10, stand: (s) => s.overleven?.beste ?? 0 },
  uitdager: { titel: "de Uitdager", icoon: "lauwer", tekst: "Win 5 tweegevechten.", doel: 5, stand: (s) => s.duel?.w ?? 0 },
  makker: { titel: "de Makker", icoon: "vrienden", tekst: "Krijg een aandenken van een makker.", doel: 1, stand: (s) => s.band?.aandenken.length ?? 0 },
  broeder: { titel: "de Wapenbroeder", icoon: "vrienden", tekst: "Krijg een aandenken van drie makkers.", doel: 3, stand: (s) => s.band?.aandenken.length ?? 0 },
  veteraan: { titel: "de Veteraan", icoon: "ster", tekst: "Word level 50.", doel: 50, stand: levelNu },
  held: { titel: "de Held van Vetera", icoon: "lauwer", tekst: "Speel het verhaal uit.", doel: 1, stand: (s) => ((s.ronde ?? 0) > 0 || klaar(s) ? 1 : 0) },
  legende: { titel: "de Legende", icoon: "lauwer", tekst: "Speel het verhaal nog een keer uit, in ronde 2.", doel: 2, stand: (s) => (s.ronde ?? 0) + (klaar(s) ? 1 : 0) },
};
// Wat er na een gevecht bij komt: (uit, save, n) → telt het? uit: van uitkomstVan (data/gevechten.js).
export const TELLERS = {
  gaaf: (uit) => uit.gewonnen && uit.hp >= uit.maxHp, kantje: (uit) => uit.gewonnen && uit.hp < uit.maxHp / 10, snel: (uit) => uit.gewonnen && uit.ronde <= 5,
  neer: (uit) => !uit.gewonnen, vete: (uit, save, n) => uit.gewonnen && n?.modus === "hinderlaag" && !!save.tocht.val?.vete,
};
