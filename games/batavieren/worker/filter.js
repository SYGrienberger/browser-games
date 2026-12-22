// De zeef voor alles wat spelers zelf typen en anderen te zien krijgen: namen en berichten.
export const tekst = (v, n) => (typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f<>]/g, "").trim().slice(0, n) : "");

// Een naam op de ranglijst: letters (ook met accenten), cijfers, spatie en ' - . en geen scheldwoorden.
// Lange scheldwoorden tellen overal in de naam, korte alleen als heel woord (anders vallen Janus,
// Sextus en Pikachu er ook onder).
const SCHELD_IN = /(kanker|klootzak|mongool|hitler|fuck|nigg|tering|tyfus|neuke|porn|hoere)/;
const SCHELD_WOORD = new Set(["kut", "lul", "hoer", "pik", "anus", "sex", "seks", "shit", "bitch", "cunt", "fag", "slut", "whore", "penis", "nazi", "neuk", "slet"]);
export function schoneNaam(v) {
  const n = tekst(v, 16).normalize("NFC").replace(/[^\p{L}\p{N} '.-]/gu, "").replace(/\s+/g, " ").trim();
  if (!n || !/\p{L}/u.test(n)) return "";
  const woorden = n.toLowerCase().split(/[^\p{L}]+/u).filter(Boolean), aaneen = woorden.join("");
  const vies = SCHELD_IN.test(aaneen) || woorden.some((w) => SCHELD_WOORD.has(w)) || SCHELD_WOORD.has(aaneen);
  return vies ? "Batavier" : n;
}

// Een bericht: scheldwoorden worden ***, en links, mailadressen en telefoonnummers gaan eruit (er spelen misschien
// kinderen mee). In een zin tellen de lange woorden alleen aan het begin: "verbetering" en "schittering" mogen.
export const MAX_BERICHT = 300;
const WEG = "[weggehaald]";
const LINK = /(?:https?:\/\/|www\.)\S+|\b[\p{L}\d-]+(?:\.[\p{L}\d-]+)*\.(?:com|nl|net|org|be|de|io|gg|me|app|info|eu|tv|co|xyz)\b(?:\/\S*)?/giu;
const MAIL = /\S+@\S+\.\S+/g, TELEFOON = /\+?\d(?:[\s().-]?\d){8,}/g;
const vies = (w) => SCHELD_WOORD.has(w) || new RegExp(`^${SCHELD_IN.source}`).test(w) || /fuck|klootzak/.test(w);
export function schoonBericht(v) {
  if (typeof v !== "string") return "";
  const t = v.normalize("NFC").replace(/[\u0000-\u001f\u007f\u200b\u200e\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g, " ").replace(/\s+/g, " ").trim();
  return [...t].slice(0, MAX_BERICHT).join("").replace(MAIL, WEG).replace(LINK, WEG).replace(TELEFOON, WEG).replace(/\p{L}+/gu, (w) => (vies(w.toLowerCase()) ? "***" : w));
}
