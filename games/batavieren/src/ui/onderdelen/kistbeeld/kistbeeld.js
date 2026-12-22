import { el, klassen } from "../../../kern/dom.js";
import { icoon } from "../../pixel.js";

// Een grote schatkist als plaatje. kleuren: hout en beslag, { B, b, Y } (letters uit ui/pixel.js).
// maat: "gewoon" (in een kaartje) of "groot"; schud: hij rammelt, want hij gaat bijna open.
export const kistbeeld = ({ kleuren = null, maat = "gewoon", schud = false } = {}) =>
  el("div", { className: klassen("kistbeeld", maat === "groot" && "kistgroot", schud && "kistschud") }, icoon("kist", 4, { map: kleuren }));
