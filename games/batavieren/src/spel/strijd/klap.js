// Eén klap en alles wat eruit volgt: schade, pantser, tegenaanval, fases van een baas, duwen, knock-out.
import { clamp, OPEN, SAMEN, FOCUS, DEKKING } from "./getallen.js";
import { richting, overeind, strijders, dichtbij, schuifPubliek, gunst, samenspel, teken, afstand } from "./veld.js";
import { trefkans, meerFocus } from "./kansen.js";
import { stoor, riposteert, isGewoonte } from "./truc.js";
import { ZONES, graadVan, GRADEN, kiesZone, raaktStuk, vangtOp, ZWAK, SCHIET } from "../regels.js";
import { schadeMaal, kenmerkenVan } from "../kenmerken.js";
import { haak } from "../mods.js";
import { terreinSchade } from "./terrein.js";
import { terreinMuur } from "./terreinwerk.js";

// Schade: leven eraf, en kijk of een baas daardoor van fase wisselt (de knock-out komt apart, valt()).
export function verlies(g, hij, n, ev) {
  hij.hp = Math.max(0, hij.hp - n);
  const F = hij.fases?.[hij.fase ?? 0];
  if (F && hij.hp > 0 && hij.hp <= hij.maxHp * F.onder) {
    hij.fase = (hij.fase ?? 0) + 1;
    for (const [k, v] of Object.entries(F.stats ?? {})) hij[k] += v;
    if (F.vaardigheden) hij.vaardigheden = [...new Set([...hij.vaardigheden, ...F.vaardigheden])];
    if (F.brein) hij.brein = F.brein;
    if (F.herstel) { hij.sta = hij.maxSta; hij.afkoel = {}; }
    hij.verdoofd = false;
    ev.push({ type: "fase", wie: hij.id, naam: F.naam, tekst: F.tekst });
  }
}

// Wegduwen, niet verder dan de muur; wie tegen de muur vliegt, krijgt een tik extra.
export function duw(g, ik, hij, n, ev) {
  const van = hij.x, naar = clamp(hij.x + richting(ik) * n, 0, g.baan - (hij.grootte ?? 1)), muur = Math.abs(naar - hij.x) < n;
  hij.x = naar;
  const schade = muur ? 3 : 0;
  if (schade) verlies(g, hij, schade, ev);
  ev.push({ type: "duw", wie: hij.id, door: ik.id, van, naar, muur, schade });
  if (muur) terreinMuur(g, hij, ev);
  stoor(g, hij, ik, "schop", ev);
  valt(g, ik, hij, ev);
}

