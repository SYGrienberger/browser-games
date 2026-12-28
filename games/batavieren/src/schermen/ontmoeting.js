// Oog in oog: je bent aangekomen en ziet wie er staat. Eerst het verhaal, dan hoe het ervoor staat, en
// dan kies je: vechten of weglopen. Bij een hinderlaag kun je niet zomaar weg: vluchten is een gok.
// n: de sleutel van het gevecht (data/gevechten.js).
import { app, vulMet, wait } from "../kern/dom.js";
import { registreer, hier, ga } from "../kern/schermen.js";
import { save } from "../kern/opslag.js";
import { handel, Nee } from "../kern/handel.js";
import { isStaand } from "../kern/app.js";
import { podium, figuur, lookSpeler, lookTegen, loop_ } from "../kern/podium.js";
import { GEBIED } from "../data/gebieden.js";
import { modusVan } from "../data/modi/index.js";
import { terreinBij, TERREINEN } from "../data/terrein.js";
import { buffTekst } from "../data/calvus.js";
import { voorRondePloeg } from "../data/ronde.js";
import { beloningVan } from "../data/beloningen.js";
import { maakToneelruimte } from "./gevecht/toneelruimte.js";
import { gaVerder, alVerteld, verteld, HINDER } from "../kern/tocht.js";
import { toonLes, metToets } from "../kern/les.js";
import { vluchtKans, levenNu, heeftBed } from "../spel/reizen.js";
import { blijvend } from "../spel/tocht.js";
import { winkans, inWoorden } from "../spel/inschatting.js";
import { zijpaneel, menukaart, menuknoppen, knop, titelbord, levenshart, uitlegregel, oordeel, chip, chips, kaartje, kaartjes, lijstrij, stattabellen, verteller, overslaanKnop, zet, terugKnop } from "../ui/onderdelen.js";
import { vergelijk, verschillen } from "../ui/vergelijk.js";
import { toestand, regelDrank } from "./kaart/reis.js";
import { knapzakKnop, openKnapzak } from "./kaart/knapzak.js";
import { inKnapzak } from "../spel/proviand.js";
import { kiesKracht, krachtKeuze, krachtChips } from "./kaart/krachten.js";
import { vulOproep, verzamel } from "./raid/oproep.js";
import { icoon } from "../ui/pixel.js";
import * as S from "../kern/geluid.js";

