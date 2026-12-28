// Een ontmoeting onderweg in beeld (spel/onderweg.js): wie er staat, wat je kunt doen, en daarna wat het opleverde.
// Sluit je de kaart zonder te kiezen, dan loop je door; hij is voorbij zodra je weer op reis gaat.
import { el } from "../../kern/dom.js";
import { save } from "../../kern/opslag.js";
import { handel, Nee } from "../../kern/handel.js";
import { portret, lookTegen } from "../../kern/podium.js";
import { GEZICHTEN } from "../../data/onderweg/gezichten.js";
import { wegVan, waaromNiet, kost } from "../../spel/onderweg.js";
import { menukaart, menuknoppen, knop, spraak, zwijg, chip, chips } from "../../ui/onderdelen.js";
import * as S from "../../kern/geluid.js";

const drankjes = (n) => `${n} ${n === 1 ? "drankje" : "drankjes"}`;
// wat het je kost en hoe zeker het is: dat weet je vooraf. Wat het oplevert, vertelt de tekst.
function voet(O) {
  const niet = waaromNiet(save, O), prijs = kost(save, O);
  return [niet, !niet && prijs ? `${O.inzet ? "inzet" : "kost"} ${prijs} sestertii` : null, !niet && O.drank < 0 ? `kost ${drankjes(-O.drank)}` : null, O.kans != null ? `${Math.round(O.kans * 100)}% kans dat het lukt` : null].filter(Boolean).join(" · ") || null;
}
const opbrengst = (r) => [
  r.goud && chip(`${r.goud > 0 ? "+" : ""}${r.goud} sestertii`, r.goud > 0 ? "goud" : "rood"), r.hp && chip(`${r.hp > 0 ? "+" : ""}${r.hp} leven`, r.hp > 0 ? "groen" : "rood"),
  r.drank && chip(`${r.drank > 0 ? "+" : "−"}${drankjes(Math.abs(r.drank))}`, r.drank > 0 ? "groen" : "rood"), r.kist && chip(r.kist.vol ? "Je hebt al te veel kisten" : "+1 kist", r.kist.vol ? "rood" : "goud"),
  r.schuif && chip(`${r.schuif < 0 ? "Germaan" : "Romein"} +${Math.abs(r.schuif)}`, r.schuif < 0 ? "groen" : "rood")];

// verder(r): door naar waar je heen ging; r.val: hij valt je aan (dan is er een hinderlaag)
export function toonOnderweg(scherm, verder) {
  const W = wegVan(save); if (!W) return verder(null);
  let uit = null;
  const gezicht = W.wie ? el("canvas", { className: "wegportret" }) : null;
  if (gezicht) portret(gezicht, lookTegen({ naam: W.titel, streek: save.tocht?.gebied, ...GEZICHTEN[W.wie] }), 20);
  const kies = (optie) => {
    try { uit = handel("weg", { optie }); } catch (e) { if (!(e instanceof Nee)) throw e; return L.sluit(); }
    S.speel(uit.val ? "grom" : uit.gelukt ? "winst" : "ritsel", { vol: 0.5 });
    L.vul(gezicht, spraak(uit.na), chips(...opbrengst(uit).filter(Boolean)), menuknoppen(knop(uit.val ? "Vechten" : "Verder", () => L.sluit(), { hoofd: true, icoon: uit.val ? "zwaard" : "voet", toets: "enter" })));
  };
  const L = menukaart(scherm, W.titel, gezicht, spraak(W.tekst),
    menuknoppen(...Object.entries(W.opties).map(([id, O], i) => knop(O.tekst, () => kies(id), { sub: voet(O), klas: "vol", uit: !!waaromNiet(save, O), toets: String(i + 1) }))));
  L.bijSluiten(() => { zwijg(); verder(uit); });
}
