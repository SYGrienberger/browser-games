import { knop } from "../knop/knop.js";
import { wijzer } from "./wijzer.js";

export default {
  apart: true,                          // hangt boven elk scherm: ?demo&galerij=wijzer
  podium({ ui, niks }) {
    const k = knop("Op pad", niks, { hoofd: true, icoon: "kaart", stapel: true });
    ui.onder.append(k);
    wijzer({ tekst: "Dit is de weg naar je eerste uitdager. Elke reis is een gok: onderweg kan er iemand uit de struiken springen.", bij: () => k, oke: niks, uit: niks });
  },
};
