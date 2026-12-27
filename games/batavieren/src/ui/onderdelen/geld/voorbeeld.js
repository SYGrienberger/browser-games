import { geld, muntjes } from "./geld.js";

const metMuntjes = (save) => { const e = geld(save); muntjes(e, 60); return e; };

export default { toon: ({ save, rij }) => [rij(geld(save), geld({ ...save, goud: 0 }), geld({ ...save, goud: 1234567 }), metMuntjes(save))] };
