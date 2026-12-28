// De server als scheidsrechter, vanuit het spel (de server zelf: worker/scheidsrechter.js).
//
//   start(gebied, n)  -> { id, opzet, bron } van de server, of null: dan speel je zonder (offline,
//                        demo, of de server vindt dat je dit gevecht nog niet mag).
//   klaar(id, log, { opgegeven, los })   meldt de uitslag; de server speelt het gevecht na. Speelde je zonder
//                        id, dan gaat los ({ gebied, n, seed }) mee in de rij van kern/handel.js: ook dat gevecht telt.
//
// Een melding die niet aankomt (verbinding weg), blijft bewaard en gaat mee bij het volgende
// gevecht. Anders telt de server het open gevecht als opgegeven.
import { api, wolk, save, bewaar, DEMO } from "./opslag.js";
import { instelling } from "./instellingen.js";
import { bijgewerkt, neemOver, eerstMelden, meldLos } from "./handel.js";
import { geefOp } from "../data/gevechten.js";

const OPEN = "batavieren-melding";
const WACHT_MOET = 15_000;
const WACHT = 2500;          // zo lang wachten we op de server voordat we zonder beginnen

const onderweg = new Map();   // dezelfde melding gaat maar één keer tegelijk
const stuur = (m) => {
  if (!onderweg.has(m.id)) onderweg.set(m.id, verstuur(m).finally(() => onderweg.delete(m.id)));
  return onderweg.get(m.id);
};
// alleen deze melding weg: er kan alweer een nieuwere klaarstaan
const klaarMet = (m) => { try { if (JSON.parse(localStorage.getItem(OPEN))?.id === m.id) localStorage.removeItem(OPEN); } catch { localStorage.removeItem(OPEN); } };
async function verstuur(m) {
  const code = wolk.code(); if (!code) return;
  try {
    const r = await api("gevecht/klaar", { methode: "POST", code, data: { ...m, lijst: instelling("ranglijst") }, keepalive: true });
    klaarMet(m);
    return r;
  } catch (e) {
    // 409/422: de server kent dit gevecht niet (meer) of keurt het af; opnieuw sturen helpt niet
    if (/loopt niet|klopt niet|niet afgelopen|Geen acties/.test(e.message)) klaarMet(m);
    throw e;
  }
}

// Het gevecht waar je nu in zit (alleen op je tocht). Sluit je het spel halverwege, dan telt dat als opgeven,
// net als op de server: anders kon je een verloren gevecht ontlopen door de pagina te verversen.
const BEZIG = "batavieren-gevecht";
export const onthoudGevecht = (g) => { if (!DEMO) localStorage.setItem(BEZIG, JSON.stringify(g)); };
export const vergeetGevecht = () => localStorage.removeItem(BEZIG);
// Bij het opstarten: liep er nog een gevecht? Geeft wat doodgaan kostte, of null.
export function weggelopen() {
  let g = null; try { g = JSON.parse(localStorage.getItem(BEZIG)); } catch { /* onleesbaar: weg */ }
  vergeetGevecht();
  if (!g || !save?.tocht) return null;
  const dood = geefOp(save, g.gebied, g.n); bewaar();
  scheidsrechter.klaar(g.id, [], { opgegeven: true, los: { gebied: g.gebied, n: g.n, seed: 0 } }).then((r) => neemOver(r?.boek));
  return dood;
}

let laatste = null;         // de uitslag die nu naar de server gaat
export const scheidsrechter = {
  // Wacht tot de laatste uitslag er is (of niet aankwam): een scherm dat ernaar vraagt, ziet hem dan.
  gemeld: () => laatste,
  // moet: zonder server is er geen gevecht (een clanoorlog). Dan wachten we langer, en een fout komt bij jou terug.
  async start(gebied, n, { moet = false } = {}) {
    if (DEMO || !save) { if (moet) throw new Error("Geen verbinding met de server."); return null; }
    const ctrl = new AbortController(), klok = setTimeout(() => ctrl.abort(), moet ? WACHT_MOET : WACHT);
    const hoogstens = (p) => Promise.race([p, new Promise((r) => setTimeout(r, WACHT))]);
    try {
      // een nieuwe speler heeft nog geen code: zonder kent de server zijn eerste gevecht niet
      if (!wolk.code()) await hoogstens(wolk.maakCode());
      const code = wolk.code(); if (!code) throw new Error("Geen verbinding met de server.");
      // eerst wat er nog onderweg is: gekochte spullen, en de uitslag van een vorig gevecht
      await hoogstens(bijgewerkt());
      await this.inhalen();
      const r = n?.modus === "oorlog" ? await api("clan/oorlog/gevecht", { methode: "POST", code, data: { gebied, tegen: n.tegen, data: save }, signaal: ctrl.signal })
        : await api("gevecht", { methode: "POST", code, data: { gebied, n, data: save }, signaal: ctrl.signal });
      save.clan = r.clan;       // wat je clan je in dit gevecht geeft (spel/clan.js): de server weet het
      return r;
    } catch (e) { if (moet) throw e; return null; }
    finally { clearTimeout(klok); }
  },
  // Een uitslag die nog niet aankwam, alsnog melden (en de stand van de server overnemen).
  async inhalen() {
    const open = localStorage.getItem(OPEN);
    if (open) neemOver((await stuur(JSON.parse(open)).catch(() => null))?.boek);
  },
  // stuurt de melding op de achtergrond; geeft { uitkomst, weg, boek } van de server (of null).
  // Neem boek pas over (neemOver) als het spel de uitslag zelf ook verwerkt heeft.
  klaar(id, log, { opgegeven = false, los = null } = {}) {
    if (!id) return (laatste = los ? meldLos({ ...los, acties: log, opgegeven }).then(() => null, () => null) : Promise.resolve(null));
    const m = { id, acties: log, opgegeven };
    localStorage.setItem(OPEN, JSON.stringify(m));
    return (laatste = stuur(m).catch(() => null));
  },
};
eerstMelden(() => scheidsrechter.inhalen());
