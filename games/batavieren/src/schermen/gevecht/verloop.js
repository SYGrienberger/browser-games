// Wat er precies gebeurde, in woorden, voor het verloop linksonder (ui/hud/verloop.js).
import { TRUCS } from "../../spel/vaardigheden/trucs.js";
import { HULP } from "../../spel/strijd/hulp.js";
import { esc } from "../../kern/dom.js";
import { maakVerloop } from "../../ui/hud/verloop.js";

const DOOR = { vuur: "het vuur", water: "het water", palissade: "de palen", bliksem: "de bliksem" };
function terreinRegel(e, A) {
  if (e.soort === "gunst") return `${A} pakt het brood: ${[e.hp && `+${e.hp} leven`, e.sta && `+${e.sta} uithouding`].filter(Boolean).join(", ") || "al vol"}`;
  return DOOR[e.soort] ? `${A} verliest <b>${[e.schade && `${e.schade} leven`, e.moe && `${e.moe} uithouding`].filter(Boolean).join(" en ")}</b> door ${DOOR[e.soort]}` : null;
}

export function volgVerloop(B) {
  const lijst = maakVerloop(B.stage);
  const naamVan = (id) => esc(B.g.s[id]?.naam ?? "?");   // namen van andere spelers: altijd escapen (opmaak)
  // een schot: wat er vloog, en hoeveel hij er nog heeft
  function schot(e, A, C, zone) {
    const wat = B.g.s[e.wie]?.schiet?.pijl[0] ?? "schot";
    if (!e.raak) return `${A} schiet mis${e.focus ? ` · woede ${e.focus}` : ""} · nog ${e.schot.over}`;
    return `${A} ${{ schampt: "schampt", voltreffer: "treft vol" }[e.graad] ?? "raakt"} ${C}${zone}: <b>-${e.schade}</b>${e.graad === "voltreffer" ? " voltreffer!" : ""}${e.crit ? " kritiek!" : ""}${e.geblokt ? " · geblokt" : ""}${e.open ? " · open" : ""} · ${wat}, nog ${e.schot.over}`;
  }
  function regelVan(e) {
    const A = naamVan(e.wie), C = naamVan(e.doel), zone = e.zone ? ` (${e.zone})` : "";
    switch (e.type) {
      case "aanval": if (e.schot) return schot(e, A, C, zone);
        return e.raak ? `${A} ${{ schampt: "schampt", voltreffer: "treft vol" }[e.graad] ?? "raakt"} ${C}${zone}: <b>-${e.schade}</b>${e.graad === "voltreffer" ? " voltreffer!" : ""}${e.crit ? " kritiek!" : ""}${e.combo ? " · combo" : ""}${e.samen ? " · samenspel" : ""}${e.open ? " · open" : ""}${e.geblokt ? " · geblokt" : ""}` : `${A} mist ${C}${e.straf ? " · hij zag het aankomen" : ""}${e.focus ? ` · woede ${e.focus}` : ""}`;
      case "schop": return e.raak ? `${A} schopt ${C}: <b>-${e.schade}</b>${e.muur ? " · tegen de muur" : ""}` : `${A} schopt mis${e.focus ? ` · woede ${e.focus}` : ""}`;
      case "tegenaanval": return `<b>${A} slaat terug!</b>`;
      case "vaardigheid": return `${A}: <i>${esc(e.naam)}</i>`;
      case "lopen": { const n = Math.abs(e.naar - e.van); return n ? `${A} ${e.ren ? "rent" : "loopt"} ${n} ${n === 1 ? "vak" : "vakken"}` : null; }
      case "verdedig": return `${A} verdedigt`;
      case "rust": return `${A} rust: +${e.erbij} uithouding`;
      case "drink": return `${A} drinkt: +${e.hp} leven`;
      case "hulp": return `<b>${esc(e.naam)}</b>: ${esc(HULP[e.id].naam.toLowerCase())}${e.schade ? ` · ${C} <b>-${e.schade}</b>` : ""}`;
      case "offer": return `${A} geeft <b>${e.schade}</b> leven`;
      case "dek": return `${A} dekt ${C}`;
      case "opgevangen": return `<b>${A} vangt de klap voor ${C} op!</b>`;
      case "help": return `<b>${A} helpt ${C} overeind</b>`;
      case "uitdagen": return `${A} zweept het publiek op`;
      case "herstel": return e.adem ? `${A} werd niet geraakt en komt op adem: +${e.sta} uithouding` : `${A} komt op adem: ${[e.hp && `+${e.hp} leven`, e.sta && `+${e.sta} uithouding`].filter(Boolean).join(", ")}`;
      case "moe": return e.schade ? `${A} verliest ${e.schade} uithouding` : null;
      case "verdoofd": return e.vast ? `${A} zit vast` : `${A} is verdoofd`;
      case "zwak": return `${A} is in de arm geraakt: zijn volgende klap is slapper`;
      case "mank": return `${A} is in het been geraakt: kan niet rennen`;
      case "vergiftigd": return `${A} ${{ brand: "staat in brand", bloed: "bloedt", vorst: "bevriest", vloek: "is vervloekt" }[e.soort] ?? "is vergiftigd"}`;
      case "versterkt": return `${A} ${{ focus: "ziet alles scherp: raakt vaker", combo: "heeft een combo klaar", lading: "is opgeladen: de volgende rake klap is veel harder" }[e.wat]}`;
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
  B.schrijf = (e) => { B.G.bijElke?.(B, e); const t = lijst && regelVan(e); if (t) lijst.regel(t, B.g.s[e.wie]?.team === B.ik.team ? "wij" : "zij"); };
}
