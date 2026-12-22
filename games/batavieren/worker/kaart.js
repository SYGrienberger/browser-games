// De kaart van een strijder: wat andere spelers van je zien (naam, uiterlijk, uitrusting, level, stand).
// Eén vorm voor de ranglijst en voor vrienden. Alles gaat eerst door de zeef.
import { levelNu } from "../src/spel/level.js";
import { REGELS } from "../src/data/gevechten.js";
import { ranglijst, sociaal } from "./gemeen.js";

const STAD_KLAAR = REGELS.noviomagus.verhaal.length;               // de kampioen van de arena verslagen

// alleen in een veilige vorm (de save komt van de speler)
const tekst = (v, n) => (typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f<>]/g, "").trim().slice(0, n) : "");
const getal = (v, max = 1e7) => (Number.isFinite(v) ? Math.max(0, Math.min(max, Math.floor(v))) : 0);
const kleur = (v) => (typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v) ? v : undefined);
function plat(o, maak, max = 16) {
  const r = {};
  if (o && typeof o === "object") for (const [k, v] of Object.entries(o).slice(0, max)) { const w = maak(v); if (/^[a-z0-9_-]{1,20}$/i.test(k) && w !== undefined && w !== "") r[k] = w; }
  return r;
}
// Een naam op de ranglijst: letters (ook met accenten), cijfers, spatie en ' - . en geen scheldwoorden.
// Lange scheldwoorden tellen overal in de naam, korte alleen als heel woord (anders vallen Janus,
// Sextus en Pikachu er ook onder).
const SCHELD_IN = /(kanker|klootzak|mongool|hitler|fuck|nigg|tering|tyfus|neuke|porn|hoere)/;
const SCHELD_WOORD = new Set(["kut", "lul", "hoer", "pik", "anus", "sex", "seks", "shit", "bitch", "cunt", "fag", "slut", "whore", "penis", "nazi", "neuk", "slet"]);
export function schoneNaam(v) {
  const n = tekst(v, 16).normalize("NFC").replace(/[^\p{L}\p{N} '.-]/gu, "").replace(/\s+/g, " ").trim();
  if (!n || !/\p{L}/u.test(n)) return "";
  const laag = n.toLowerCase(), woorden = laag.split(/[^\p{L}]+/u).filter(Boolean);
  const vies = SCHELD_IN.test(woorden.join("")) || woorden.some((w) => SCHELD_WOORD.has(w)) || SCHELD_WOORD.has(woorden.join(""));
  return vies ? "Batavier" : n;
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
  if (boek) data = { ...data, winst: boek.winst, verlies: boek.verlies, voortgang: boek.voortgang };
  return {
    naam, winst: getal(data.winst), verlies: getal(data.verlies), klaar: getal(data.voortgang?.noviomagus, 99) >= STAD_KLAAR,
    info: {
      ch: { ...plat(ch, (v) => (typeof v === "number" ? getal(v, 99) : tekst(v, 20))), naam },
      // aan: per slot de uid van een exemplaar ("leer~k3x9"): op de kaart alleen de soort
      aan: plat(data.aan, (v) => tekst(String(v).split("~")[0], 30)),
      verf: plat(verfVan(data), (v) => kleur(v) ?? (typeof v === "string" && /^[a-z]{1,12}$/.test(v) ? v : undefined)),
      voortgang: plat(data.voortgang, (v) => getal(v, 99)),
      duel: { w: getal(boek?.duel?.w ?? 0), v: getal(boek?.duel?.v ?? 0) },
      lv: levelNu(boek ?? data),      // (oude rijen hebben level: het totaal van de skills van toen)
    },
  };
}

// De kaart naar wie hem laat zien: de ranglijst en het sociale deel (vrienden). opLijst: false = de speler wil
// niet op de ranglijst; null = zoals het was.
export async function werkBij(env, pid, data, boek, sinds, opLijst = null) {
  const k = kaartVan(data, boek);
  await Promise.all([
    env.RANGLIJST ? ranglijst(env).bij(pid, opLijst !== false && k?.klaar ? k : null, sinds) : null,
    env.SOCIAAL && k ? sociaal(env, "mensen", "zet", pid, k, opLijst) : null,
  ]);
}
