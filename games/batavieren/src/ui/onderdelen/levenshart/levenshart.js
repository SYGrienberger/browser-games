import { el } from "../../../kern/dom.js";
import { icoon } from "../../pixel.js";

// Je leven: een hart met hoeveel je nog hebt, naast je geld. Onder een derde wordt het rood en klopt het hart.
// Staand is er weinig plek: dan zie je alleen wat je hebt, en loopt het vakje leeg.
export const levenshart = ({ hp, max }) => el("div", { className: `levenshart${hp < max / 3 ? " laag" : ""}`, title: `Je leven: ${hp} van de ${max}`, style: `--vol: ${Math.round((100 * hp) / max)}%` },
  icoon("hart", 2), el("b", {}, String(hp), el("small", { textContent: `/${max}` })));
