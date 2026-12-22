import { stattabel, stattabellen, bonusregel } from "./stattabel.js";

export default { toon: ({ LANG }) => [
  stattabellen(stattabel("Lichaam", [["Leven", 62, { beter: true }], ["Uithouding", 40], [LANG, "9–14", { beter: false, uitleg: "Uitleg bij hover" }]]), stattabel("Wapen: Gladius", [["Kritiek", "8%"]])),
  bonusregel("+4 leven · −1 behendigheid"), bonusregel("Rennen kost 15% minder", "kenmerk"), bonusregel("Schildbreker: slaat een schild stuk", "", { icoon: "bliksem" }), bonusregel("Alleen voor de sier", "sier")] };
