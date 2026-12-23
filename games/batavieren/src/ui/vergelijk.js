// De getallen van een tegenstander naast die van jou (schermen/ontmoeting.js). ▲: jij bent daar beter in.
import { tegenStrijder, bescherming } from "../spel/regels.js";
import { vechtwaarden } from "../spel/winkel.js";
import { VAARDIGHEDEN } from "../spel/vaardigheden.js";
import { TRUCS } from "../spel/vaardigheden/trucs.js";
import { hpVan } from "../spel/tocht.js";
import { stattabel } from "./onderdelen.js";

const pct = (v) => `${Math.round(v * 100)}%`;
const slag = (s, W) => [W.schade[0] + s.kracht * 0.5, W.schade[1] + s.kracht * 0.5].map(Math.round);
const dik = (stukken) => { const b = bescherming(stukken); return Math.round((b.snij + b.doorboor + b.stomp) / 3); };

export function vergelijk(save, V, metNaam = false) {
  const ik = vechtwaarden(save), hij = tegenStrijder(V, { x: 0 }), ikW = ik.W, hp = hpVan(ik.hp, save.tocht.wond);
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
