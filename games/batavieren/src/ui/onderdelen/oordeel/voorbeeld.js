import { oordeel } from "./oordeel.js";

export default { toon: () => [
  oordeel({ tekst: "Een eerlijk gevecht", kleur: "goud", punten: [{ tekst: "Hij slaat harder", sub: "10–14 schade, jij 8–12", beter: false }, { tekst: "Jij reikt verder", sub: "2 vakken, hij 1", beter: true }, { tekst: "Hij heeft een truc", sub: "Let op wat hij van plan is.", beter: null }] }),
  oordeel({ tekst: "Dit win je bijna zeker", kleur: "groen" }),
  oordeel({ tekst: "Levensgevaarlijk", kleur: "rood", punten: [{ tekst: "Wolfgang Wwwwwwwwwwwww is veel beter beschermd", beter: false }] }),
] };
