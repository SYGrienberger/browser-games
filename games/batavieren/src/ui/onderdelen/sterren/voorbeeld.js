import { sterren } from "./sterren.js";

export default { toon: ({ rij }) => [rij(sterren(0), sterren(1), sterren(2), sterren(3)), rij(sterren(4, { van: 5 }))] };
