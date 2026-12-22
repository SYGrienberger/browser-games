import { el } from "../../../kern/dom.js";
import { drukknop } from "../knop/knop.js";

// Een schuifje aan/uit. lees() geeft de stand, zet(v) verandert hem.
export function schakelaar(lees, zet, titel = "") {
  const s = drukknop({ klas: "schakel", titel, onclick: async () => { await zet(!lees()); bij(); } }, el("i"));
  s.role = "switch";
  const bij = () => { s.classList.toggle("aan", !!lees()); s.ariaChecked = String(!!lees()); };
  bij(); return s;
}