registreer("ontmoeting", async (gebiedId, n) => {
  const actief = hier(), val = n?.modus === "hinderlaag";
  if (save.tocht.val && !val) return ga("ontmoeting", save.tocht.gebied, HINDER);
  const G = modusVan(GEBIED[gebiedId], n), ploeg = voorRondePloeg(save, gebiedId, n, G.ploeg?.(save, n) ?? { vijanden: [G.tegen(save, n)] }), T = ploeg.vijanden[0], naam = n?.modus === "raid" ? G.R.naam : ploeg.vijanden.length > 2 ? `${T.naam} en ${ploeg.vijanden.length - 1} man` : ploeg.vijanden.map((v) => v.naam).join(" en ");
  const { wrap, stage, zicht, scherm, ui } = podium(G.bg(n, save));
  S.sfeer(G.sfeer);
  // in 3D (gevecht/toneelruimte.js): jij links, zij rechts; met meer mensen staat een ploeg in een halve kring
  const groot = (T.grootte ?? 1) > 1, F = { a: figuur(null, lookSpeler(), -60, 62) }, PLEK = { a: groot ? 180 : 225 };
  (ploeg.bondgenoten ?? []).forEach((B, i) => { const id = `a${i + 2}`; F[id] = figuur(null, lookTegen(B), -140 - i * 60, 62); PLEK[id] = PLEK.a - 44 * (i + 1); });
  const zij = ploeg.vijanden.map((V, i) => { const id = i ? `b${i + 1}` : "b"; PLEK[id] = 415 + i * 50; F[id] = figuur(null, lookTegen(V), val ? 700 + i * 60 : PLEK[id], -62); return id; });
  let eten = null;                                         // na het eten: alles opnieuw tekenen
  let alles = false;                                       // het blok met alle getallen staat open
  const R = maakToneelruimte({ stage, zicht, F, plek: (id) => PLEK[id] }), ik = F.a, ikX = PLEK.a;
  zet(ui.links, val ? null : terugKnop(weg, "Weglopen"), titelbord(val ? "HINDERLAAG" : naam.toUpperCase(), regelDrank()), levenshart(levenNu(save)));
  vulMet(app(), wrap);
  const verhaal = (val ? !save.tocht.val?.vast : n?.modus !== "raid" && !alVerteld(gebiedId, n)) && T.intro?.length ? T.intro : [];
  R.script.bereid(verhaal);                                // wie uit de struiken komt, zit daar nu nog
  const binnen = Promise.all(Object.entries(F).map(([id, f]) => R.script.opkomst(id) ?? (f.x === PLEK[id] ? null : loop_(f, PLEK[id], id === "a" ? 1100 : id[0] === "a" ? 1300 : 900))));
  if (verhaal.length) {
    scherm.classList.add("verhaalt"); stage.classList.add("verborgen");
    const V = verteller(stage, scherm), over = overslaanKnop(() => { V.slaOver(); R.script.af(); }); ui.rechts.prepend(over); V.bij = R.script.regel;
    for (const r of verhaal) { if (!actief()) return; await V.zeg(r); }
    V.stop(); V.weg(); over.remove(); scherm.classList.remove("verhaalt"); stage.classList.remove("verborgen");
    if (!actief()) return;
    if (!val) verteld(gebiedId, n);
    R.script.rust();
  }
  await binnen; if (!actief()) return;
  if (!isStaand()) R.schuif = -165;                        // liggend komt rechts het paneel: dan schuiven ze samen naar links
  if (n?.modus === "raid") roepOp(); else if (n?.modus === "overleven") kiesKracht(scherm, () => { if (actief()) toon(); }); else toon();

  // een raidbaas: eerst je vrienden erbij
  function roepOp() {
    const P = zijpaneel(scherm, { kant: "rechts", titel: `RAID · ${G.R.naam.toUpperCase()}` });
    const vul = (bericht) => vulOproep(P, n.id, stattabellen(...ploeg.vijanden.slice(0, 1).map((V) => vergelijk(save, V))), bericht);
    vul();
    zet(ui.onder,
      knop("Verzamel vrienden", () => verzamel(n.id, (t) => actief() && vul(t)), { hoofd: true, icoon: G.R.icoon, stapel: true, titel: "Maak een raid en vraag je vrienden mee", toets: "enter" }),
      knop("Weglopen", weg, { icoon: "ren", stapel: true, titel: "Kom terug met vrienden.", toets: "r" }));
  }
  // wat telt aan deze tegenstander; een ploeg: met z'n hoevelen ze zijn en wat de voorste kan
  function oordeelNu() {
    const { tekst, kleur } = inWoorden(winkans(save, gebiedId, n)), zij = ploeg.vijanden.length, wij = 1 + (ploeg.bondgenoten?.length ?? 0);
    return oordeel({ tekst, kleur, titel: "Zo schat je het in met je leven, je spullen en je drankjes van nu", punten: [
      zij > 1 || wij > 1 ? { tekst: `Zij zijn met ${zij}, jullie met ${wij}`.replace("jullie met 1", "jij bent alleen"), beter: zij === wij ? null : wij > zij } : null,
      ...verschillen(save, T, zij > 1 ? { naam: T.naam, hoogstens: 2 } : {})].filter(Boolean) });
  }
  function toon(bericht = null) {
    const vast = val && save.tocht.val?.vast; let O = oordeelNu();
    const P = zijpaneel(scherm, { kant: "rechts", titel: `${naam.toUpperCase()}${ploeg.vijanden.length > 1 ? "" : ` · ${T.titel.toUpperCase()}`}` });
    const veld = TERREINEN[terreinBij(gebiedId, n)];
    const vul = () => P.vul(bericht ? uitlegregel(bericht) : null, O, chips(...beloningVan(save, gebiedId, n).map((b) => chip(b, "goud"))),
      n?.modus === "overleven" ? [krachtKeuze() ? knop("Kies nog een kracht", () => { P.weg(); kiesKracht(scherm, () => { if (actief()) toon(); }); }, { klas: "vol", icoon: "ster", toets: "k" }) : null, krachtChips().length ? chips(...krachtChips()) : null] : null,
      toestand(), veld ? lijstrij({ voor: icoon(veld.icoon, 2), tekst: veld.naam, sub: `${veld.kort} ${veld.tip}` }) : null, T.buffs?.length ? kaartjes(...T.buffs.map((b) => kaartje({ naam: b.naam, tekst: b.door, voet: [chip(buffTekst(b), "rood")] }))) : null,
      alles ? stattabellen(...ploeg.vijanden.map((V) => vergelijk(save, V, ploeg.vijanden.length > 1))) : knop("Alle getallen", () => { alles = true; vul(); P.inhoud.querySelector(".statblokken").scrollIntoView({ block: "start", behavior: "smooth" }); }, { klas: "vol", icoon: "rol", titel: "Al zijn getallen naast die van jou", toets: "g" }));
    vul();
    const gegeten = () => { O = oordeelNu(); vul(); zet(ui.links, terugKnop(weg, "Weglopen"), titelbord(naam.toUpperCase(), regelDrank()), levenshart(levenNu(save))); tekenOnder(); };
    const tekenOnder = () => zet(ui.onder,
      knop("Vechten", vecht, { hoofd: true, icoon: "zwaard", stapel: true, toets: "enter" }),
      val ? knop(vast ? "Geen uitweg" : `Vluchten ${Math.round(vluchtKans(save) * 100)}%`, () => vlucht(P), { icoon: "ren", stapel: true, uit: vast, titel: "Wegrennen: hoe behendiger jij bent (en hij niet), hoe vaker het lukt. Lukt het niet, dan moet je vechten.", toets: "r" })
        : knop("Weglopen", weg, { icoon: "ren", stapel: true, titel: "Je bent er nog niet klaar voor. Hij wacht wel.", toets: "r" }),
      val || !blijvend(gebiedId, n) ? null : knapzakKnop(scherm, gegeten));
    tekenOnder(); eten = gegeten;
    const ren = metToets(scherm, "r");
    toonLes(val ? [vast ? null : ["hinderlaag", ren]] : [["stats", () => P.el.querySelector(".zpinhoud"), { kant: "links" }], ["weglopen", ren]]);
  }
  function weg() { gaVerder(); }
  // Nog gewond (dus niet geslapen): eerst een waarschuwing. Niet bij een hinderlaag (je kunt niet terug) en niet midden in Overleven.
  function vecht() {
    const { hp, max } = levenNu(save), door = () => ga("gevecht", gebiedId, n);
    if (hp >= max || val || !blijvend(gebiedId, n) || (n?.modus === "overleven" && save.overleven?.run)) return door();
    const L = menukaart(scherm, "NIET UITGERUST", uitlegregel(`Je hebt niet geslapen: je begint met ${hp} van de ${max} leven.`),
      uitlegregel(heeftBed(save) ? "In je bed in het kamp word je weer helemaal heel." : "Koop een bed in het kamp, dan word je daar weer helemaal heel."),
      menuknoppen(knop("Nog niet vechten", weg, { hoofd: true, icoon: "ren", toets: "enter" }), inKnapzak(save) ? knop("Eerst iets eten", () => { L.sluit(); openKnapzak(scherm, eten); }, { icoon: "bout", toets: "e" }) : null, knop("Toch vechten", door, { icoon: "zwaard", toets: "v" })));
  }
  async function vlucht(P) {
    let r; try { r = handel("vlucht"); } catch (e) { if (e instanceof Nee) return gaVerder(); throw e; }
    P.weg(); zet(ui.onder); S.speel("zwaai", { vol: 0.6 });
    ik.yaw = -62;
    if (r.gelukt) { await loop_(ik, -80, 700); await wait(200); if (actief()) gaVerder(); return; }
    await loop_(ik, ikX - 40, 350); ik.yaw = 62; await loop_(F[zij[0]], PLEK[zij[0]] - 40, 300);
    if (actief()) toon("Hij is sneller dan je dacht en verspert je de weg. Nu moet je vechten.");
  }
});
