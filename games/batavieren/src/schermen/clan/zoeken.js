// Nog geen clan: uitnodigingen, een clancode intypen, of een clan zoeken en vragen of je erbij mag.
import { el, vulMet } from "../../kern/dom.js";
import { doeClan, komErbij, zoekClans, kleurenVan } from "../../kern/clan.js";
import { knop, kaartje, kaartjes, invoer, kopje, lijstrij, statusregel, uitlegregel, detailtekst, wapenschild } from "../../ui/onderdelen.js";

export function zoeken(P, D, { opnieuw, naar, nogHier }) {
  const status = statusregel(), gevraagd = new Set(D.gevraagd.map((c) => c.id)), lijst = el("div"), code = invoer("CODE", "codeinvoer", { maxLength: 6 }), naam = invoer("Naam van een clan", "berichtinvoer", { maxLength: 16 });
  const probeer = async (f) => { try { await f(); } catch (e) { status.meld(e.message, true); } };
  const erbij = (doel) => probeer(async () => { const r = await opnieuw(() => komErbij(doel)); if (!r.lid) status.meld(`Gevraagd! Nu moet ${r.naam} nog ja zeggen.`); });
  const metCode = () => { const c = code.value.trim().toUpperCase(); return /^[A-Z0-9]{6}$/.test(c) ? erbij({ code: c }) : status.meld("Een clancode heeft 6 letters en cijfers.", true); };
  code.onkeydown = (e) => { if (e.key === "Enter") metCode(); };
  naam.onkeydown = (e) => { if (e.key === "Enter") zoek(); };

  async function zoek() {
    try {
      const L = await zoekClans(naam.value.trim()); if (!nogHier()) return;
      vulMet(lijst, L.length ? L.map((c) => lijstrij({ voor: wapenschild(kleurenVan(c.wapen), { maat: "klein" }), tekst: c.naam, sub: `hal ${c.hal} · ${c.leden} van ${c.max} leden · ${c.open ? "iedereen mag erbij" : "eerst vragen"}`,
        na: gevraagd.has(c.id) ? "gevraagd" : knop(c.open ? "Erbij" : "Vraag", () => erbij({ id: c.id }), { titel: c.open ? `Word lid van ${c.naam}` : `Vraag of je bij ${c.naam} mag`, uit: c.leden >= c.max }) }))
        : detailtekst(naam.value.trim() ? "Geen clan met die naam gevonden." : "Er zijn nog geen clans met plek. Begin er zelf een!"));
    } catch { if (nogHier()) vulMet(lijst, detailtekst("Geen verbinding met de server.")); }
  }
  P.vul(status.el,
    D.uitgenodigd.length ? kaartjes(...D.uitgenodigd.map((u) => kaartje({ naam: u.naam, inhoud: [wapenschild(kleurenVan(u.wapen)), uitlegregel(`${u.door} nodigt je uit. ${u.leden} van ${u.max} leden, grote hal niveau ${u.hal}.`)], voet: [
      knop("Doe mee", () => probeer(() => opnieuw(() => doeClan("uitnodiging", { id: u.id, ja: true }))), { hoofd: true, titel: `Word lid van ${u.naam}` }), knop("Nee", () => probeer(() => opnieuw(() => doeClan("uitnodiging", { id: u.id, ja: false }))), { titel: `Niet bij ${u.naam}` })] }))) : null,
    kaartjes(kaartje({ naam: "Wat is een clan?", tekst: "Met je clan bouw je een dorp. Iedereen geeft sestertii, en iedereen heeft er wat aan: meer geld en ervaring uit gevechten, en elke week een kist.", voet: [knop("Begin zelf een clan", () => naar("oprichten"), { icoon: "vaandel", toets: "n" })] }),
      kaartje({ naam: "Heb je een clancode?", voet: [code, knop("Erbij", metCode, { hoofd: true })] }),
      kaartje({ naam: "Zoek een clan", voet: [naam, knop("Zoek", zoek)] })),
    kopje("Clans met plek"), lijst);
  zoek();
}
