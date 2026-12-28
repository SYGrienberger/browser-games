// Handelingen vanuit het spel (spel/handelingen.js): meteen uitvoeren, en daarna in volgorde naar
// de server (POST /api/handeling), die precies hetzelfde doet op het grootboek. Antwoordt de
// server, dan nemen we zijn stand over (neemOver): de server wint.
//
//   handel(soort, args)  → wat het opleverde; gooit Nee als het niet mag (dan gebeurt er niks)
//   await vraag(soort, args)  een handeling met toeval (een kist): de server loot
//   await bijgewerkt()   wacht tot de server alles heeft (voor een gevecht begint)
//   neemOver(boek)       de stand van de server overnemen (ook na een gevecht, of bij het opstarten)
//   meldLos(args)        een gevecht dat de server niet uitdeelde, in dezelfde rij (kern/scheidsrechter.js)
//   bijVerplaatst(f)     f() als je daardoor ineens ergens anders bent: het scherm van nu klopt dan niet meer
//
// Zonder code of verbinding blijven de handelingen bewaard (localStorage) en gaan ze later mee.
import { handel as doeHandeling, Nee } from "../spel/handelingen.js";
import { GROOTBOEK } from "../spel/grootboek.js";
import { vulAan } from "../spel/winkel.js";
import { save, bewaar, api, wolk, DEMO } from "./opslag.js";

export { Nee };
const MELDING = "batavieren-melding";      // een uitslag die nog niet bij de server is (kern/scheidsrechter.js)
const RIJ = "batavieren-handelingen", LOS = "los gevecht";
const rij = () => { try { return JSON.parse(localStorage.getItem(RIJ)) ?? []; } catch { return []; } };
const zetRij = (r) => (r.length ? localStorage.setItem(RIJ, JSON.stringify(r)) : localStorage.removeItem(RIJ));

export function handel(soort, args = {}) {
  const r = doeHandeling(save, soort, args);
  bewaar();
  if (!DEMO) { zetRij([...rij(), { soort, args }]); stuur(); }
  return r;
}

// Een gevecht zonder nummer van de server: { gebied, n, seed, acties, opgegeven }. In de rij, dus na wat je ervoor
// deed en vóór wat je erna doet; de server speelt het na (POST /api/gevecht/na).
export function meldLos(args) {
  if (DEMO) return Promise.resolve();
  zetRij([...rij(), { soort: LOS, args }]);
  return stuur();
}

// Een handeling met toeval (LOOT: een kist openen). De server loot, dus eerst wachten op zijn antwoord.
// Zonder code (nog niets op de server) of in de demo loot het spel zelf. Geen verbinding: gooit een fout,
// en er is niets gebeurd.
export async function vraag(soort, args = {}) {
  const code = !DEMO && wolk.code();
  if (!code) { const r = doeHandeling(save, soort, args, Date.now(), Math.random); bewaar(); return r; }
  await bijgewerkt();
  if (rij().length || localStorage.getItem(MELDING)) throw new Nee("Geen verbinding met de server. Probeer het zo nog eens.");
  let u;
  try { u = await api("handeling", { methode: "POST", code, data: { soort, args } }); }
  catch (e) {
    if (e.status !== 422) throw e;
    // de server weet het anders (bv. een kist uit een gevecht zonder verbinding): zijn stand overnemen
    await api("spel", { code }).then(({ boek }) => neemOver(boek)).catch(() => {});
    throw new Nee(e.message);
  }
  neemOver(u.boek);
  return u.r;
}

// Een uitslag gaat voor: anders reist de server al verder terwijl hij je gevecht nog niet kent. (scheidsrechter.js meldt zich hier.)
let meld = null;
export const eerstMelden = (f) => { meld = f; };
let bezig = null;
// alles wat nog in de rij staat, een voor een naar de server
function stuur() {
  if (bezig) return bezig;
  bezig = (async () => {
    let boek = null, mis = false;
    if (localStorage.getItem(MELDING)) { await meld?.(); if (localStorage.getItem(MELDING)) return; }
    for (;;) {
      const r = rij(), h = r[0], code = wolk.code();
      // afgekeurd: het spel deed het al wel, dus haal op hoe het echt zit (anders blijven ze uit de pas)
      if (!h && mis) { mis = false; boek = await api("spel", { code }).then((s) => s.boek, () => null); continue; }
      if (!h || !code) break;
      try { ({ boek } = await (h.soort === LOS ? api("gevecht/na", { methode: "POST", code, data: h.args }) : api("handeling", { methode: "POST", code, data: h }))); }
      catch (e) {
        // de server keurt hem af (422/404): weg ermee, zijn stand klopt (die halen we zo op). Anders (geen verbinding): later.
        if ([400, 404, 409, 422].includes(e.status)) { zetRij(rij().slice(1)); boek = null; mis = true; continue; }
        break;
      }
      zetRij(rij().slice(1)); mis = false;
    }
    if (boek && !rij().length) neemOver(boek);
  })().finally(() => { bezig = null; });
  return bezig;
}
export const bijgewerkt = () => (rij().length ? stuur() : Promise.resolve());
export const openHandelingen = () => rij().length;

const verplaatst = [], waar = () => { const t = save.tocht; return JSON.stringify([t?.gebied, t?.plek, t?.val ?? null]); };
export const bijVerplaatst = (f) => verplaatst.push(f);
// De stand van de server overnemen (alleen de velden van het grootboek; alleen als er niets meer
// onderweg is, anders is het een oude stand).
export function neemOver(boek) {
  if (!boek || !save || rij().length || localStorage.getItem(MELDING)) return false;
  const was = waar(); let anders = false;
  for (const k of GROOTBOEK) {
    if (boek[k] === undefined || JSON.stringify(boek[k]) === JSON.stringify(save[k])) continue;
    save[k] = structuredClone(boek[k]); anders = true;
  }
  if (anders) { vulAan(save); bewaar(); if (waar() !== was) for (const f of verplaatst) f(); }
  return anders;
}
