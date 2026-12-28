// De voortgang van de speler: lokaal in localStorage en (op de achtergrond) op de server van
// batavieren.grienberger.net, zodat je met een exportcode op een ander apparaat verder kunt.
//
// Opbouw van een save (versie 5):
//   ch                  het karakter (naam, huid, lengte, …)
//   goud, winst, verlies
//   ervaring, punten, soul       je level, je punten en je Soulpoints: spel/level.js
//   inventaris, aan              zie spel/inventaris.js en spel/winkel.js (tot v4: bezit, slijt, verf)
//   verhaal             "bos" (proloog bezig) of "klaar"
//   voortgang           per gebied: hoeveel verhaalgevechten gewonnen, bv. { woud: 2, noviomagus: 1 }
//   vrij                per gebied het vrije spel: { w: overwinningen, p: gespeeld } (data/vrijspel.js)
//   plek                het gebied waar je bent (kaart en kamp)
//   vlaggen             wat er eenmalig gebeurd is: { "missie:draak": tijdstip, … } (spel/vlaggen.js)
//   keuzes              keuzes in het verhaal: { ansgar: "laten", … } (data/keuzes.js); de meter volgt eruit
//   overleven           de spelmodus overleven: { beste: golf, run: { golf, hp, krachten, keuze, … } | null, samen: golf } (data/modi/overleven.js)
//   moves, band         je moves met hun levels (spel/moves.js); je makkers (spel/band.js)
//   vete, prestaties    wie je zoekt (spel/vete.js); wat je haalde en je titel (spel/prestaties.js)
//   ronde               hoe vaak je het verhaal opnieuw begon (data/ronde.js)
//   t                   tijdstip van de laatste wijziging (voor het samenvoegen met de server)
import { REGELS } from "../data/gevechten.js";
import { vulAan } from "../spel/winkel.js";
import { instelling } from "./instellingen.js";

const KEY = "arena.v1";
const CODE_KEY = "arena.code";
export const VERSIE = 5;
export const DEMO = new URLSearchParams(location.search).has("demo");   // ?demo: niets opslaan

// Oude saves bijwerken naar de huidige opbouw. Voeg hier een stap toe als de opbouw verandert.
export function migreer(s) {
  if (!s?.ch) return null;
  if ((s.v ?? 1) < 2) {
    s.verhaal ??= "klaar";
    s.voortgang = { woud: s.woud ?? (s.verhaal === "klaar" ? 4 : 1), noviomagus: s.tegen ?? 0 };
    delete s.woud; delete s.tegen;
    s.v = 2;
  }
  if (s.v < 3) {
    // Noviomagus was een eindeloze rij revanches; nu een verhaal van vier. Wie Marcus al versloeg,
    // staat nu voor de kampioen. Het losse kamp is weg: elk gebied heeft er een.
    s.voortgang.noviomagus = Math.min(s.voortgang.noviomagus ?? 0, 3);
    if (s.plek === "kamp") s.plek = s.voortgang.woud >= 4 ? "noviomagus" : "woud";
    s.v = 3;
  }
  // v4: je spullen zijn losse exemplaren (spel/inventaris.js); vulAan zet bezit, slijt en verf om.
  if (s.v < 4) s.v = 4;
  // v5: vlaggen (eenmalige missies) en de spelmodus overleven
  if (s.v < 5) s.v = 5;
  s.vlaggen ??= {};
  s.overleven ??= { beste: 0, run: null };
  s.voortgang ??= {};
  for (const G of Object.values(REGELS)) s.voortgang[G.id] ??= G.begin ?? 0;
  s.vrij ??= {};
  return vulAan(s);
}

export let save = (() => { try { return migreer(JSON.parse(localStorage.getItem(KEY))); } catch { return null; } })();

const luisteraars = { bewaard: [], vervangen: [] };
// geeft een functie terug om weer te stoppen met luisteren
export const bijBewaren = (f) => { luisteraars.bewaard.push(f); return () => { const i = luisteraars.bewaard.indexOf(f); if (i >= 0) luisteraars.bewaard.splice(i, 1); }; };
// als de save van buitenaf verandert (server nieuwer, of een code van een ander apparaat)
export const bijVervangen = (f) => luisteraars.vervangen.push(f);

export function zetSave(s) { save = s; }
export function nieuweSave(ch) { save = migreer({ v: VERSIE, ch, verhaal: "bos" }); return save; }

export function bewaar() {
  if (!save) return;
  for (const f of luisteraars.bewaard) f(save);
  if (DEMO) return;
  save.t = Date.now();
  localStorage.setItem(KEY, JSON.stringify(save));
  wolk.later();
}