// Eén klap van ik op hij: mis, schampt, raak of voltreffer (graadVan in regels.js), waar, welk pantser, hoeveel schade, slijtage, publiek.
// o: maal (× wapenschade), kans (trefkans), W (wapenwaarden, standaard die van ik), zwaar (telt als
// zware klap), verdoof (× kans op verdoven), breek (× pantser breken), geenBlok (schild helpt niet), zone (waar),
// schot ({ over, vakken }: een schot van ver, met zoveel munitie over; W is dan die van je afstandswapen),
// soort/anim (voor het scherm), kenmerken (voor de aanpassingen van ik), tegen (dit is zelf een
// tegenaanval: daar volgt er geen op), straf (zoveel trefkans kostte het om steeds hetzelfde te doen). Geeft de gebeurtenis terug.
export function klap(g, ik, hij, ev, o) {
  // staat er een bondgenoot voor hem (dek)? Dan vangt die de eerste klap van deze beurt op
  const dekker = overeind(hij) && strijders(g).find((x) => x.dekt === hij.id && x.verdedigt && overeind(x) && dichtbij(hij, x) && x.dekBeurt !== g.log.length);
  if (dekker) { dekker.dekBeurt = g.log.length; ev.push({ type: "opgevangen", wie: dekker.id, doel: hij.id }); hij = dekker; }
  const W = o.W ?? ik.W, R = g.rnd, maal = o.maal ?? 1, zwaar = !!o.zwaar;
  const e = { type: "aanval", wie: ik.id, doel: hij.id, soort: o.anim ?? o.soort ?? "normaal", wapen: W.soort, raak: false, graad: "mis", schade: 0, crit: false, geblokt: false };
  if (o.tegen) e.tegen = true;
  if (o.schot) e.schot = o.schot;
  if (o.straf) e.straf = o.straf;
  if (!overeind(ik) || !overeind(hij)) return e;          // neergegaan (bv. door een tegenaanval): niets meer
  // waar je op mikt: de zone van je actie (niet bij een tegenaanval: die valt waar hij valt)
  const eigen = !o.tegen && ik.id === g.beurt, mik = o.zone ?? (eigen ? g.mik : null);
  const kans = clamp((o.kans ?? trefkans(g, ik, hij, "normaal")) + (ZONES[mik]?.mik ?? 0), 0.05, 0.95);
  const graad = graadVan(R(), kans), G = GRADEN[graad];
  e.graad = graad; e.raak = graad !== "mis";
  if (eigen) { if (e.raak) g.treffers++; else g.missers++; }
  if (!e.raak) {
    // mis: focus erbij, maar je staat open (na een schot alleen als hij je kan raken)
    e.focus = meerFocus(ik); if (!o.schot || afstand(ik, hij) <= hij.W.bereik) ik.open = true;
    ev.push(e);
    if (zwaar) schuifPubliek(g, ik, -6, ev, "Mis! Het publiek lacht.");
    tegenaanval(g, hij, ik, ev, o);
    return e;
  }
  // raak: de opgebouwde focus is op (de kritiekkans telt hem nog mee)
  const focus = ik.focus ?? 0; ik.focus = 0;
  if (focus) e.metFocus = focus;
  if (hij.open) e.open = true;
  hij.gestoord = true;                                    // geraakt (of geblokt): geen adem als hij verdedigt
  let s = ((W.schade[0] + R() * (W.schade[1] - W.schade[0])) * maal + ik.kracht * 0.5 * (o.schot ? SCHIET.kracht : 1)) * schadeMaal(ik, o.kenmerken ?? [], W.delen) * terreinSchade(g, ik) * (1 + (ik.brouw?.kracht ?? 0)) * (1 - (hij.brouw?.verdediging ?? 0));
  // waar valt de klap (waar je op mikte, anders toeval), en welk stuk pantser (of kleding) vangt hem op?
  e.zone = mik ?? kiesZone(R);
  if (mik) e.gemikt = true;
  const st = raaktStuk(hij.stukken, e.zone, W, R);
  s *= ZONES[e.zone].maal;
  const ruw = s;                                          // wat er op het pantser terechtkomt (slijtage)
  // het stuk houdt een deel tegen (een voltreffer gaat er half doorheen), dan de vaste pantserwaarde
  s = s * (1 - (st ? vangtOp(st, W) * (G?.pantser ?? 1) : 0)) - hij.pantser;
  const door = s > 0 ? s / ruw : 1;                       // welk deel er doorkwam: de rest hield je pantser tegen (e.gered)
  s *= (1 + 0.3 * Math.max(0, gunst(g, ik))) * (G?.maal ?? 1);
  if (e.open) s *= OPEN.schade;
  if (samenspel(g, ik, hij)) { s *= SAMEN.schade; e.samen = true; }
  if (ik.ploeg) hij.geraakt = ik.id;
  if (ik.zwak != null) { s *= ZWAK; e.zwak = true; }        // in de armen geraakt: slapper
  if (ik.lading && !o.tegen) { s *= 1 + ik.lading; e.lading = true; delete ik.lading; }   // opgeladen (een spreuk): deze ene klap
  // een schampende klap is nooit kritiek (een volle meter wacht dan op de volgende echte treffer)
  let volMeter = false;
  if (graad !== "schampt" && gunst(g, ik) >= 1) { e.crit = volMeter = true; g.publiek = teken(ik) * 50; }
  else if (R() < W.krit + focus * FOCUS.krit && graad !== "schampt") e.crit = true;
  if (e.crit) s *= 1.6;
  // een schild vangt een deel op; knotsen en bijlen slaan er beter doorheen
  if (hij.verdedigt && !o.geenBlok) { e.geblokt = true; s *= 1 - (1 - hij.blok) * (1 - W.schild); }
  if (hij.afgedekt) { delete hij.afgedekt; s *= DEKKING; e.geholpen = true; }      // je makker houdt zijn schild voor je (hulp.js)
  e.schade = Math.max(1, Math.round(s));
  if (st && !st.vast && door < 1) e.gered = Math.round(s / door - s);
  // eigenschappen van de uitrusting mogen de schade nog aanpassen (e.schade) of iets extra's doen
  haak(g, ik, "bijRaak", { e, ev, doel: hij, met: o.schot ? "afstand" : "wapen" });
  haak(g, hij, "bijGeraakt", { e, ev, aanvaller: ik });
  if (eigen && (e.crit || graad === "voltreffer")) g.hard = true;       // extra bezieling (strijd.js)
  const naVerlies = [];
  verlies(g, hij, e.schade, naVerlies);
  if (st && !st.vast) {
    // pantser slijt: ruwe schade × breek (knotsen en hamers het hardst; pantserdracht: hij.slijt).
    // Zakt het onder de helft of onder een kwart, dan deukt het zichtbaar.
    e.stuk = st.id;
    const voor = st.over / st.houdt;
    st.over = Math.max(0, st.over - ruw * W.breek * (o.breek ?? 1) * (G?.slijt ?? 1) * (hij.slijt ?? 1));
    const na = st.over / st.houdt;
    if (na > 0 && ((voor > 0.5 && na <= 0.5) || (voor > 0.25 && na <= 0.25))) e.deuk = { id: st.id, plek: st.plek, naam: st.naam, over: na };
  }
  ev.push(e, ...naVerlies);
  if (st && !st.vast && st.over <= 0) {
    hij.stukken = hij.stukken.filter((p) => p !== st);
    ev.push({ type: "pantserweg", wie: hij.id, plek: st.plek, id: st.id, naam: st.naam });
    schuifPubliek(g, ik, 8, ev, `${hij.naam} verliest zijn ${st.naam.toLowerCase()}!`);
  }
  // wat de plek doet (ZONES): een groot monster, zoals een draak, merkt daar niets van
  const klein = (hij.grootte ?? 1) === 1, Z = klein ? ZONES[e.zone] : {}, echt = !e.geblokt && graad !== "schampt" && hij.hp > 0;
  if (echt && R() < W.verdoof * (o.verdoof ?? (zwaar ? 1.5 : 1)) + (Z.verdoof ?? 0)) {
    hij.verdoofd = true; ev.push({ type: "verdoofd", wie: hij.id });
  }
  // armen: zijn volgende klap is slapper; benen: hij rent niet en is makkelijker te raken
  for (const k of ["zwak", "mank"]) if (echt && Z[k] && hij[k] == null) { hij[k] = g.log.length; ev.push({ type: k, wie: hij.id }); }
  if (volMeter) ev.push({ type: "publiek", publiek: g.publiek, delta: 0, tekst: "Kritieke treffer! Het publiek ontploft!" });
  else if (e.crit) schuifPubliek(g, ik, Math.round(e.schade * 1.6) + 10, ev, "Kritieke treffer! Het publiek ontploft!");
  else if (e.geblokt) schuifPubliek(g, hij, 4, ev, `${hij.naam} vangt de klap op!`);
  else if (graad === "schampt") schuifPubliek(g, ik, Math.round(e.schade), ev, "Geschampt! Het publiek houdt de adem in.");
  else if (graad === "voltreffer") schuifPubliek(g, ik, Math.round(e.schade * 1.8 + (zwaar ? 8 : 0)) + 4, ev, "Voltreffer! Recht tussen de naden!");
  else schuifPubliek(g, ik, Math.round(e.schade * 1.6 + (zwaar ? 8 : 0)), ev, zwaar ? "Wat een klap! Het publiek brult!" : "Raak! Het publiek juicht.");
  if (!e.geblokt) stoor(g, hij, ik, "raak", ev);
  valt(g, ik, hij, ev);
  if (e.geblokt && !o.tegen && !o.schot && riposteert(g, hij, ik)) { ev.push({ type: "truc", wie: hij.id, id: hij.truc, uit: "raak" }); slaTerug(g, hij, ik, ev, 0.9); }
  return e;
}

