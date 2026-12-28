// Wat er precies gebeurde, in woorden: voor het verloop linksonder (ui/hud/verloop.js, computer), de laatste regel op het
// pult (telefoon) en het venster "Het veld" (ui/hud/veld.js, B.toonVeld), dat alles per beurt bewaart.
import { BUIDEL } from "../../data/buidel.js";
import { TRUCS } from "../../spel/vaardigheden/trucs.js";
import { HULP } from "../../spel/strijd/hulp.js";
import { esc } from "../../kern/dom.js";
import { gunst, overeind } from "../../spel/strijd.js";
import { TERREINEN } from "../../data/terrein.js";
import { maakVerloop } from "../../ui/hud/verloop.js";
import { maakVeld } from "../../ui/hud/veld.js";
import { toestanden } from "../../ui/hud/tekens.js";
import { drukknop } from "../../ui/onderdelen.js";

const DOOR = { vuur: "het vuur", water: "het water", palissade: "de palen", bliksem: "de bliksem" };
function terreinRegel(e, A) {
  if (e.soort === "gunst") return `${A} pakt het brood: ${[e.hp && `+${e.hp} leven`, e.sta && `+${e.sta} uithouding`].filter(Boolean).join(", ") || "al vol"}`;
  return DOOR[e.soort] ? `${A} verliest <b>${[e.schade && `${e.schade} leven`, e.moe && `${e.moe} uithouding`].filter(Boolean).join(" en ")}</b> door ${DOOR[e.soort]}` : null;
}

