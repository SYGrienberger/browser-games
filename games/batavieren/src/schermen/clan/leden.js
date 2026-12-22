// De leden: wie er zijn, wat ze gaven, wie erbij wil, en vrienden uitnodigen. Tik op iemand voor wat je met hem kunt.
import { doeClan } from "../../kern/clan.js";
import { haalVrienden } from "../../kern/vrienden.js";
import { knop, kaartje, kaartjes, kopje, uitlegregel, statusregel, detailtekst, deelcode } from "../../ui/onderdelen.js";
import { spelerRij } from "../spelers/rij.js";

const ROL = { leider: "leider", oudste: "oudste", lid: "lid" }, getal = (n) => n.toLocaleString("nl-NL");
let open = null, zeker = null;                    // het lid dat je aantikte, en wat je nog moet bevestigen

export function leden(P, D, hulp) {
  const C = D.clan, status = statusregel(), baas = C.rol !== "lid", opnieuw = () => leden(P, D, hulp);
  const doe = (pad, data) => async () => { zeker = null; try { await hulp.opnieuw(() => doeClan(pad, data)); } catch (e) { status.meld(e.message, true); } };
  // twee keer tikken voor wat je niet zomaar terugdraait
  const bevestig = (tekst, wat, f, o = {}) => (zeker === wat ? knop("Zeker weten?", f, { hoofd: true, ...o }) : knop(tekst, () => { zeker = wat; opnieuw(); }, o));
  const acties = (s) => (C.rol === "leider" ? [
    s.rol === "lid" ? knop("Maak oudste", doe("lid", { pid: s.pid, doe: "oudste" }), { titel: `${s.naam} mag dan mensen aannemen en bouwen` }) : knop("Maak lid", doe("lid", { pid: s.pid, doe: "lid" })),
    bevestig("Maak leider", `leider:${s.pid}`, doe("lid", { pid: s.pid, doe: "leider" }), { titel: `Dan is ${s.naam} de leider en jij oudste` }),
    bevestig("Eruit", `uit:${s.pid}`, doe("lid", { pid: s.pid, doe: "uit" }), { icoon: "sluit" }),
  ] : C.rol === "oudste" && s.rol === "lid" ? [bevestig("Eruit", `uit:${s.pid}`, doe("lid", { pid: s.pid, doe: "uit" }), { icoon: "sluit" })] : []);

  P.vul(status.el,
    C.verzoeken.length ? kaartjes(...C.verzoeken.map((v) => kaartje({ naam: v.naam, tekst: `Level ${v.lv}. Wil bij jullie clan.`, voet: [
      knop("Ja", doe("verzoek", { pid: v.pid, ja: true }), { hoofd: true, titel: `${v.naam} mag erbij` }), knop("Nee", doe("verzoek", { pid: v.pid, ja: false }), { titel: `${v.naam} mag er niet bij` })] }))) : null,
    ...C.leden.flatMap((s) => {
      const kan = s.mijn ? [] : acties(s);
      return [spelerRij(s, { nu: D.nu, mijn: s.mijn, aan: open === s.pid, sub: `${ROL[s.rol]} · level ${s.lv} · gaf ${getal(s.totaal)}`, onclick: () => { open = open === s.pid ? null : s.pid; zeker = null; opnieuw(); } }),
        open === s.pid ? kaartjes(kaartje({ naam: s.naam, tekst: `Deze week ${getal(s.week)} sestertii gegeven. Lid sinds ${new Date(s.sinds).toLocaleDateString("nl-NL", { day: "numeric", month: "long" })}.`, voet: kan.length ? kan : null })) : null];
    }),
    kaartjes(kaartje({ naam: "Clancode", inhoud: [deelcode(C.code), uitlegregel("Wie deze code intypt, hoort er meteen bij.")] }), baas ? uitnodigen(C, hulp) : null));
}

// Vrienden die nog geen lid zijn. Pas ophalen als je erom vraagt.
function uitnodigen(C, { nogHier }) {
  const status = statusregel(), vak = kaartje({ naam: "Vrienden uitnodigen", tekst: "Ze krijgen een berichtje en zeggen zelf ja of nee.", voet: [knop("Kies vrienden", haal, { icoon: "vrienden" })] });
  async function haal() {
    let V; try { V = (await haalVrienden()).vrienden.filter((v) => !C.leden.some((l) => l.pid === v.pid)); } catch { V = null; }
    if (!nogHier()) return;
    vak.after(kopje("Je vrienden"), ...(V?.length ? V.map((v) => { const k = knop(v.naam, async () => { k.disabled = true; try { await doeClan("nodig", { pid: v.pid }); status.meld(`${v.naam} is uitgenodigd.`); } catch (e) { status.meld(e.message, true); } }, { icoon: "brief", titel: `Nodig ${v.naam} uit` }); return k; }) : [detailtekst(V ? "Al je vrienden zitten er al bij, of je hebt er nog geen. Voeg iemand toe bij Vrienden." : "Geen verbinding met de server.")]), status.el);
    vak.remove();
  }
  return vak;
}
