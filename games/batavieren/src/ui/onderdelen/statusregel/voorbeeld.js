import { statusregel } from "./statusregel.js";

const zeg = (...a) => { const s = statusregel(); s.meld(...a); return s.el; };
export default { toon: ({ LANG }) => [zeg("Gekopieerd! Bewaar hem goed."), zeg(`Geen verbinding. ${LANG}`, true)] };
