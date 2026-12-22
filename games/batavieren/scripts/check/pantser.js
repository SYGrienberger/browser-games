// Wapens en pantser in het gevecht, exemplaren, oude saves, niveau en mods.
import { duel, A, faal } from "./hulp.js";
import { tegenStrijder, maakStrijder, ZONES, PANTSER, bescherming, WAPENS } from "../../src/spel/regels.js";
import { doe, trefkans } from "../../src/spel/strijd.js";
import { vulAan, vechtwaarden, heelAan, ITEMS, ITEM } from "../../src/spel/winkel.js";
import { geef, exemplaar, verfVan, basisVan, verkoop, heeft, waarden } from "../../src/spel/inventaris.js";
import { MODS } from "../../src/spel/mods.js";
import { STAD } from "../../src/data/verhaal.js";

// wapens en pantser: elk wapen bestaat als plaatje, knotsen zijn beter tegen zwaar pantser dan zwaarden
{
  // gemiddelde schade van een normale klap op een legionair met lorica (zonder publiek)
  const legionair = { naam: "L", uitrusting: { pantser: { id: "lorica" }, helm: { id: "galea" } }, stats: { hp: 9999, sta: 999, kracht: 4, beh: 4, charisma: 0, blok: 0.45 } };
  const gem = (wapen) => {
    let tot = 0, n = 0;
    for (let i = 0; i < 4000; i++) {
      const g = duel(A({ naam: "A", wapen, kracht: 4, beh: 30, x: 3 }), tegenStrijder(legionair, { x: 4 }));
      const ev = doe(g, "normaal").find((e) => e.type === "aanval" && e.raak); if (ev) { tot += ev.schade; n++; }
    }
    return tot / n;
  };
  const d = Object.fromEntries(["gladius", "spatha", "knots", "vleugel", "framea"].map((w) => [w, gem(w)]));
  console.log(`  gemiddelde klap op lorica + galea: ${Object.entries(d).map(([w, v]) => `${w} ${v.toFixed(1)}`).join(", ")}`);
  if (d.vleugel <= d.gladius) faal("een vleugelknots doet tegen lorica niet meer dan een gladius");
  // pantser slijt en valt er na een paar klappen af: een lorica houdt langer dan leer, en een hamer
  // (stomp, hoge breek) slaat het veel sneller kapot dan een gladius (gemikt op de romp)
  const raakRomp = (g) => { let n = 0, af = false; for (let i = 0; i < 80 && !af; i++) { g.beurt = "a"; g.s.a.sta = 99; g.s.a.reeks = 0; const ev = doe(g, { type: "normaal", zone: "romp" }); if (ev.some((e) => e.type === "aanval" && e.raak && e.stuk)) n++; af = ev.some((e) => e.type === "pantserweg"); } return [af, n]; };
  {
    const klappen = (wapen, pantser) => { const g = duel(A({ naam: "A", wapen, kracht: 6, beh: 30, x: 3 }), tegenStrijder({ ...legionair, uitrusting: { pantser: { id: pantser } } }, { x: 4 })); const [af, n] = raakRomp(g); if (af && g.s.b.stukken.some((p) => !p.vast)) faal("afgevallen pantser zit er nog"); return af ? n : Infinity; };
    const leer = klappen("gladius", "leer"), lorica = klappen("gladius", "lorica"), hamer = klappen("hamer", "lorica");
    console.log(`  klappen tot het eraf ligt: leer ${leer} en lorica ${lorica} met een gladius, lorica ${hamer} met een hamer`);
    if (!(leer < Infinity && lorica < Infinity)) faal("pantser valt er met een gladius nooit af");
    if (!(lorica > leer)) faal("een lorica houdt niet langer dan leer");
    if (!(hamer * 2 <= lorica)) faal("een hamer slaat een lorica niet veel sneller kapot dan een gladius");
  }
  // na het gevecht is alles weer heel: er is geen slijtage meer
  {
    const s = vulAan({}); s.aan.pantser = geef(s, "leer").uid;
    if (vechtwaarden(s, heelAan(s)).stukken.filter((p) => !p.vast).length !== 1) faal("pantser doet niet mee na een gevecht");
  }
  // mikken: op het hoofd is lastiger te raken maar doet meer; zonder helm nog meer
  {
    const g = duel(A({ x: 3 }), maakStrijder({ id: "b", team: "b", naam: "B", x: 4 }));
    if (!(trefkans(g, g.s.a, g.s.b, "normaal", "hoofd") < trefkans(g, g.s.a, g.s.b, "normaal", "romp"))) faal("op het hoofd mikken is niet lastiger dan op de romp");
    const gem = (helm) => { let t = 0, n = 0; for (let i = 0; i < 3000; i++) { const g = duel(A({ wapen: "gladius", beh: 30, x: 3 }), tegenStrijder({ ...legionair, uitrusting: helm ? { helm: { id: "galea" } } : {} }, { x: 4 })); const e = doe(g, { type: "normaal", zone: "hoofd" }).find((e) => e.type === "aanval" && e.raak); if (e) { t += e.schade; n++; if (e.zone !== "hoofd") faal("de klap valt niet waar je op mikt"); } } return t / n; };
    const met = gem(true), zonder = gem(false);
    console.log(`  op het hoofd: ${met.toFixed(1)} met galea, ${zonder.toFixed(1)} zonder`);
    if (zonder < met * 1.5) faal("zonder helm doet een klap op het hoofd niet veel meer");
  }
  // verdedigen geeft alleen adem als niemand je raakt
  {
    const g = duel(A({ x: 3, sta: 60 }), maakStrijder({ id: "b", team: "b", naam: "B", x: 4, beh: 30 }));
    g.s.a.sta = 20; doe(g, "verdedig"); doe(g, "uitdagen");
    const rustig = doe(g, "uitdagen").find((e) => e.type === "herstel" && e.adem);
    if (!rustig) faal("verdedigen zonder geraakt te worden geeft geen adem");
    let geraakt = 0, adem = 0;
    for (let i = 0; i < 200; i++) {
      const h = duel(A({ x: 3 }), maakStrijder({ id: "b", team: "b", naam: "B", x: 4, beh: 30 }));
      h.s.a.sta = 20; doe(h, "verdedig"); const raak = doe(h, "normaal").some((e) => e.type === "aanval" && e.raak && e.wie === "b"); const kreeg = doe(h, "uitdagen").some((e) => e.type === "herstel" && e.adem);
      if (raak) { geraakt++; if (kreeg) adem++; }
    }
    if (!geraakt || adem) faal(`wie geraakt wordt terwijl hij verdedigt, krijgt toch adem (${adem}/${geraakt})`);
  }
  // zones tellen op tot 1, elk stuk dekt een bestaande zone, en zwaar pantser deukt eerst zichtbaar voor het eraf valt
  if (Math.abs(Object.values(ZONES).reduce((t, z) => t + z.kans, 0) - 1) > 1e-9) faal("de kansen van de zones tellen niet op tot 1");
  for (const [id, P] of Object.entries(PANTSER)) for (const z of Object.keys(P.dekt)) if (!ZONES[z]) faal(`${id} dekt een onbekende zone ${z}`);
  for (const i of ITEMS) if (PANTSER[i.look.id] && !PANTSER[i.look.id].vast && !ITEM[`geen-${i.slot}`]) faal(`slot ${i.slot} heeft geen "geen-${i.slot}" (nodig als het kapot is)`);
  {
    const g2 = duel(A({ naam: "A", wapen: "gladius", kracht: 6, beh: 30, x: 3 }), tegenStrijder({ ...legionair, uitrusting: { pantser: { id: "lorica" } } }, { x: 4 }));
    let deuk = false; for (let i = 0; i < 200 && g2.s.b.stukken.length; i++) { g2.beurt = "a"; g2.s.a.sta = 99; deuk ||= doe(g2, "zwaar").some((e) => e.deuk); }
    if (!deuk) faal("pantser deukt niet zichtbaar voordat het eraf valt");
  }
  const wb = bescherming(vechtwaarden(Object.assign(vulAan({}), { aan: { ...vulAan({}).aan, pantser: "wambuis" } })).stukken), lb = bescherming(vechtwaarden(Object.assign(vulAan({}), { aan: { ...vulAan({}).aan, pantser: "leer" } })).stukken);
  console.log(`  bescherming wambuis ${wb.snij}/${wb.doorboor}/${wb.stomp}, leren borststuk ${lb.snij}/${lb.doorboor}/${lb.stomp} (snij/prik/stomp)`);
  if (wb.stomp <= lb.stomp) faal("een gewatteerd wambuis beschermt niet beter tegen stomp dan leer");
  // elk wapen bestaat uit schadesoorten die samen 1 zijn, elk pantser heeft tegen elke soort een weerstand
  for (const [id, W] of Object.entries(WAPENS)) if (Math.abs(Object.values(W.delen).reduce((a, b) => a + b, 0) - 1) > 1e-9) faal(`de delen van ${id} tellen niet op tot 1`);
  for (const [id, P] of Object.entries(PANTSER)) for (const k of ["snij", "stomp", "doorboor"]) if (!(P.weer[k] >= 0)) faal(`${id} heeft geen weerstand tegen ${k}`);
  // speren (doorboren) doen het tegen maliën beter dan zwaarden (snijden), tegen een wambuis minder dan knotsen (stomp)
  {
    const klap = (wapen, pantser) => { const T = { ...legionair, uitrusting: { pantser: { id: pantser } } }; let tot = 0, n = 0;
      for (let i = 0; i < 4000; i++) { const g = duel(A({ naam: "A", wapen, kracht: 4, beh: 30, x: 3 }), tegenStrijder(T, { x: 4 })); const e = doe(g, "normaal").find((e) => e.type === "aanval" && e.raak); if (e) { tot += e.schade / ((WAPENS[wapen].schade[0] + WAPENS[wapen].schade[1]) / 2); n++; } }
      return tot / n; };
    const sm = klap("seax", "malien"), hm = klap("hasta", "malien");
    console.log(`  tegen maliën (per gemiddelde wapenschade): seax ${sm.toFixed(2)}, hasta ${hm.toFixed(2)}`);
    if (hm <= sm) faal("een speer komt niet beter door maliën dan een snijwapen");
  }
  // oude saves (bezit, slijt, verf) worden exemplaren; wat je droeg blijft aan, met je kleuren
  {
    // opslag.js is voor de browser: een nep-localStorage zodat migreer hier ook draait
    const mem = {}; globalThis.localStorage ??= { getItem: (k) => mem[k] ?? null, setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; } };
    globalThis.location ??= { search: "", hostname: "localhost" };
    const { migreer, VERSIE } = await import("../../src/kern/opslag.js");
    const oud = migreer({ v: 3, ch: { naam: "Oud" }, goud: 5, bezit: ["framea", "rond", "tuniek", "ruit", "sandalen", "leer", "kap", "mantel"], aan: { wapen: "framea", schild: "rond", pantser: "leer", helm: "kap", boven: "tuniek", onder: "ruit", schoenen: "sandalen", mantel: "mantel", sieraad: "geen-sieraad" },
      slijt: { leer: 12 }, verf: { boven: "#b8323a", trim: "#2e2a30", onder: "#d9b44a", mantel: "#2f5d8a", schild: "#6a3f8a", schild2: "#e4dcc6", patroon: "kruis" }, voortgang: { woud: 4 } });
    if (oud.v !== VERSIE || !oud.vlaggen || !oud.overleven || oud.bezit || oud.slijt || oud.verf) faal("migratie naar de nieuwste versie mist vlaggen/overleven of laat bezit/slijt/verf staan");
    if (exemplaar(oud, oud.aan.pantser)?.duur != null) faal("migratie: oude slijtage blijft in de save staan");
    if (oud.aan.armen !== "geen-armen" || oud.aan.helm !== "kap") faal("migratie: aan klopt niet meer");
    const v = verfVan(oud);
    if (v.boven !== "#b8323a" || v.trim !== "#2e2a30" || v.mantel !== "#2f5d8a" || v.schild2 !== "#e4dcc6" || v.patroon !== "kruis") faal("migratie: de kleuren zijn weg");
    if (migreer(JSON.parse(JSON.stringify(oud))).inventaris.length !== oud.inventaris.length) faal("nog eens migreren verandert de inventaris");
    // twee keer hetzelfde: twee exemplaren, elk met eigen kleur
    const tweede = geef(oud, "leer");
    if (tweede.uid === oud.aan.pantser || basisVan(tweede.uid) !== "leer") faal("tweede exemplaar heeft geen eigen uid");
    oud.aan.pantser = tweede.uid;
    // verkopen: een derde, wat je droeg gaat uit, gratis spul blijf je houden
    const goud = oud.goud, kreeg = verkoop(oud, tweede.uid);
    if (kreeg < 1 || kreeg > ITEM.leer.prijs / 3 || oud.goud !== goud + kreeg) faal(`verkopen geeft ${kreeg} goud`);
    if (oud.aan.pantser !== "geen-pantser") faal("verkocht pantser draag je nog");
    if (verkoop(oud, "framea") || !heeft(oud, "framea")) faal("gratis spul kun je verkopen of kwijtraken");
  }
  // niveau en mods veranderen de waarden van één exemplaar, en mods doen mee in het gevecht
  {
    const s = vulAan({}), x = geef(s, "gladius", { niveau: 3 });
    if (waarden(x).wapen.schade[1] <= WAPENS.gladius.schade[1] || WAPENS.gladius.schade[1] !== 12) faal("niveau maakt het wapen niet sterker (of verandert de catalogus)");
    MODS.test = { pas: (w) => { w.wapen.delen = { stomp: 1 }; }, bijRaak: ({ ik }) => { ik.geraakt = (ik.geraakt ?? 0) + 1; } };
    x.mods = [{ id: "test" }]; s.aan.wapen = x.uid;
    const vw = vechtwaarden(s);
    if (vw.W.delen.stomp !== 1 || vw.mods.length !== 1) faal("een mod past de wapenwaarden niet aan");
    const g = duel(A({ naam: "A", ...vw, beh: 40, x: 3 }), tegenStrijder({ ...STAD[0] }, { x: 4 }));
    for (let i = 0; i < 30 && !g.s.a.geraakt; i++) { g.beurt = "a"; g.s.a.sta = 99; doe(g, "normaal"); }
    if (!g.s.a.geraakt) faal("de haak bijRaak van een mod wordt niet aangeroepen");
    delete MODS.test;
  }
  // verdoofd: je slaat een beurt over
  const v = duel(A({ naam: "A", x: 3 }), maakStrijder({ id: "b", team: "b", naam: "B", x: 4 }));
  v.s.a.verdoofd = true; const ev = doe(v, "zwaar");
  if (ev[0]?.type !== "suf" || v.beurt !== "b") faal("verdoofd slaat geen beurt over");
}
