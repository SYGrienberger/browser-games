// De wereldkaart van Germania Inferior: de tien gebieden. Je reist van gebied naar gebied; dat is ver, en
// onderweg kun je in een hinderlaag lopen. Wat nog dicht is, zie je niet: alleen het volgende gebied heeft
// een naam. Binnen een gebied reis je op de kaart van dat gebied (schermen/gebied.js).
import { registreer, hier, ga } from "../kern/schermen.js";
import { save } from "../kern/opslag.js";
import { PLEKKEN, KAART, paden, route } from "../data/kaart.js";
import { GEBIED } from "../data/gebieden.js";
import { gaVerder } from "../kern/tocht.js";
import { levenNu } from "../spel/reizen.js";
import { zijpaneel, knop, terugKnop, titelbord, geld, levenshart, uitlegregel, kopje, zet } from "../ui/onderdelen.js";
import { kaartbeeld } from "./kaart/kaartbeeld.js";
import { ga_op_reis, gevaar, regelDrank } from "./kaart/reis.js";
import * as S from "../kern/geluid.js";

// bericht: waarom je de kaart opnieuw ziet (kern/tocht.js: opnieuw)
registreer("reis", (doel = null, bericht = null) => {
  const actief = hier(), t = save.tocht;
  if (t.val) return gaVerder();
  S.sfeer("bos");
  const hierben = t.gebied, open = (id) => !!GEBIED[id] && !GEBIED[id].later && GEBIED[id].open(save), klaar = (id) => open(id) && GEBIED[id].klaar(save);
  // het eerste gebied dat nog dicht is: daar weet je de naam van
  const volgende = Object.keys(PLEKKEN).sort((a, b) => PLEKKEN[a].gebied - PLEKKEN[b].gebied).find((id) => !open(id));
  const naam = (id) => (open(id) || id === volgende ? PLEKKEN[id].naam : "???");
  const K = kaartbeeld({ ...KAART, x: PLEKKEN[hierben].x, y: PLEKKEN[hierben].y });
  for (const p of paden()) K.pad(p.punten, open(p.a) && open(p.b) ? "pad" : "pad dicht");
  for (const [id, P] of Object.entries(PLEKKEN)) K.speld({ x: P.x, y: P.y, naam: naam(id), kop: open(id) ? (klaar(id) ? "✓" : P.gebied) : "🔒", stand: open(id) ? (klaar(id) ? "klaar" : "open") : "dicht", links: P.x > KAART.breed - 180, kies: () => toon(id) });
  zet(K.ui.links, terugKnop(gaVerder, "Terug naar waar je bent"), titelbord("GERMANIA INFERIOR", regelDrank()), levenshart(levenNu(save)), geld(save));
  let bezig = false, paneel = null;

  function toon(id) {
    if (bezig) return;
    const P = PLEKKEN[id], G = GEBIED[id];
    paneel?.weg();
    paneel = zijpaneel(K.scherm, { kant: "rechts", titel: naam(id) === "???" ? "ONBEKEND GEBIED" : `GEBIED ${P.gebied} · ${P.naam.toUpperCase()}`, sluit: id === hierben ? null : () => toon(hierben) });
    K.kijk(P.x, P.y);
    if (naam(id) === "???") return paneel.vul(uitlegregel("Niemand die je kent is daar ooit geweest. Of teruggekomen."));
    const anders = Object.keys(PLEKKEN).filter((k) => open(k) && k !== hierben);
    paneel.vul(id === hierben && bericht && uitlegregel(bericht), uitlegregel(P.tekst),
      !open(id) ? uitlegregel(`🔒 ${G?.slot ?? "Nog niet ontdekt."}`) : id === hierben ? [knop(`Terug: ${P.naam}`, gaVerder, { hoofd: !anders.length, icoon: "terug", klas: "vol", toets: "h" }), anders.length ? kopje("REIZEN NAAR") : null,
        anders.map((k, i) => knop(PLEKKEN[k].naam, () => reis(k), { icoon: "voet", hoofd: !klaar(k), klas: "vol", sub: gevaar({ gebied: k }), toets: !klaar(k) && !i ? "enter 1" : String(i + 1) }))]
        : [knop(`Reis naar ${P.naam}`, () => reis(id), { hoofd: true, icoon: "voet", klas: "vol", sub: gevaar({ gebied: id }), toets: "enter" })]);
  }
  function reis(id) {
    if (bezig) return; bezig = true; paneel?.weg(); paneel = null;
    ga_op_reis(K, { gebied: id }, route(hierben, id), actief, () => ga("kamp", id));
  }
  toon(doel && PLEKKEN[doel] ? doel : hierben);
});
