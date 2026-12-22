// De mikrij: waar je op slaat.
import { vlak } from "./tekens.js";
import { ZONES } from "../../spel/regels.js";
import { drukknop } from "../onderdelen.js";
import { el } from "../../kern/dom.js";

// Waar je op mikt: een rij met de zones (kies({ mik })); de gekozen staat aan. Onder elke zone hoeveel
// zijn pantser daar tegenhoudt van jouw wapen ("bloot" als er een gat zit), en eronder in één regel
// wat de gekozen plek doet. zet(zone, dekking, ver) met dekking en dekkingVer (tegen je schoten) uit opties() (strijd.js).
const BLOOT = 10;
export function mikRij(kies, cls = "mik") {
  const rij = vlak(cls), uitleg = vlak("mikuitleg"), blok = vlak("mikblok");
  blok.append(rij, uitleg);
  const knoppen = Object.entries(ZONES).map(([id, Z]) => {
    const b = drukknop({ klas: "mikz", stil: true, onclick: () => kies({ mik: id }),
      titel: `Mik op ${Z.naam.toLowerCase()}: ${Z.effect}${Z.mik ? `, ${Z.mik > 0 ? "+" : ""}${Math.round(Z.mik * 100)}% raak` : ""}${Z.maal !== 1 ? `, ×${Z.maal} schade` : ""} (toets Z wisselt)` },
      el("b", {}, Z.naam.toUpperCase()), el("small"));
    b.dataset.zone = id; return b;
  });
  rij.append(...knoppen);
  return {
    rij: blok,
    zet(zone, dekking = null, ver = null) {
      for (const b of knoppen) {
        const id = b.dataset.zone, d = dekking?.[id], bloot = d != null && d < BLOOT;
        b.classList.toggle("aan", id === zone); b.classList.toggle("bloot", bloot);
        b.querySelector("small").textContent = d == null ? "" : bloot ? "bloot" : `${d}%`;
      }
      const Z = ZONES[zone], d = dekking?.[zone], v = ver?.[zone];
      uitleg.textContent = Z ? `${Z.naam}: ${Z.effect}${d == null ? "" : d < BLOOT ? " · geen pantser" : ` · pantser houdt ${d}% tegen`}${v == null || d == null || Math.abs(v - d) < 5 ? "" : `, van een schot ${v}%`}` : "";
    },
  };
}
