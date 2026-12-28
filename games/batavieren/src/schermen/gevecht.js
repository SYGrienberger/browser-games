// Een gevecht, in welk gebied dan ook. Het gebied (data/gebied/<id>.js) bepaalt de tegenstander,
// de achtergrond, de stijl van de HUD, de opening (intro) en wat er na afloop gebeurt (uitslag).
// Die krijgen een ctx mee met alles wat ze nodig hebben: zie gevecht/verhaal.js.
//
// De delen staan in schermen/gevecht/ en delen één object, B (zie gevecht/opzet.js). Hier: opbouwen, om de
// beurt laten kiezen, en de uitslag.
//
// Het scherm volgt de motor (spel/strijd.js): elke strijder heeft een id (g.s[id]) en een figuur
// (F[id]); wie aan de beurt is, kiest via de knoppen (besturing "speler") of de AI (spel/ai.js).
// Animaties werken per gebeurtenis met wie en doel, dus ook voor meer strijders per team. Jij bent
// "a"; staan er meer vijanden, dan kies je je doelwit: tik op hem, op zijn portret in de beurtvolgorde
// of op zijn knop bij de aanvallen, of druk op Tab. Tik op een bondgenoot om hem te dekken (ui/hud/naambord.js).
import { wait, app, vulMet } from "../kern/dom.js";
import { registreer, hier } from "../kern/schermen.js";
import { save, bewaar } from "../kern/opslag.js";
import { startLoop } from "../kern/podium.js";
import { uitkomstVan } from "../data/gevechten.js";
import { naGevecht } from "../spel/tocht.js";
import { scheidsrechter, vergeetGevecht } from "../kern/scheidsrechter.js";
import { doe, aanZet } from "../spel/strijd.js";
import { kiesActie } from "../spel/ai.js";
import { neemOver } from "../kern/handel.js";
import { geefXp } from "../spel/level.js";
import { telGevecht } from "../spel/tellers.js";
import { xpUit } from "../data/ervaring.js";
import { RAIDS } from "../data/raids.js";
import { ROEP } from "./gevecht/animaties/uitdagen.js";
import { AUW } from "./gevecht/effecten.js";
import { verteller } from "../ui/onderdelen.js";
import * as S from "../kern/geluid.js";
import { zetOp } from "./gevecht/opzet.js";
import { maakWereld } from "./gevecht/wereld.js";
import { maakBesturing, luister } from "./gevecht/besturing.js";
import { maakTerreinBeeld } from "./gevecht/terrein.js";
import { maakRuimte } from "./gevecht/ruimte.js";
import { maakNadruk } from "./gevecht/nadruk.js";
import { maakRegie } from "./gevecht/regie.js";
import { maakSporen } from "./gevecht/sporen.js";
import { maakMimiek } from "./gevecht/mimiek.js";
import { maakVeer } from "./gevecht/veer.js";
import { maakLucht } from "../kern/ruimte/lucht.js";
import { maakPubliek } from "./gevecht/publiek.js";
import { maakScript } from "../kern/ruimte/script.js";
import { maakCamera } from "./gevecht/camera.js";
import { maakHudbalk } from "./gevecht/hud.js";
import { maakEffecten } from "./gevecht/effecten.js";
import { maakRaid, raidZet } from "./gevecht/raid.js";
import { volgVerloop } from "./gevecht/verloop.js";
import { maakVerhaal } from "./gevecht/verhaal.js";
import { maakMakkerroep } from "./gevecht/makkerroep.js";
import { maakLessen } from "./gevecht/lessen.js";
import { speel } from "./gevecht/animaties/index.js";
import { maakTempo, opTempo } from "./gevecht/tempo.js";

// Wie aan de beurt is, kiest: jij met de knoppen, de rest met de AI of (in een raid) via de server.
const KIEZERS = {
  async speler(B, x) {
    if (B.vooraf) return raidZet(B, x);
    B.zetBanner(x.verdoofd ? "JE BENT VERDOOFD" : "JOUW BEURT");
    B.toonPlannen = true;
    const a = x.verdoofd ? (await wait(500), "rust") : await B.kiesSpeler();
    B.toonPlannen = false;
    B.zetBanner("");
    return { type: a, doel: B.doelBij(a), ...B.zoneBij(a) };
  },
  async ai(B, x) {
    B.zetBanner(`${x.naam.toUpperCase()} IS AAN ZET`);
    await opTempo(() => wait(450));
    return kiesActie(B.g, x.id);
  },
  // een andere speler (of de computer) in een raid: de zet komt van de server
  async afstand(B, x) {
    B.zetBanner(`${x.naam.toUpperCase()} IS AAN ZET`);
    const a = await B.vooraf.verbinding.volgende();
    B.zetBanner("");
    return a;
  },
};

