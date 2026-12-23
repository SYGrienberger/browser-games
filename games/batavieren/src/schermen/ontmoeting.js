// Oog in oog: je bent aangekomen en ziet wie er staat. Eerst het verhaal, dan zijn getallen naast de jouwe, en
// dan kies je: vechten of weglopen. Bij een hinderlaag kun je niet zomaar weg: vluchten is een gok.
// n: de sleutel van het gevecht (data/gevechten.js).
import { app, vulMet, wait } from "../kern/dom.js";
import { registreer, hier, ga } from "../kern/schermen.js";
import { save } from "../kern/opslag.js";
import { handel, Nee } from "../kern/handel.js";
import { isStaand } from "../kern/app.js";
import { podium, figuur, startLoop, lookSpeler, lookTegen, loop_ } from "../kern/podium.js";
import { GEBIED } from "../data/gebieden.js";
import { modusVan } from "../data/modi/index.js";
import { terreinBij, TERREINEN } from "../data/terrein.js";
import { buffTekst } from "../data/calvus.js";
import { voorRondePloeg } from "../data/ronde.js";
import { beloningVan } from "../data/beloningen.js";
import { gaVerder, alVerteld, verteld, HINDER } from "../kern/tocht.js";
import { toonLes, metToets } from "../kern/les.js";
import { vluchtKans, levenNu, heeftBed } from "../spel/reizen.js";
import { blijvend } from "../spel/tocht.js";
import { winkans, inWoorden } from "../spel/inschatting.js";
import { zijpaneel, menukaart, menuknoppen, knop, titelbord, uitlegregel, chip, chips, kaartje, kaartjes, lijstrij, stattabellen, verteller, overslaanKnop, zet, terugKnop } from "../ui/onderdelen.js";
import { vergelijk } from "../ui/vergelijk.js";
import { toestand, regelLeven } from "./kaart/reis.js";
import { kiesKracht, krachtKeuze, krachtChips } from "./kaart/krachten.js";
import { vulOproep, verzamel } from "./raid/oproep.js";
import { icoon } from "../ui/pixel.js";
import * as S from "../kern/geluid.js";

