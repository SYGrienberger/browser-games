// Wat elke actie doet. Een nieuwe actie: hier een tak in ACTIES, en in opties.js wanneer het mag.
import { kostVan, schadeMaal, kenmerkenVan } from "../kenmerken.js";
import { SCHOP, AANVALLEN, REN, SCHIET } from "../regels.js";
import { richting, schuifPubliek, gunst, ruimteVoor, ruimteAchter, afstand } from "./veld.js";
import { schopkans, meerFocus, trefkans, schietkans, voorspelbaar } from "./kansen.js";
import { stoor } from "./truc.js";
import { clamp, RITME, SAMEN, LOOP, DRANK, UITDAGEN } from "./getallen.js";
import { verlies, valt, klap } from "./klap.js";
import { renNaar } from "./terrein.js";
import { terreinMuur } from "./terreinwerk.js";
import { hulp } from "./hulp.js";

// Per actie: (g, ik, hij, ev, type) → schrijft gebeurtenissen in ev.
export const ACTIES = {
  vooruit: lopen, terug: lopen,
  renvooruit: rennen, renterug: rennen,
  schop(g, ik, hij, ev) {
    ik.sta -= kostVan(ik, "schop", SCHOP.kost);
    const R = g.rnd, dir = richting(ik);
    const raak = R() < schopkans(g, ik, hij);
    const e = { type: "schop", wie: ik.id, doel: hij.id, raak, schade: 0, van: hij.x, naar: hij.x, muur: false };
    // een misse schop geeft focus, maar zet je niet open (je wapen blijft voor je)
    if (!raak) { e.focus = meerFocus(ik); ev.push(e); return; }
    if (ik.focus) { e.metFocus = ik.focus; ik.focus = 0; }
    // een schop gaat door een verdediging heen, maar duwt dan minder ver
    const duw = hij.verdedigt ? 1 : SCHOP.duw;
    const naar = clamp(hij.x + dir * duw, 0, g.baan - (hij.grootte ?? 1));
    e.muur = Math.abs(naar - hij.x) < duw;              // tegen de muur aan geschopt
    hij.x = naar; hij.verdedigt = false; hij.gestoord = true; e.naar = naar;
    e.schade = Math.max(1, Math.round((SCHOP.schade[0] + R() * (SCHOP.schade[1] - SCHOP.schade[0]) + ik.kracht * 0.25 + (e.muur ? 4 : 0)) * schadeMaal(ik, ["schop"], { stomp: 1 })));
    const na = []; verlies(g, hij, e.schade, na);
    ev.push(e, ...na);
    stoor(g, hij, ik, "schop", ev);
    if (e.muur) terreinMuur(g, hij, ev);
    schuifPubliek(g, ik, e.muur ? 12 : 6, ev, e.muur ? "Tegen de muur! Het publiek gaat uit z'n dak!" : "Wat een trap!");
    valt(g, ik, hij, ev);
  },
  aanval(g, ik, hij, ev, soort) {
    const A = AANVALLEN[soort], Z = AANVALLEN.zwaar;
    ik.sta -= kostVan(ik, soort, A.kost);
    // een combo (treffers op rij): deze klap telt als een zware, voor de prijs van wat je koos
    const combo = (ik.reeks ?? 0) >= RITME.combo;
    if (combo) ik.reeks = 0;
    const kans = trefkans(g, ik, hij, soort), straf = voorspelbaar(ik, hij, soort);
    // afwisselen: dezelfde aanval te vaak achter elkaar verveelt het publiek
    ik.zelfde = ik.vorige === soort ? (ik.zelfde ?? 1) + 1 : 1; ik.vorige = soort;
    const e = klap(g, ik, hij, ev, { soort, maal: combo ? Math.max(A.maal, Z.maal) : A.maal, kans, zwaar: combo || soort === "zwaar", kenmerken: kenmerkenVan(soort), straf });
    if (combo) { e.combo = true; if (e.raak) schuifPubliek(g, ik, 12, ev, "Combo! Het publiek gaat los!"); }
    if (ik.zelfde >= RITME.saai) schuifPubliek(g, ik, -4, ev, "Steeds hetzelfde… het publiek gaapt.");
  },
  // schieten met je afstandswapen: kost een schot uit je munitie, raak of mis
  schiet(g, ik, hij, ev) {
    const S = ik.schiet, d = afstand(ik, hij), kans = schietkans(g, ik, hij, d);
    ik.sta -= kostVan(ik, "schiet", SCHIET.kost); ik.munitie--;
    if (S.herladen) (ik.afkoel ??= {}).schiet = S.herladen + 1;
    ik.zelfde = ik.vorige === "schiet" ? (ik.zelfde ?? 1) + 1 : 1; ik.vorige = "schiet";
    klap(g, ik, hij, ev, { soort: "schiet", W: S, kans, kenmerken: kenmerkenVan("schiet"), schot: { over: ik.munitie, vakken: d } });
  },
  // verdedigen: je schild omhoog; raakt niemand je voor je weer aan de beurt bent, dan kom je op adem (doe)
  verdedig(g, ik, hij, ev) {
    ik.verdedigt = true; ik.gestoord = false;
    ev.push({ type: "verdedig", wie: ik.id });
  },
  // dekken: je zet je schrap voor een bondgenoot (zie klap); voor jezelf telt het als verdedigen
  dek(g, ik, vriend, ev) {
    ik.sta -= kostVan(ik, "dek", SAMEN.dek);
    ik.verdedigt = true; ik.gestoord = false; ik.dekt = vriend.id;
    ev.push({ type: "dek", wie: ik.id, doel: vriend.id });
    schuifPubliek(g, ik, 5, ev, `${ik.naam} gaat voor ${vriend.naam} staan!`);
  },
  // een neergeslagen bondgenoot staat weer op, naast wie hem helpt
  help(g, ik, vriend, ev) {
    ik.sta -= kostVan(ik, "help", SAMEN.help);
    const van = vriend.x;
    Object.assign(vriend, { hp: Math.round(vriend.maxHp * SAMEN.hp), sta: Math.max(vriend.sta, Math.round(vriend.maxSta * SAMEN.sta)), x: ik.x, geholpen: true, open: false, reeks: 0, focus: 0 });
    for (const k of ["neer", "zwak", "mank", "geraakt"]) delete vriend[k];
    ev.push({ type: "help", wie: ik.id, doel: vriend.id, hp: vriend.hp, van, naar: vriend.x });
    schuifPubliek(g, ik, 20, ev, `${vriend.naam} staat weer op! Het publiek springt op!`);
  },
  uitdagen(g, ik, hij, ev) {
    const e = { type: "uitdagen", wie: ik.id, erbij: 0 }, na = [];
    schuifPubliek(g, ik, UITDAGEN.meter + ik.charisma * 2 + Math.round(g.rnd() * 6), na, `${ik.naam} zweept het publiek op!`);
    // hoe harder ze juichen, hoe meer adem het je geeft
    const voor = ik.sta; ik.sta = Math.min(ik.maxSta, ik.sta + Math.round(UITDAGEN.sta + UITDAGEN.juich * Math.max(0, gunst(g, ik)))); e.erbij = ik.sta - voor;
    ev.push(e, ...na);
  },
  // een drankje: leven terug, voor een beurt; het volgende kan pas weer na DRANK.afkoel beurten
  drink(g, ik, hij, ev) {
    const hp = Math.min(ik.maxHp - ik.hp, Math.round(ik.maxHp * DRANK.deel));
    ik.hp += hp; ik.drank--; (ik.afkoel ??= {}).drink = DRANK.afkoel;
    ev.push({ type: "drink", wie: ik.id, hp });
  },
  hulp,
  // de stropop: niks (met een schild houdt hij dat wel altijd voor zich)
  niks(g, ik) { if (ik.blok < 0.75) ik.verdedigt = true; },
  rust(g, ik, hij, ev) {
    const voor = ik.sta; ik.sta = Math.min(ik.maxSta, ik.sta + 25);
    ev.push({ type: "rust", wie: ik.id, erbij: ik.sta - voor });
    schuifPubliek(g, ik, -8, ev, "Het publiek verveelt zich…");
  },
};

function lopen(g, ik, hij, ev, type) {
  const van = ik.x;
  ik.x = clamp(ik.x + (type === "vooruit" ? 1 : -1) * richting(ik), 0, g.baan - (ik.grootte ?? 1)); ik.sta -= kostVan(ik, type, LOOP);
  ev.push({ type: "lopen", wie: ik.id, van, naar: ik.x });
  if (type === "terug") schuifPubliek(g, ik, -4, ev, "Het publiek fluit: niet weglopen!");
}
// rennen: tot 3 vakken in één keer, maar niet tegen een vijand aan of door de muur
function rennen(g, ik, hij, ev, type) {
  const van = ik.x, vooruit = type === "renvooruit";
  ik.x = renNaar(g, ik, vooruit); ik.sta -= kostVan(ik, type, REN.kost);
  ev.push({ type: "lopen", wie: ik.id, van, naar: ik.x, ren: true });
  if (vooruit) schuifPubliek(g, ik, 5, ev, `${ik.naam} stormt naar voren!`);
  else schuifPubliek(g, ik, -6, ev, "Het publiek joelt: rent hij weg?");
}
