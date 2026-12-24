// De gebieden vanaf 4: hun verhaal staat als lijsten in data/verhaal/<id>.js. Dit loopt zo'n lijst af zoals
// data/gebied/scene.js hem afspeelt, maar houdt alleen over wat er gezegd en gekozen is.
import { ZEGT } from "../verhaal/regels.js";
import { klopt } from "../verhaal/voorwaarden.js";
import { EINDES, eindeVan } from "../verhaal/eindes.js";
import { romein, germaan } from "../makkers.js";
import { gekozen } from "../../spel/keuzes.js";
import { v, z, keuze } from "./regels.js";

// Het einde dat je kreeg. De meter kan daarna nog schuiven (iemand onderweg), je legendarische stuk niet.
export function eindeToen(save) {
  const nu = eindeVan(save), kreeg = Object.keys(EINDES).filter((e) => save.gevonden?.includes(EINDES[e].item.basis));
  return !kreeg.length || kreeg.includes(nu) ? nu : kreeg.at(-1);
}
const EINDE = { eindeGermaan: "germaan", eindeRomein: "romein", eindeMidden: "midden" };
const geldt = (als, save) => (EINDE[als.waar] ? eindeToen(save) === EINDE[als.waar] : klopt(als, save));

// b: het id van je tegenstander
export function uitScene(save, stappen, b = null) {
  const wie = (id) => (id === "b" ? b : id === "romein" ? romein(save) : id === "germaan" ? germaan(save) : id);
  return (stappen ?? []).flatMap((s) => {
    if (typeof s === "string") { const r = ZEGT.exec(s); return [r ? z(wie(r[1]), `"${r[3]}"`) : v(s)]; }
    if (s.als) return uitScene(save, geldt(s.als, save) ? s.dan : s.anders, b);
    if (s.samen) return uitScene(save, s.samen, b);
    if (s.kies) return [...keuze(save, s.kies), ...uitScene(save, s.bij?.[gekozen(save, s.kies)], b)];
    return [];
  });
}