// ------------------------------------------------------------------ de server (exportcode)

const CODE_RE = /^([0-9a-f]{10})\.([0-9a-f]{32})$/;
export const leesCode = (tekst) => { const c = String(tekst ?? "").trim().toLowerCase().replace(/[\s"'“”]/g, ""); return CODE_RE.test(c) ? c : null; };

export async function api(pad, { methode = "GET", code, data, signaal, keepalive } = {}) {
  const r = await fetch(`/api/${pad}`, {
    method: methode,
    headers: { ...(code ? { "X-Code": code } : {}), ...(data ? { "Content-Type": "application/json" } : {}) },
    body: data ? JSON.stringify(data) : undefined, signal: signaal, keepalive,
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j.fout ?? `Fout ${r.status}`), { status: r.status });
  return j;
}

export const wolk = {
  code: () => localStorage.getItem(CODE_KEY),
  status: "",            // "", "bezig", "ok", "offline"
  timer: null,

  // Een code aanmaken (eenmalig) en meteen de voortgang uploaden. Wie er tegelijk om vraagt, krijgt dezelfde.
  bezig: null,
  maakCode() { return (wolk.bezig ??= wolk.nieuweCode().finally(() => { wolk.bezig = null; })); },
  async nieuweCode() {
    if (wolk.code()) return wolk.code();
    const { code } = await api("nieuw", { methode: "POST" });
    localStorage.setItem(CODE_KEY, code);
    await wolk.upload();
    return code;
  },

  later() {
    clearTimeout(wolk.timer);
    wolk.timer = setTimeout(() => wolk.upload().catch(() => {}), 1500);
  },

  async upload() {
    if (DEMO || !save) return;
    if (!wolk.code()) return wolk.maakCode();
    wolk.status = "bezig";
    try { await api("spel", { methode: "PUT", code: wolk.code(), data: { data: save, lijst: instelling("ranglijst") } }); wolk.status = "ok"; }
    catch (e) { wolk.status = "offline"; throw e; }
  },

  // Bij het opstarten: is de versie op de server nieuwer (ander apparaat), neem die dan over.
  async ophalen() {
    if (DEMO) return;
    if (!wolk.code()) { if (save) wolk.later(); return; }   // bestaande spelers krijgen ongemerkt een code
    try {
      const { data, boek } = await api("spel", { code: wolk.code() });
      const s = migreer(data);
      if (s && (s.t ?? 0) > (save?.t ?? 0)) vervang(s);
      else if (save && (save.t ?? 0) > (s?.t ?? 0)) wolk.later();
      wolk.status = "ok";
      return boek;          // het grootboek: main.js neemt het over (kern/handel.js)
    } catch { wolk.status = "offline"; }
  },

  // Een code van een ander apparaat: haal die voortgang op en ga daarmee verder.
  async importeer(tekst) {
    const code = leesCode(tekst);
    if (!code) throw new Error("Dat is geen geldige code.");
    const { data, boek } = await api("spel", { code });
    const s = migreer(data);
    if (!s) throw new Error("Bij deze code hoort nog geen strijder.");
    localStorage.setItem(CODE_KEY, code);
    if (boek) for (const [k, v] of Object.entries(boek)) if (v !== undefined && k in s) s[k] = v;   // wat de server weet, wint
    vervang(vulAan(s));
    return s;
  },
};

// ------------------------------------------------------------------ de ranglijst (worker/ranglijst.js)

// Je publieke id op de ranglijst: een hash van het eerste deel van je code (zoals de server hem maakt).
export async function mijnPid() {
  const id = wolk.code()?.split(".")[0]; if (!id || !crypto.subtle) return null;
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`batavier:${id}`));
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 12);
}
// soort: "sterk" (meeste overwinningen) of "actief" (laatst gespeeld) → { spelers, ik, totaal, actief, nu }
export async function haalRanglijst(soort = "level") {
  const ik = await mijnPid();
  return api(`ranglijst?soort=${soort}${ik ? `&ik=${ik}` : ""}`);
}

function vervang(s) {
  save = s;
  localStorage.setItem(KEY, JSON.stringify(save));
  for (const f of luisteraars.vervangen) f(save);
}

// Helemaal opnieuw beginnen op dit apparaat (de code en de serverkopie blijven bestaan).
export function wis() {
  localStorage.removeItem(KEY);
  localStorage.removeItem(CODE_KEY);
  save = null;
}