// vooraf (alleen bij een raid): { opzet, bron, ik, verbinding } van de raid-server. Dan komen alle
// zetten (ook die van jezelf en de computer) in volgorde over de verbinding binnen.
registreer("gevecht", async (gebiedId, n, vooraf = null) => {
  const B = await zetOp(hier(), gebiedId, n, vooraf);
  if (!B) return;
  if (import.meta.env?.DEV) window.__B = B;               // om in de browser mee te spelen: __B.regie.zetHoek(90)
  maakWereld(B);
  maakRuimte(B);
  maakBesturing(B);
  maakTerreinBeeld(B);
  maakTempo(B);
  maakNadruk(B);
  maakRegie(B);
  maakScript(B);
  maakPubliek(B);
  maakLucht(B); maakSporen(B); maakVeer(B); maakMimiek(B);
  maakCamera(B);
  startLoop(() => [], B.camera);
  B.V = verteller(B.stage, B.scherm);
  S.sfeer(B.G.sfeer);
  S.vooraf(["zwaai", "pees", "zoef", "inslag", "vlam", "vuist", "snee", "blok", ...Array.from({ length: AUW }, (_, i) => `auw/${i + 1}`), ...ROEP.map((r) => `roep/${r.geluid}`), "grom", "ko", "ritsel", "juich", "boe", "ooh", "winst", "verlies"]);
  maakHudbalk(B);
  B.V.bij = B.script.regel; const roep = B.roep; B.roep = (t) => { roep(t); if (t && B.begonnen) B.script.kreet(t); };   // het verhaal gebeurt in 3D (data/draaiboek/)
  maakEffecten(B);
  vulMet(app(), B.wrap);
  if (vooraf) maakRaid(B);
  luister(B);
  volgVerloop(B);
  maakVerhaal(B);
  B.lessen = maakLessen(B);

  maakMakkerroep(B);

  B.hudBij();
  await (B.G.intro ? B.G.intro(B.ctx) : B.ctx.standaardIntro());
  B.begonnen = true; B.kreetBegin?.();
  while (!B.g.klaar && B.actief()) {
    B.beurtVan = B.g.beurt; B.hudBij();
    const x = aanZet(B.g), a = await (KIEZERS[x.besturing] ?? KIEZERS.ai)(B, x);
    if (!B.actief()) return;
    // je tegenstander in een tweegevecht gaf op: jij wint
    if (a?.opgegeven) { B.g.klaar = a.winnaar; B.roep(`${a.opgegeven} geeft op!`); break; }
    // in een raid moet de zet van de server bij wie er aan zet is horen (anders lopen we uit de pas)
    if (B.vooraf && a.wie && a.wie !== x.id) { B.zetBanner("VERBINDING KWIJT"); return; }
    B.nieuweBeurt(x);
    await speel(B, doe(B.g, a));
  }
  if (!B.actief()) return;
  B.zetBanner("");
  const gewonnen = B.g.klaar === B.ik.team;
  // de uitkomst voor de beloning (G.verwerk); de server rekent hetzelfde na en houdt het bij
  B.ctx.uit = uitkomstVan(B.g, B.IK);
  if (B.n?.golf) B.ctx.uit.golf = B.n.golf;                // samen overleven
  if (B.G.oefenen) return B.G.uitslag(B.ctx, gewonnen);     // de stropop: niets te verdienen
  // ervaring (data/ervaring.js), vóór de beloning: de server rekent hem in dezelfde volgorde
  B.toonXp(geefXp(save, xpUit(save, B.gebiedId, B.n, B.ctx.uit)));
  B.toonKlussen(telGevecht(save, B.n?.modus === "raid" ? RAIDS[B.n.id]?.gebied : B.gebiedId, B.n, B.ctx.uit, Date.now()));
  B.toonMoves(B.ctx.uit.moves); B.toonExtra(B.ctx.uit.extra); B.toonVondst(B.ctx.uit.vondst);
  naGevecht(save, B.gebiedId, B.n, B.ctx.uit); bewaar();      // je wonden, of doodgaan (spel/tocht.js)
  vergeetGevecht();
  const melding = scheidsrechter.klaar(B.scheids?.id, B.g.log, { los: B.los });
  // één keer overnemen: later is het een oude stand (zonder de keuze die je na het gevecht maakte)
  let over = null;
  B.ctx.gemeld = () => (over ??= melding.then((r) => { neemOver(r?.boek); }));
  wait(900).then(() => S.speel(gewonnen ? "winst" : "verlies", { vol: 0.8 }));
  await B.G.uitslag(B.ctx, gewonnen);
  // de server heeft het gevecht nagespeeld: zijn stand overnemen (ook een uniek item dat iemand
  // anders al had, is dan weer weg). Pas nu: de uitslag is hier ook verwerkt.
  await B.ctx.gemeld();
});
