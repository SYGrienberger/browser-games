import { stapper } from "./stapper.js";

export default { toon: ({ niks }) => [stapper(0, 25, niks), stapper(12, 25, niks, { plus: { hoofd: true } }), stapper(25, 25, niks)] };
