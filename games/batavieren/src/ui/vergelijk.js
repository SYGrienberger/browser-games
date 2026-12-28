// De getallen van een tegenstander naast die van jou (schermen/ontmoeting.js). ▲: jij bent daar beter in.
import { tegenStrijder, bescherming } from "../spel/regels.js";
import { vechtwaarden, nrNu } from "../spel/winkel.js";
import { VAARDIGHEDEN } from "../spel/vaardigheden.js";
import { TRUCS } from "../spel/vaardigheden/trucs.js";
import { hpVan } from "../spel/tocht.js";
import { oudGedragen } from "./stats/oud.js";
import { stattabel } from "./onderdelen.js";

const pct = (v) => `${Math.round(v * 100)}%`;
const slag = (s, W) => [W.schade[0] + s.kracht * 0.5, W.schade[1] + s.kracht * 0.5].map(Math.round);
const dik = (stukken) => { const b = bescherming(stukken); return Math.round((b.snij + b.doorboor + b.stomp) / 3); };

export function vergelijk(save, V, metNaam = false) {
  const ik = vechtwaarden(save, save.aan, nrNu(save)), hij = tegenStrijder(V, { x: 0 }), ikW = ik.W, hp = hpVan(ik.hp, save.tocht.wond);
  const rij = (label, zijn, mijn, fmt = (v) => v, uitleg = "") => [label, `${fmt(zijn)}  (jij ${fmt(mijn)})`, { uitleg, beter: zijn === mijn ? null : mijn > zijn }];
  const s = slag(hij, hij.W), m = slag(ik, ikW), alle = hij.vaardigheden.filter((v) => !TRUCS[v]).map((v) => VAARDIGHEDEN[v]).filter(Boolean), toovert = alle.filter((X) => X.set === "spreuk"), kan = alle.filter((X) => X.set !== "spreuk");
  const lijst = (naam, l) => (l.length ? [[naam, l.map((X) => X.naam).join(", "), { uitleg: l.map((X) => X.uitleg).filter(Boolean).join(" ") }]] : []);
  // zijn truc: die leer je kennen in het gevecht (schermen/gevecht/animaties/truc.js); daarna staat hier wat je ertegen doet
  const T = TRUCS[hij.truc];
  return stattabel(metNaam ? V.naam : "Hij tegen jou", [
    rij("Leven", hij.hp, hp), rij("Uithouding", hij.sta, ik.sta), rij("Kracht", hij.kracht, ik.kracht, undefined, "Elke punt kracht: +0,5 schade per klap"), rij("Behendigheid", hij.beh, ik.beh, undefined, "Vaker raak en minder vaak geraakt"),
    ["Schade", `${s.join("–")}  (jij ${m.join("–")})`, { beter: s[0] + s[1] === m[0] + m[1] ? null : m[0] + m[1] > s[0] + s[1] }],
    rij("Bereik", hij.W.bereik, ikW.bereik, (v) => (v === 1 ? "1 vak" : `${v} vakken`)),
    rij("Pantser", dik(hij.stukken), dik(ik.stukken), (v) => `${v}%`, "Hoeveel van een gewone klap het gemiddeld tegenhoudt"),
    rij("Schild blokt", 1 - hij.blok, 1 - ik.blok, pct),
    ["Wapen", hij.W.naam], ...lijst("Kan", kan), ...lijst("Spreuken", toovert), ...(T ? [["Truc", save.gezien?.[`truc:${T.id}`] ? `${T.naam}. ${T.tegen}` : "Hij heeft een truc. Let op wat hij van plan is."]] : []),
  ]);
}

// De paar verschillen die het meest tellen, voor het oordeel bij de ontmoeting: [{ tekst, sub, beter }], de grootste
// eerst. Elke regel weegt mee met hoeveel het scheelt; wat bijna gelijk is, blijft weg (alle getallen: vergelijk).
export function verschillen(save, V, { naam = "Hij", hoogstens = 3 } = {}) {
  const ik = vechtwaarden(save, save.aan, nrNu(save)), hij = tegenStrijder(V, { x: 0 }), hp = hpVan(ik.hp, save.tocht.wond);
  const m = slag(ik, ik.W), z = slag(hij, hij.W), r = (a, b) => Math.log(Math.max(1, a) / Math.max(1, b)), vak = (n) => (n === 1 ? "1 vak" : `${n} vakken`);
  const L = [
    [r(hp, hij.hp), ["Jij kunt meer hebben", `${naam} kan meer hebben`], `${hij.hp} leven, jij ${hp}`],
    [r(m[0] + m[1], z[0] + z[1]), ["Jij slaat harder", `${naam} slaat harder`], `${z.join("–")} schade, jij ${m.join("–")}`],
    [(ik.W.bereik - hij.W.bereik) * 0.35, ["Jij reikt verder", `${naam} reikt verder`], `${vak(hij.W.bereik)}, jij ${ik.W.bereik}`],
    [(dik(ik.stukken) - dik(hij.stukken)) * 0.015, ["Jij bent beter beschermd", `${naam} is beter beschermd`], `houdt ${dik(hij.stukken)}% tegen, jij ${dik(ik.stukken)}%`],
    [(ik.beh - hij.beh) * 0.04, ["Jij raakt vaker", `${naam} raakt vaker`], `behendigheid ${hij.beh}, jij ${ik.beh}`],
    [r(ik.sta, hij.sta) * 0.5, ["Jij wordt minder snel moe", `${naam} wordt minder snel moe`], `${hij.sta} uithouding, jij ${ik.sta}`],
  ];
  const T = TRUCS[hij.truc], punten = L.filter(([w]) => Math.abs(w) >= 0.05).sort((a, b) => Math.abs(b[0]) - Math.abs(a[0])).slice(0, hoogstens).map(([w, t, sub]) => ({ tekst: t[w > 0 ? 0 : 1], sub, beter: w > 0 }));
  const oud = oudGedragen(save); if (oud) punten.push(oud);
  if (T) punten.push(save.gezien?.[`truc:${T.id}`] ? { tekst: T.naam, sub: T.tegen } : { tekst: `${naam} heeft een truc`, sub: "Let op wat hij van plan is." });
  return punten;
}
