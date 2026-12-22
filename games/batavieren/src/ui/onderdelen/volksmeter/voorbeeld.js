import { volksmeter } from "./volksmeter.js";

export default { toon: ({ LANG }) => [volksmeter({ stand: -100, naam: "de Rode Bataaf" }), volksmeter({ naam: LANG }), volksmeter({ stand: 45, naam: "de Trouwe" })] };
