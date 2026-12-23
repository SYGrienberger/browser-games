// De kaart van een strijder: wat andere spelers van je zien (naam, uiterlijk, uitrusting, level, stand).
// Eén vorm voor de ranglijst en voor vrienden. Alles gaat eerst door de zeef.
import { levelNu } from "../src/spel/level.js";
import { REGELS } from "../src/data/gevechten.js";
import { PRESTATIES } from "../src/data/prestaties.js";
import { metGrootboek } from "../src/spel/grootboek.js";
import { vechtwaarden } from "../src/spel/winkel.js";
import { spelerBron } from "../src/data/modi/raid.regels.js";
import { ranglijst, sociaal } from "./gemeen.js";
import { tekst, schoneNaam } from "./filter.js";

// wie aan een nieuwe ronde begon (data/ronde.js), had het hele verhaal al uit
const UITGESPEELD = Object.fromEntries(Object.values(REGELS).map((G) => [G.id, G.verhaal.length]));
const STAD_KLAAR = REGELS.noviomagus.verhaal.length;               // de kampioen van de arena verslagen

// alleen in een veilige vorm (de save komt van de speler)
const getal = (v, max = 1e7) => (Number.isFinite(v) ? Math.max(0, Math.min(max, Math.floor(v))) : 0);
const kleur = (v) => (typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v) ? v : undefined);
function plat(o, maak, max = 16) {
  const r = {};
  if (o && typeof o === "object") for (const [k, v] of Object.entries(o).slice(0, max)) { const w = maak(v); if (/^[a-z0-9_-]{1,20}$/i.test(k) && w !== undefined && w !== "") r[k] = w; }
  return r;
}
// De kleuren van wat iemand draagt, als één verf-object (zoals verfVan in spel/inventaris.js).
// Sinds save v4 heeft elk exemplaar in data.inventaris zijn eigen verf; daarvoor stond het in data.verf.
const OUDE_VERF = { boven: ["boven", "kleur"], trim: ["boven", "trim"], onder: ["onder", "kleur"], mantel: ["mantel", "kleur"], schild: ["schild", "kleur"], schild2: ["schild", "kleur2"], patroon: ["schild", "patroon"] };
function verfVan(data) {
  if (!Array.isArray(data.inventaris)) return data.verf;
  const v = {};
  for (const [slot, uid] of Object.entries(data.aan ?? {})) {
    const x = data.inventaris.find((x) => x?.uid === uid); if (!x?.verf || typeof x.verf !== "object") continue;
    for (const [oud, [s, veld]] of Object.entries(OUDE_VERF)) if (s === slot && x.verf[veld] != null) v[oud] = x.verf[veld];
  }
  return v;
}
// boek: het grootboek van de server (worker/scheidsrechter.js); daaruit komen overwinningen en voortgang.
// klaar: Noviomagus uitgespeeld (zoals ranglijstOpen in het spel); pas dan mag je op de ranglijst.
export function kaartVan(data, boek = null) {
  const ch = data?.ch; if (!ch || typeof ch !== "object") return null;
  const naam = schoneNaam(ch.naam); if (!naam) return null;
  if (boek) data = { ...data, winst: boek.winst, verlies: boek.verlies, voortgang: boek.ronde > 0 ? UITGESPEELD : boek.voortgang };
  return {
    naam, winst: getal(data.winst), verlies: getal(data.verlies), klaar: getal(data.voortgang?.noviomagus, 99) >= STAD_KLAAR,
    info: {
      ch: { ...plat(ch, (v) => (typeof v === "number" ? getal(v, 99) : tekst(v, 20))), naam },
      // aan: per slot de uid van een exemplaar ("leer~k3x9"): op de kaart alleen de soort
      aan: plat(data.aan, (v) => tekst(String(v).split("~")[0], 30)),
      verf: plat(verfVan(data), (v) => kleur(v) ?? (typeof v === "string" && /^[a-z]{1,12}$/.test(v) ? v : undefined)),
      voortgang: plat(data.voortgang, (v) => getal(v, 99)),
      duel: { w: getal(boek?.duel?.w ?? 0), v: getal(boek?.duel?.v ?? 0) },
      titel: PRESTATIES[boek?.prestaties?.titel] ? boek.prestaties.titel : null, ronde: getal(boek?.ronde ?? 0, 99),
      lv: levelNu(boek ?? data),      // (oude rijen hebben level: het totaal van de skills van toen)
    },
  };
}

// De strijder zoals anderen tegen hem vechten als hij er zelf niet is: zijn ghost (clanoorlog). Een tegenstander
// zoals in data/, met zijn vechtwaarden al uitgerekend (tegenStrijder) en zijn speelstijl erbij.
export function vechterVan(data, boek, stijl = null) {
  const k = kaartVan(data, boek); if (!k) return null;
  const save = metGrootboek(data, boek ?? {}), { ch, lv } = k.info;
  return { ...spelerBron({ ...save, ch: { ...ch } }), titel: `level ${lv}`, lv, waarden: { ...vechtwaarden(save), ...(stijl?.n ? { stijl } : {}) } };
}

// Naar het sociale deel: de kaart voor wie je ziet, de vechter voor wie tegen je ghost vecht.
export const naarSociaal = (env, pid, kaart, { data, boek, stijl }, opLijst = null) => Promise.all([
  sociaal(env, "mensen", "zet", pid, kaart, opLijst), sociaal(env, "vechters", "zet", pid, vechterVan(data, boek, stijl)),
]);
// Alles bij na een save of een gevecht: de ranglijst en het sociale deel. wat: { data, boek, stijl, sinds }. opLijst: false = de
// speler wil niet op de ranglijst; null = zoals het was.
export async function werkBij(env, pid, wat, opLijst = null) {
  const k = kaartVan(wat.data, wat.boek);
  await Promise.all([
    env.RANGLIJST ? ranglijst(env).bij(pid, opLijst !== false && k?.klaar ? k : null, wat.sinds) : null,
    env.SOCIAAL && k ? naarSociaal(env, pid, k, wat, opLijst) : null,
  ]);
}
