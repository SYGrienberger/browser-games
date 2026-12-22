import { waar, waren } from "./waar.js";

export default {
  toon: ({ niks, doek, LANG }) => [waren(
    waar("Framea", niks, { beeld: doek("framea", "tegel"), sub: "van jou", aan: true }),
    waar(LANG, niks, { beeld: doek("gladius", "tegel"), sub: "123456", kleur: "#4a8ad8", gekozen: true }),
    waar("Lorica", niks, { beeld: doek("lorica", "tegel"), sub: "Pantserdracht 3", duur: true }))],
};
