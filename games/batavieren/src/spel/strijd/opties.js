// Wat mag een strijder nu doen, wat kost het en hoe vaak raakt het?
import { doelVan, afstand, ruimteVoor, ruimteAchter, teHelpen, teDekken, isBezield, volVan } from "./veld.js";
import { kostVan } from "../kenmerken.js";
import { LOOP, RITME, SAMEN, DRANK } from "./getallen.js";
import { REN, SCHOP, AANVALLEN, SCHIET, dekkingTegen } from "../regels.js";
import { schopkans, trefkans, schietkans, voorspelbaar } from "./kansen.js";
import { vastIn } from "./terrein.js";
import { VAARDIGHEDEN, bereikVan } from "../vaardigheden.js";
import { motorVoor } from "./motor.js";
import { hulpOptie } from "./hulp.js";
import { buidelOpties } from "./buidel.js";

// ---- wat mag er?
// Welke acties mag strijder id nu doen, tegen doel (standaard de dichtstbijzijnde vijand)?
// Geeft per actie { mag, waarom, kans? }. zone: waar je op mikt (verandert de trefkans van aanvallen).
// vriend: de bondgenoot die je wilt dekken of helpen (alleen als je in een ploeg vecht).
export function opties(g, id, doel, zone = null, vriend = null) {
  const ik = g.s[id], hij = doelVan(g, ik, doel), o = {};
  const d = hij ? afstand(ik, hij) : Infinity, voor = ruimteVoor(g, ik), achter = ruimteAchter(g, ik);
  const vast = ik.mank || vastIn(g, ik), hoe = ik.mank ? "Mank" : "Vast in de modder";
  const bereik = d <= ik.W.bereik, k = (type, basis) => kostVan(ik, type, basis);
  o.vooruit = { mag: voor > 0 && ik.sta >= k("vooruit", LOOP), kost: k("vooruit", LOOP), waarom: voor <= 0 ? "Je staat er al tegenaan" : "Te moe" };
  o.terug = { mag: achter > 0 && ik.sta >= k("terug", LOOP), kost: k("terug", LOOP), waarom: achter ? "Te moe" : "Je staat tegen de muur" };
  o.renvooruit = { mag: !vast && voor > 1 && ik.sta >= k("renvooruit", REN.kost), kost: k("renvooruit", REN.kost), waarom: vast ? hoe : voor <= 1 ? "Te dichtbij om te rennen" : "Te moe" };
  o.renterug = { mag: !vast && achter > 1 && ik.sta >= k("renterug", REN.kost), kost: k("renterug", REN.kost), waarom: vast ? hoe : achter > 1 ? "Te moe" : "Geen ruimte" };
  o.schop = { mag: !!hij && d === 1 && ik.sta >= k("schop", SCHOP.kost), kost: k("schop", SCHOP.kost), waarom: d > 1 ? "Te ver weg" : "Te moe", kans: hij ? schopkans(g, ik, hij) : 0 };
  for (const s of Object.keys(AANVALLEN)) o[s] = { mag: !!hij && bereik && ik.sta >= k(s, AANVALLEN[s].kost), kost: k(s, AANVALLEN[s].kost), waarom: !bereik ? "Te ver weg" : "Te moe", kans: hij ? trefkans(g, ik, hij, s, zone) : 0, combo: (ik.reeks ?? 0) >= RITME.combo, straf: hij ? voorspelbaar(ik, hij, s) : 0 };
  // schieten: alleen met een afstandswapen, zolang je munitie hebt; een kruisboog moet je eerst weer spannen
  if (ik.schiet) {
    const S = ik.schiet, over = ik.afkoel?.schiet ?? 0, kost = k("schiet", SCHIET.kost);
    o.schiet = { naam: S.naam, cat: S.cat, mag: !!hij && d <= S.bereik && ik.munitie > 0 && !over && ik.sta >= kost, kost, over, heeft: ik.munitie, max: S.munitie, dicht: d <= 1, kans: hij ? schietkans(g, ik, hij, d, zone) : 0,
      waarom: ik.munitie <= 0 ? `Je ${S.pijl[1]} zijn op` : over ? "Eerst spannen" : d > S.bereik ? "Te ver weg" : "Te moe" };
  }
  o.verdedig = { mag: true }; o.uitdagen = { mag: true }; o.rust = { mag: true };
  if (ik.brein === "pop") o.niks = { mag: true };           // de stropop staat alleen maar
  // een drankje (alleen op je tocht: spel/tocht.js); daarna even wachten
  if (ik.drank != null) {
    const over = ik.afkoel?.drink ?? 0;
    o.drink = { mag: ik.drank > 0 && !over && ik.hp < ik.maxHp, over, heeft: ik.drank, hp: Math.round(ik.maxHp * DRANK.deel), waarom: ik.drank <= 0 ? "Je drankjes zijn op" : over ? `Nog ${over} ${over === 1 ? "beurt" : "beurten"}` : "Je bent nog heel" };
  }
  if (ik.buidel) Object.assign(o, buidelOpties(g, ik, hij, d));
  if (ik.hulp) o.hulp = hulpOptie(ik, hij);                 // je makker, één keer per gevecht
  if (ik.ploeg) {
    const h = teHelpen(g, ik, vriend), v = teDekken(g, ik, vriend), kh = k("help", SAMEN.help), kd = k("dek", SAMEN.dek);
    o.help = { mag: !!h && ik.sta >= kh, kost: kh, doel: h?.id, naam: h?.naam, waarom: h ? "Te moe" : "Niemand in de buurt ligt neer" };
    o.dek = { mag: !!v && ik.sta >= kd, kost: kd, doel: v?.id, naam: v?.naam, waarom: v ? "Te moe" : "Te ver weg" };
  }
  // hoeveel zijn pantser per zone tegenhoudt van jouw wapen (de mikrij laat het zien)
  o.dekking = hij ? dekkingTegen(hij.stukken, ik.W) : null;
  if (hij && ik.schiet) o.dekkingVer = dekkingTegen(hij.stukken, ik.schiet);
  for (const n of ik.niet ?? []) if (o[n]) o[n] = { mag: false, waarom: "Kan dit niet" };
  // vaardigheden: genoeg uithouding, niet aan het afkoelen (een move: een volle balk bezieling), en het doelwit dichtbij genoeg
  for (const v of ik.vaardigheden ?? []) {
    const V = VAARDIGHEDEN[v]; if (!V) continue;
    const br = bereikVan(V, ik), over = ik.afkoel?.[v] ?? 0, dichtbij = br === null || (!!hij && d <= br);
    const leeg = !!V.set && !isBezield(ik), prijs = kostVan(ik, v, V.kost), kost = V.set && !leeg ? Math.min(prijs, ik.sta) : prijs;    // een move lukt ook als je moe bent: je laatste krachten
    const mag = !over && !leeg && !ik.stil && ik.sta >= kost && dichtbij && (V.mag?.(motorVoor(g, ik, hij, [])) ?? true);
    o[v] = { mag, vaardigheid: true, naam: V.naam, kort: V.kort ?? V.naam, icoon: V.icoon, kost, over, uitleg: V.uitleg, ...(V.set ? { move: true, balk: (ik.bezieling ?? 0) / volVan(ik), telt: `${ik.bezieling ?? 0}/${volVan(ik)}` } : {}),
      waarom: over ? `Nog ${over} ${over === 1 ? "beurt" : "beurten"}` : leeg ? `Bezieling ${ik.bezieling ?? 0}/${volVan(ik)}` : ik.stil ? "Je bent stil" : ik.sta < kost ? "Te moe" : !dichtbij ? "Te ver weg" : V.anders ?? "Kan nu niet" };
  }
  return o;
}
