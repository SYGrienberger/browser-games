import { knop, terugKnop, overslaanKnop, linkknop, drukknop } from "./knop.js";

export default {
  toon: ({ niks, rij }) => [
    rij(knop("Gewoon", niks), knop("Hoofd", niks, { hoofd: true, icoon: "zwaard", toets: "enter" }), knop("Aan", niks, { aan: true }), knop("Uit", niks, { uit: true }), knop("", niks, { icoon: "sluit", titel: "Sluiten" })),
    rij(knop("Kaart", niks, { icoon: "kaart", stapel: true, toets: "k" }), knop("Uitrusting", niks, { icoon: "helm", stapel: true, klas: "tip" }), knop("Vechten", niks, { icoon: "zwaard", stapel: true, hoofd: true }), knop("Training", niks, { icoon: "vuist", stapel: true, aan: true })),
    knop("Over de hele breedte", niks, { icoon: "kook", sub: "met een regel eronder", klas: "vol" }),
    rij(terugKnop(niks), overslaanKnop(niks), linkknop("Een link", niks), drukknop({ klas: "knop", titel: "De basis" }, "Kaal"), knop("Weg ermee", niks, { klas: "gevaar" })),
  ],
};