const pantser = (e) => (e.gered >= 3 ? ` · pantser ${e.gered}` : "");
const MAX_BEURTEN = 60;
export function volgVerloop(B) {
  const beurten = [], kant = (x) => (x.id === B.IK ? "mij" : x.team === B.ik.team ? "wij" : "zij");
  const V = maakVeld(B.scherm, () => ({ beurten: beurten.filter((b) => b.regels.length), veld: veld(), strijders: Object.values(B.g.s).map((x) => ({ naam: x.naam, kant: kant(x), hp: x.hp, maxHp: x.maxHp, sta: x.sta, maxSta: x.maxSta, neer: !overeind(x), toestanden: toestanden(x) })) }));
  // het terrein, en naar welke kant het publiek (of het overwicht) gaat
  function veld() {
    const T = TERREINEN[B.g.terrein?.id], n = Math.round(gunst(B.g, B.ik) * 100);
    return [T && [T.naam, `${T.kort} ${T.tip}`], [B.publiek?.wie ?? "Overwicht", `${n > 0 ? `${n}% jouw kant op` : n < 0 ? `${-n}% naar de ander` : "Nog gelijk"}. Een volle meter geeft een kritieke treffer.`]].filter(Boolean);
  }
  B.toonVeld = V.wissel;
  B.nieuweBeurt = (x) => { beurten.push({ naam: x.naam, kant: kant(x), schade: 0, regels: [] }); if (beurten.length > MAX_BEURTEN) beurten.shift(); };
  B.stage.append(drukknop({ klas: "tempoknop veldknop", titel: "Het veld: wat er gebeurde en hoe iedereen ervoor staat (L)", naam: "Het veld", onclick: V.wissel }, "≡ VELD"));
  const lijst = maakVerloop(B.stage);
  const naamVan = (id) => esc(B.g.s[id]?.naam ?? "?");   // namen van andere spelers: altijd escapen (opmaak)
  // een schot: wat er vloog, en hoeveel hij er nog heeft
  function schot(e, A, C, zone) {
    const wat = B.g.s[e.wie]?.schiet?.pijl[0] ?? "schot";
    if (!e.raak) return `${A} schiet mis${e.focus ? ` · woede ${e.focus}` : ""} · nog ${e.schot.over}`;
    return `${A} ${{ schampt: "schampt", voltreffer: "treft vol" }[e.graad] ?? "raakt"} ${C}${zone}: <b>-${e.schade}</b>${e.graad === "voltreffer" ? " voltreffer!" : ""}${e.crit ? " kritiek!" : ""}${e.geblokt ? " · geblokt" : ""}${pantser(e)}${e.open ? " · open" : ""} · ${wat}, nog ${e.schot.over}`;
  }
  function regelVan(e) {
    const A = naamVan(e.wie), C = naamVan(e.doel), zone = e.zone ? ` (${e.zone})` : "";
    switch (e.type) {
      case "aanval": if (e.schot) return schot(e, A, C, zone);
        return e.raak ? `${A} ${{ schampt: "schampt", voltreffer: "treft vol" }[e.graad] ?? "raakt"} ${C}${zone}: <b>-${e.schade}</b>${e.graad === "voltreffer" ? " voltreffer!" : ""}${e.crit ? " kritiek!" : ""}${e.combo ? " · combo" : ""}${e.samen ? " · samenspel" : ""}${e.open ? " · open" : ""}${e.geblokt ? " · geblokt" : ""}${pantser(e)}` : `${A} mist ${C}${e.straf ? " · hij zag het aankomen" : ""}${e.focus ? ` · woede ${e.focus}` : ""}`;
      case "schop": return e.raak ? `${A} schopt ${C}: <b>-${e.schade}</b>${e.muur ? " · tegen de muur" : ""}` : `${A} schopt mis${e.focus ? ` · woede ${e.focus}` : ""}`;
      case "duw": { const n = Math.abs(e.naar - e.van); return n ? `${A} ${e.trek ? "wordt" : "vliegt"} ${n} ${n === 1 ? "vak" : "vakken"} ${e.trek ? "naar voren getrokken" : "achteruit"}` : null; }
      case "tegenaanval": return `<b>${A} slaat terug!</b>`;
      case "vaardigheid": return `${A}: <i>${esc(e.naam)}</i>`;
      case "lopen": { const n = Math.abs(e.naar - e.van); return n ? `${A} ${e.ren ? "rent" : "loopt"} ${n} ${n === 1 ? "vak" : "vakken"}` : null; }
      case "verdedig": return `${A} verdedigt`;
      case "rust": return `${A} rust: +${e.erbij} uithouding`;
      case "drink": return e.wat ? `${A} drinkt <i>${esc(BUIDEL[e.wat].naam)}</i>${[e.hp && `: +${e.hp} leven`, e.sta && `: +${e.sta} uithouding`].filter(Boolean).join("")}` : `${A} drinkt: +${e.hp} leven`;
      case "steen": return `${A} breekt een <b>runensteen</b>`;
      case "hulp": return `<b>${esc(e.naam)}</b>: ${esc(HULP[e.id].naam.toLowerCase())}${e.schade ? ` · ${C} <b>-${e.schade}</b>` : ""}`;
      case "offer": return `${A} geeft <b>${e.schade}</b> leven`;
      case "dek": return `${A} dekt ${C}`;
      case "opgevangen": return `<b>${A} vangt de klap voor ${C} op!</b>`;
      case "help": return `<b>${A} helpt ${C} overeind</b>`;
      case "uitdagen": return `${A} ${B.publiek ? "zweept het publiek op" : "daagt uit"}${e.erbij ? `: +${e.erbij} uithouding` : ""}`;
      case "herstel": return e.brouw ? `${A} geneest: +${e.hp} leven` : e.adem ? `${A} werd niet geraakt en komt op adem: +${e.sta} uithouding` : `${A} komt op adem: ${[e.hp && `+${e.hp} leven`, e.sta && `+${e.sta} uithouding`].filter(Boolean).join(", ")}`;
      case "moe": return e.schade ? `${A} verliest ${e.schade} uithouding` : null;
      case "verdoofd": return e.vast ? `${A} zit vast` : `${A} is verdoofd`;
      case "zwak": return `${A} is in de arm geraakt: zijn volgende klap is slapper`;
      case "mank": return `${A} is in het been geraakt: kan niet rennen`;
      case "vergiftigd": return `${A} ${{ brand: "staat in brand", bloed: "bloedt", vorst: "bevriest", vloek: "is vervloekt" }[e.soort] ?? "is vergiftigd"}`;
      case "versterkt": return `${A} ${{ focus: "ziet alles scherp: raakt vaker", combo: "heeft een combo klaar", lading: "is opgeladen: de volgende rake klap is veel harder" }[e.wat]}`;
      case "bezield": return `<b>${A} is bezield!</b> Er kan een move of spreuk komen`;
      case "stil": return `${A} kan even geen vaardigheden gebruiken`;
      case "gif": return `${A} verliest <b>${e.schade}</b> leven door ${{ brand: "het vuur", bloed: "een diepe wond", vorst: "de kou", vloek: "de vloek" }[e.soort] ?? "het gif"}`;
      case "mod": return `${A}: <i>${esc(e.tekst)}</i>`;
      case "truc": return { laadt: `${A} haalt uit …`, raak: `Zijn truc lukt: <i>${esc(TRUCS[e.id].naam)}</i>`, doorzien: `<b>${A} is doorzien!</b> Hij staat open` }[e.uit];
      case "terrein": return terreinRegel(e, A);
      case "los": return `<b>${A} hakt ${C} los!</b>`;
      case "suf": return `${A} slaat een beurt over`;
      case "pantserweg": return `${A}: ${esc(e.naam)} is kapot`;
      case "fase": return `${A}: <i>${esc(e.naam)}</i>`;
      case "ko": return `<b>${A} gaat neer!</b>`;
      default: return null;
    }
  }
  B.schrijf = (e) => {
    B.G.bijElke?.(B, e);
    if (e.gered && e.doel === B.IK) B.gered = (B.gered ?? 0) + e.gered;       // voor de uitslag (verhaal.js)
    const t = regelVan(e); if (!t) return;
    lijst?.regel(t, B.g.s[e.wie]?.team === B.ik.team ? "wij" : "zij");
    if (!beurten.length) B.nieuweBeurt(B.g.s[e.wie] ?? B.ik);
    const b = beurten.at(-1); b.regels.push(t);
    if ((e.type === "aanval" || e.type === "schop") && e.raak && B.g.s[e.doel]?.team !== B.g.s[e.wie]?.team) b.schade += e.schade;
    B.H.laatste(t); V.bij();
  };
}
