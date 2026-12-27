import { el, klassen } from "../../../kern/dom.js";
import { icoon } from "../../pixel.js";

// Een grote schatkist als plaatje. kleuren: hout en beslag, { B, b, Y } (letters uit ui/pixel.js).
// open: het deksel springt eraf met licht in die kleur (0,75 tel).
// maat: "gewoon" (in een kaartje) of "groot"; schud: hij rammelt, want hij gaat bijna open.
export const kistbeeld = ({ kleuren = null, maat = "gewoon", schud = false, open = null } = {}) =>
  el("div", { className: klassen("kistbeeld", maat === "groot" && "kistgroot", schud && "kistschud", open && "kistopen"), style: open ? `--licht: ${open}` : "" },
    open ? el("div", { className: "kistdelen" }, ...["kbak", "kdeksel"].map((c) => icoon("kist", 4, { map: kleuren, cls: c }))) : icoon("kist", 4, { map: kleuren }));
