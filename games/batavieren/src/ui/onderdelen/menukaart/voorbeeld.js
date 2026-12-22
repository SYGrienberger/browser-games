import { menukaart, menuknoppen } from "./menukaart.js";
import { instelrij } from "../instelrij/instelrij.js";
import { schakelaar } from "../schakelaar/schakelaar.js";
import { knop } from "../knop/knop.js";

export default {
  apart: true,                          // ligt over het hele beeld: ?demo&galerij=menukaart
  podium: ({ scherm, niks, LANG }) => menukaart(scherm, "MENU",
    instelrij("Geluid", schakelaar(() => true, niks)), instelrij(LANG, schakelaar(() => false, niks)),
    menuknoppen(knop("Verder", niks, { hoofd: true }), knop("Opgeven", niks, { klas: "gevaar" }))),
};
