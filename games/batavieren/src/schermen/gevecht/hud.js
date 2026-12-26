// De HUD en alles wat met tekst zegt hoe het ervoor staat: beurtregel, tikker en portretten.
import { overslaanKnop, omroep } from "../../ui/onderdelen.js";
import { bijVertrek } from "../../kern/schermen.js";
import { portret } from "../../kern/podium.js";
import { doelVan, gunst } from "../../spel/strijd.js";
import { maakHud } from "../../ui/hud.js";
import { maakPult, samen } from "../../ui/pult.js";
import { maakPloeg } from "../../ui/hud/naambord.js";

export function maakHudbalk(B) {
  // op een computer staan de knoppen in de balk onder het beeld; staand op een telefoon staat alles onder
  // het beeld (ui/pult.js). CSS laat de juiste zien.
  // jij staat links (kant a), behalve als je werd uitgedaagd: dan rechts, en je naam en leven dus ook
  const rechts = B.ik.team === "b", [mijn, zijn] = rechts ? ["b", "a"] : ["a", "b"], kijk = (w) => (w === "a" ? 28 : -28);
  const H = samen(maakHud(B.stage, { thema: B.G.thema, publiekNaam: B.G.publiek, kies: B.kies, knoplaag: B.balk, rechts }), maakPult(B.scherm, { thema: B.G.thema, publiekNaam: B.G.publiek, kies: B.kies, groep: Object.keys(B.g.s).length > 2, rechts, veld: () => B.toonVeld(), ruimte: B.pultRuimte }));
  const O = omroep(B.stage);
  const overslaan = overslaanKnop(() => { B.V.slaOver(); B.script.af(); }, { klein: true });
  // de HUD toont jou en je doelwit
  let portretVan = null;
  // meer dan twee strijders: levensbalken boven de hoofden, de beurtvolgorde en de ring (ui/hud/naambord.js)
  const ploeg = Object.keys(B.g.s).length > 2 ? maakPloeg(B.stage, B.wereld, { g: B.g, F: B.F, ikId: B.IK, kies: (id) => B.kiesDoel(id) }) : null;
  const hudBij = () => {
    if (!B.g.s[B.doel] || B.g.s[B.doel].hp <= 0) { B.doel = doelVan(B.g, B.ik)?.id ?? B.doel; B.gekozen = false; }
    ploeg?.bij({ aan: B.beurtVan, doel: B.doel });
    if (portretVan !== B.doel) { portretVan = B.doel; for (const c of H.portretten(zijn)) portret(c, B.F[B.doel].look, kijk(zijn)); }
    H.bij({ [mijn]: B.ik, [zijn]: B.g.s[B.doel], publiek: Math.round(gunst(B.g, B.ik) * 100) });   // blij = voor jou
  };
  for (const c of H.portretten(mijn)) portret(c, B.F[B.IK].look, kijk(mijn));
  // de regel onderin: wie er aan zet is. In een raid telt de klok van de server mee, en lig je neer, dan staat dat erbij.
  let bannerTekst = "";
  function zetBanner(t) { bannerTekst = t; tikBanner(); }
  function tikBanner() {
    const s = bannerTekst && B.vooraf ? B.vooraf.verbinding.rest?.() : null;
    const neer = bannerTekst && B.ik.hp <= 0 && !B.g.klaar ? (B.ik.geholpen ? " · JIJ LIGT UIT" : " · JIJ LIGT NEER, EEN BONDGENOOT KAN JE HELPEN") : "";
    const t = `${bannerTekst}${s != null ? ` · ${s}` : ""}${neer}`;
    O.regel(t, s != null && s <= 8 && !!B.wachten);
  }
  if (B.vooraf) { const k = setInterval(tikBanner, 250); bijVertrek(() => clearInterval(k)); }
  Object.assign(B, { H, overslaan, ploeg, hudBij, zetBanner, roep: O.roep, groot: O.groot });
}
