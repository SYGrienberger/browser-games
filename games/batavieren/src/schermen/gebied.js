// De kaart van een gebied, van dichtbij: je kamp, de plekken die je al kent, en waar het verhaal verder gaat.
// Wie daar wacht, weet je pas als je er bent (schermen/ontmoeting.js). De plekken: data/plaatsen.js.
import { registreer, hier, ga } from "../kern/schermen.js";
import { save } from "../kern/opslag.js";
import { GEBIED } from "../data/gebieden.js";
import { PLEKKEN } from "../data/kaart.js";
import { KAARTEN, padenIn, routeIn, plaatsVan, plaatsStand, plaatsenOpen } from "../data/plaatsen.js";
import { MISSIES } from "../data/missies.js";
import { RAIDS } from "../data/raids.js";
import { raidZeges } from "../data/modi/raid.regels.js";
import { missieGedaan } from "../data/modi/missie.regels.js";
import { weekbaas } from "../spel/prikbord.js";
import { levenNu } from "../spel/reizen.js";
import { toonLes, metToets } from "../kern/les.js";
import { gaVerder } from "../kern/tocht.js";
import { zijpaneel, knop, titelbord, geld, uitlegregel, kopje, zet } from "../ui/onderdelen.js";
import { toonStrijder } from "../ui/strijder.js";
import { kaartbeeld } from "./kaart/kaartbeeld.js";
import { toonOnderweg } from "./kaart/onderweg.js";
import { knapzakKnop } from "./kaart/knapzak.js";
import { ga_op_reis, gevaar, regelLeven } from "./kaart/reis.js";
import * as S from "../kern/geluid.js";

