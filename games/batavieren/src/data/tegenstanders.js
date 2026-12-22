// Startuitrusting en -waarden van een nieuwe speler. De tegenstanders staan per gebied in
// data/verhaal.js (het verhaal) en data/vrijspel.js (vrij spel).
export const START = {
  stats: { hp: 60, sta: 60, kracht: 4, beh: 5, pantser: 0, charisma: 4 },
  uitrusting: {
    boven: { id: "tuniek", kleur: "#3f8f46", trim: "#d9b44a" }, onder: { id: "ruit", kleur: "#d9b44a" },
    schoenen: { id: "sandalen" }, wapen: { id: "steenspeer" }, schild: { id: "rond", stof: "hout", patroon: "half", kleur: "#3f8f46", kleur2: "#d9b44a" },
  },
};
