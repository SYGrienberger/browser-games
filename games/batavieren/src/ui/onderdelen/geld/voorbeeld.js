import { geld } from "./geld.js";

export default { toon: ({ save, rij }) => [rij(geld(save), geld({ ...save, goud: 0 }), geld({ ...save, goud: 1234567 }))] };