const KOP = { vrij: "⚔", overleven: "∞" };
// bericht: waarom je de kaart opnieuw ziet (kern/tocht.js: opnieuw)
registreer("gebied", (bericht = null) => {
  const actief = hier(), t = save.tocht;
  if (t.val) return gaVerder();
  const G = GEBIED[t.gebied], L = KAARTEN[G.id], nu = plaatsVan(G.id, t.plek) ?? L.plaatsen.kamp;
  S.sfeer(G.sfeer);
  const K = kaartbeeld({ ...L, x: nu.x, y: nu.y });
  const bekend = plaatsenOpen(save, G.id), stand = (id) => plaatsStand(save, G.id, id), P = (id) => L.plaatsen[id];
  const gedaan = (id) => stand(id) === "gehad" || (P(id).vecht?.modus === "missie" && missieGedaan(save, P(id).vecht.id));
  // een missie of raid heeft een eigen icoon
  const soort = (id) => P(id).vecht?.modus, beeld = (id) => (soort(id) === "missie" ? MISSIES : soort(id) === "raid" ? RAIDS : null)?.[P(id).vecht.id].icoon ?? null;
  // wat je van een plek weet: wie er zat, of wat je er kunt doen
  const wat = (id) => {
    const v = P(id).vecht;
    if (id === "kamp") return "Slapen, eten, kopen en oefenen";
    if (stand(id) === "nu") return "Hier gaat het verhaal verder";
    if (stand(id) === "gehad") return `Verslagen: ${G.tegen(save, v).naam}`;
    return v === "vrij" ? "Vrij spel" : v.modus === "overleven" ? `Overleven · record: golf ${save.overleven?.beste ?? 0}` : soort(id) === "raid" ? `${weekbaas(Date.now()) === v.id ? "Baas van de week" : "Raid met vrienden"}: ${RAIDS[v.id].naam}` : `${gedaan(id) ? "Missie volbracht" : "Missie"}: ${MISSIES[v.id].naam}`;
  };
  const weet = new Set([...bekend, "uit", ...Object.keys(L.kruis)]);
  for (const p of padenIn(G.id)) if (weet.has(p.a) || weet.has(p.b)) K.pad(p.punten, weet.has(p.a) && weet.has(p.b) ? "pad" : "pad dicht");
  for (const id of bekend) K.speld({ x: P(id).x, y: P(id).y, naam: P(id).naam, kop: id === "kamp" ? "⛺" : gedaan(id) ? "✓" : stand(id) === "nu" ? "?" : KOP[soort(id) ?? P(id).vecht], icoon: beeld(id), af: gedaan(id) || (soort(id) === "raid" && raidZeges(save, P(id).vecht.id) > 0), stand: soort(id) === "raid" ? "raid" : id === "kamp" ? "thuis" : gedaan(id) ? "klaar" : stand(id) === "nu" ? "open" : "doen", links: P(id).label === "l", kies: () => toon(id) });
  K.speld({ ...L.uit, naam: "Naar de wereldkaart", kop: "↗", stand: "uit", links: L.uit.x > L.breed / 2, kies: () => ga("reis") });

  const tekenBalk = () => { zet(K.ui.links, titelbord(PLEKKEN[G.id].naam.toUpperCase(), regelLeven()), geld(save));
  zet(K.ui.onder,
    knapzakKnop(K.scherm, tekenBalk),
    knop("Strijder", () => toonStrijder(K.scherm, save), { icoon: "gezicht", stapel: true, titel: "Jouw strijder: alle getallen en je uitrusting", toets: "j" }),
    knop("Uitrusting", () => ga("uitrusting", G.id), { icoon: "helm", stapel: true, titel: "Uitrusting: al je spullen", toets: "i" }),
    knop("Wereld", () => ga("reis"), { icoon: "kaart", stapel: true, titel: "De wereldkaart: naar een ander gebied", toets: "k" }),
    knop("Logboek", () => ga("logboek", "gebied"), { icoon: "boek", stapel: true, titel: "Logboek: wie je tegenkwam en wat er gezegd is", toets: "d" })); };
  tekenBalk();
  let bezig = false, paneel = null;
  const nieuwPaneel = (titel, sluit) => { paneel?.weg(); paneel = zijpaneel(K.scherm, { kant: "rechts", titel: titel.toUpperCase(), sluit }); };

  // waar je bent, en waar je heen kunt: eerst het verhaal, dan het kamp, dan de rest
  function overzicht() {
    if (bezig) return;
    nieuwPaneel(nu.naam, null); K.kijk(nu.x, nu.y);
    const rang = (id) => (stand(id) === "nu" ? 0 : id === "kamp" ? 1 : gedaan(id) ? 4 : soort(id) === "missie" ? 2 : 3), verder = G.klaar(save) ? Object.keys(PLEKKEN).find((id) => PLEKKEN[id].gebied === PLEKKEN[G.id].gebied + 1 && GEBIED[id]?.open(save)) : null;
    let nr = 0;
    const kampin = () => knop("Het kamp in", () => ga("kamp", G.id), { icoon: "kook", klas: "vol", toets: "h" });
    const naar = (id) => knop(P(id).naam, () => reis(id), { hoofd: stand(id) === "nu", icoon: id === "kamp" ? "kook" : beeld(id) ?? "voet", klas: "vol", sub: `${wat(id)} · ${gevaar({ naar: id }).toLowerCase()}`, toets: stand(id) === "nu" ? "enter" : id === "kamp" ? "h" : String(++nr) });
    const hier_ = t.plek !== "kamp" && knop(stand(t.plek) === "nu" ? "Kijk wie hier is" : soort(t.plek) === "raid" ? "Verzamel je vrienden" : "Hier vechten", () => ga("ontmoeting", G.id, nu.vecht), { hoofd: stand(t.plek) === "nu", icoon: beeld(t.plek) ?? "zwaard", klas: "vol", sub: wat(t.plek), toets: stand(t.plek) === "nu" ? "enter v" : "v" });
    const elders = bekend.filter((id) => id !== t.plek).sort((a, b) => rang(a) - rang(b)), eerst = elders.filter((id) => stand(id) === "nu"), rest = elders.filter((id) => stand(id) !== "nu");
    paneel.vul(bericht && uitlegregel(bericht), uitlegregel(nu.tekst), hier_ || null, hier_ ? kopje("WAAR GA JE HEEN?") : null,
      verder ? knop("Naar het volgende gebied", () => ga("reis", verder), { hoofd: true, icoon: "kaart", klas: "vol", sub: PLEKKEN[verder].naam, toets: "enter" }) : null,
      eerst.map(naar), t.plek === "kamp" ? kampin() : null, rest.map(naar));
    const { hp, max } = levenNu(save), opzij = { kant: "links" };
    toonLes([eerst.length ? ["reizen", () => K.scherm.querySelector(".zijpaneel .knop.hoofd"), opzij] : null, t.plek !== "kamp" && hp < max * 0.6 ? ["gewond", metToets(K.scherm, "h"), opzij] : null]);
  }
  function toon(id) {
    if (bezig) return; if (id === t.plek) return overzicht();
    nieuwPaneel(P(id).naam, overzicht); K.kijk(P(id).x, P(id).y);
    paneel.vul(uitlegregel(P(id).tekst), uitlegregel(`${wat(id)}.`), knop("Ga hierheen", () => reis(id), { hoofd: true, icoon: "voet", klas: "vol", sub: gevaar({ naar: id }), toets: "enter" }));
  }
  function reis(id) {
    if (bezig) return; bezig = true; paneel?.weg(); paneel = null;
    ga_op_reis(K, { naar: id }, routeIn(G.id, t.plek, id), actief, () => (id === "kamp" ? ga("kamp", G.id) : ga("ontmoeting", G.id, P(id).vecht)));
  }
  overzicht();
  if (t.weg) toonOnderweg(K.scherm, (u) => { if (u && actief()) gaVerder(); });     // je sloot het spel terwijl er nog iemand op antwoord wachtte
});