registreer("ontmoeting", async (gebiedId, n) => {
  const actief = hier(), val = n?.modus === "hinderlaag";
  if (save.tocht.val && !val) return ga("ontmoeting", save.tocht.gebied, HINDER);
  const G = modusVan(GEBIED[gebiedId], n), ploeg = voorRondePloeg(save, gebiedId, n, G.ploeg?.(save, n) ?? { vijanden: [G.tegen(save, n)] }), T = ploeg.vijanden[0], naam = n?.modus === "raid" ? G.R.naam : ploeg.vijanden.length > 2 ? `${T.naam} en ${ploeg.vijanden.length - 1} man` : ploeg.vijanden.map((v) => v.naam).join(" en ");
  const { wrap, stage, scherm, ui } = podium(G.bg(n, save));
  S.sfeer(G.sfeer);
  // liggend staat rechts het paneel: dan staan ze samen links
  const [ikX, hijX, stap] = isStaand() ? [160, 440, 74] : (T.grootte ?? 1) > 1 ? [38, 236, 62] : [70, 220, 62];     // een reus neemt meer plek
  const ik = figuur(stage, lookSpeler(), -60, 62), figs = [ik];
  const wij = (ploeg.bondgenoten ?? []).map((B, i) => { const f = figuur(stage, lookTegen(B), -140 - i * 60, 62); figs.push(f); return [f, ikX - 44 * (i + 1)]; });
  const zij = ploeg.vijanden.map((V, i) => { const x = hijX + i * stap, f = figuur(stage, lookTegen(V), val ? 700 + i * 60 : x, -40); figs.push(f); return [f, x]; });
  startLoop(() => figs);
  zet(ui.links, val ? null : terugKnop(weg, "Weglopen"), titelbord(val ? "HINDERLAAG" : naam.toUpperCase(), regelLeven()));
  vulMet(app(), wrap);
  const binnen = Promise.all([loop_(ik, ikX, 1100), ...wij.map(([f, x]) => loop_(f, x, 1300)), ...(val ? zij.map(([f, x]) => loop_(f, x, 900)) : [])]).then(() => { ik.yaw = 40; });

  if (val ? !save.tocht.val?.vast : n?.modus !== "raid" && !alVerteld(gebiedId, n) && T.intro?.length) {
    scherm.classList.add("verhaalt");
    const V = verteller(stage, scherm), over = overslaanKnop(() => V.slaOver()); ui.rechts.prepend(over);
    for (const r of T.intro ?? []) { if (!actief()) return; await V.zeg(r); }
    V.stop(); V.weg(); over.remove(); scherm.classList.remove("verhaalt");
    if (!actief()) return;
    if (!val) verteld(gebiedId, n);
  }
  await binnen; if (!actief()) return;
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
  function toon(bericht = null) {
    const vast = val && save.tocht.val?.vast, { tekst, kleur } = inWoorden(winkans(save, gebiedId, n));
    const P = zijpaneel(scherm, { kant: "rechts", titel: `${naam.toUpperCase()}${ploeg.vijanden.length > 1 ? "" : ` · ${T.titel.toUpperCase()}`}` });
    const veld = TERREINEN[terreinBij(gebiedId, n)];
    P.vul(bericht ? uitlegregel(bericht) : null, chips(chip(tekst, kleur, "Zo schat je het in met je leven, je spullen en je drankjes van nu"), ...beloningVan(save, gebiedId, n).map((b) => chip(b, "goud"))),
      n?.modus === "overleven" ? [krachtKeuze() ? knop("Kies nog een kracht", () => { P.weg(); kiesKracht(scherm, () => { if (actief()) toon(); }); }, { klas: "vol", icoon: "ster", toets: "k" }) : null, krachtChips().length ? chips(...krachtChips()) : null] : null,
      veld ? lijstrij({ voor: icoon(veld.icoon, 2), tekst: veld.naam, sub: `${veld.kort} ${veld.tip}` }) : null,
      stattabellen(...ploeg.vijanden.map((V) => vergelijk(save, V, ploeg.vijanden.length > 1))), T.buffs?.length ? kaartjes(...T.buffs.map((b) => kaartje({ naam: b.naam, tekst: b.door, voet: [chip(buffTekst(b), "rood")] }))) : null, toestand());
    zet(ui.onder,
      knop("Vechten", vecht, { hoofd: true, icoon: "zwaard", stapel: true, toets: "enter" }),
      val ? knop(vast ? "Geen uitweg" : `Vluchten ${Math.round(vluchtKans(save) * 100)}%`, () => vlucht(P), { icoon: "ren", stapel: true, uit: vast, titel: "Wegrennen: hoe behendiger jij bent (en hij niet), hoe vaker het lukt. Lukt het niet, dan moet je vechten.", toets: "r" })
        : knop("Weglopen", weg, { icoon: "ren", stapel: true, titel: "Je bent er nog niet klaar voor. Hij wacht wel.", toets: "r" }));
    const ren = metToets(scherm, "r");
    toonLes(val ? [vast ? null : ["hinderlaag", ren]] : [["stats", () => P.el.querySelector(".zpinhoud"), { kant: "links" }], ["weglopen", ren]]);
  }
  function weg() { gaVerder(); }
  // Nog gewond (dus niet geslapen): eerst een waarschuwing. Niet bij een hinderlaag (je kunt niet terug) en niet midden in Overleven.
  function vecht() {
    const { hp, max } = levenNu(save), door = () => ga("gevecht", gebiedId, n);
    if (hp >= max || val || !blijvend(gebiedId, n) || (n?.modus === "overleven" && save.overleven?.run)) return door();
    menukaart(scherm, "NIET UITGERUST", uitlegregel(`Je hebt niet geslapen: je begint met ${hp} van de ${max} leven.`),
      uitlegregel(heeftBed(save) ? "In je bed in het kamp word je weer helemaal heel." : "Koop een bed in het kamp, dan word je daar weer helemaal heel."),
      menuknoppen(knop("Nog niet vechten", weg, { hoofd: true, icoon: "ren", toets: "enter" }), knop("Toch vechten", door, { icoon: "zwaard", toets: "v" })));
  }
  async function vlucht(P) {
    let r; try { r = handel("vlucht"); } catch (e) { if (e instanceof Nee) return gaVerder(); throw e; }
    P.weg(); zet(ui.onder); S.speel("zwaai", { vol: 0.6 });
    ik.yaw = -62;
    if (r.gelukt) { await loop_(ik, -80, 700); await wait(200); if (actief()) gaVerder(); return; }
    await loop_(ik, ikX - 40, 350); ik.yaw = 62; await loop_(zij[0][0], hijX - 40, 300);
    if (actief()) toon("Hij is sneller dan je dacht en verspert je de weg. Nu moet je vechten.");
  }
});
