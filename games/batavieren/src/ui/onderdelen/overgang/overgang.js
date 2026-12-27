import { el } from "../../../kern/dom.js";

// Van het ene scherm naar het andere: het nieuwe scherm komt in vier stapjes uit het donker. Het houdt niets op: het
// nieuwe scherm staat er al en je kunt er meteen op tikken. main.js roept dit aan bij elke wissel (kern/schermen.js).
let nu = null;
export function overgang(ouder = document.body) {
  nu?.remove(); const e = nu = el("div", { className: "overgang" });
  e.addEventListener("animationend", () => e.remove()); ouder.append(e);
}
