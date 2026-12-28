import { levenshart } from "./levenshart.js";

export default { toon: ({ rij }) => [rij(levenshart({ hp: 60, max: 60 }), levenshart({ hp: 34, max: 60 }), levenshart({ hp: 9, max: 60 }), levenshart({ hp: 1240, max: 1310 }))] };
