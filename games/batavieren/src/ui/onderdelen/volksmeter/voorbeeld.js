import { volksmeter, volkskant } from "./volksmeter.js";

export default { toon: ({ LANG }) => [volksmeter({ stand: -100, naam: "de Rode Bataaf" }), volksmeter({ naam: LANG }), volksmeter({ stand: 45, van: 35, naam: "de Trouwe" }), volksmeter({ stand: -5, kansen: [-10, 10] }), volkskant(-10), volkskant(5)] };
