import { kaartje, kaartjes, kaartvoet, deelcode } from "./kaartje.js";
import { icoon } from "../../pixel.js";
import { chip } from "../chip/chip.js";
import { knop } from "../knop/knop.js";
import { uitlegregel } from "../tekst/tekst.js";

export default {
  toon: ({ niks, LANG }) => [kaartjes(
    kaartje({ naam: "Een missie", tekst: "Boeren vertellen over een schim in het veen.", voet: [chip("+400 + buit", "goud"), knop("Begin", niks, { hoofd: true, icoon: "zwaard" })] }),
    kaartje({ naam: LANG, tekst: "Gedaan.", klas: "gedaan", voet: [chip("Gedaan", "groen"), knop("Nog eens", niks)] }),
    kaartje({ naam: "Met een beeld", beeld: icoon("fles", 3), tekst: "Een icoon voor de naam." }),
    kaartje({ naam: "Zonder voet", inhoud: deelcode("K7QXW") }),
    kaartvoet(uitlegregel("Een losse voet"), knop("Terug", niks)))],
};
