import { uitlegregel, hint, kopje, naamregel } from "./tekst.js";

export default { toon: () => [kopje("EEN KOPJE"), kopje("EEN GROOT KOPJE", true), uitlegregel("Een regel uitleg die gerust wat langer mag zijn, want hij breekt netjes af."), hint("Hier is niets te zien."), naamregel("Een naam boven een kaartje")] };