// Wie verdedigt en de misser kan raken, slaat meteen terug: één keer per beurt, niet als hij verdoofd
// is, en niet op een tegenaanval. Wie je aanvallen onthoudt, slaat ook zonder schild terug op een herhaling.
function tegenaanval(g, hij, ik, ev, o) {
  const kent = !!o.straf && isGewoonte(hij, "geheugen");
  if (o.tegen || !(hij.verdedigt || kent) || hij.verdoofd || !overeind(hij) || !overeind(ik) || g.klaar) return;
  if ((hij.niet ?? []).includes("normaal") || afstand(hij, ik) > hij.W.bereik || hij.tegenBeurt === g.log.length) return;
  if (kent) ev.push({ type: "truc", wie: hij.id, id: hij.truc, uit: "raak" });
  slaTerug(g, hij, ik, ev);
}
function slaTerug(g, hij, ik, ev, kans = trefkans(g, hij, ik, "normaal", null, true)) {
  hij.tegenBeurt = g.log.length;
  ev.push({ type: "tegenaanval", wie: hij.id, doel: ik.id });
  klap(g, hij, ik, ev, { soort: "normaal", maal: OPEN.tegen, kans, kenmerken: kenmerkenVan("normaal"), tegen: true });
}

// Iemand gaat neer: knock-out, en als zijn hele team ligt, is het gevecht voorbij.
export function valt(g, door, hij, ev) {
  if (hij.hp > 0 || hij.neer) return;
  hij.neer = true; hij.verdedigt = false; hij.verdoofd = false;
  const e = { type: "ko", wie: hij.id, door: door.id };
  if (!strijders(g).some((x) => x.team === hij.team && overeind(x))) { g.klaar = door.team; e.winnaar = door.team; }
  ev.push(e);
  schuifPubliek(g, door, e.winnaar ? 30 : 15, ev, e.winnaar ? `${door.naam} wint! Het publiek staat op de banken!` : `${hij.naam} gaat neer!`);
}
