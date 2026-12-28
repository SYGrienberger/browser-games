// Een handeling die niet door mag gaan (net te laat, of twee keer getikt), geeft hier gewoon null.
import { handel, Nee } from "../../kern/handel.js";

export const probeer = (soort, args) => { try { return handel(soort, args); } catch (e) { if (e instanceof Nee) return null; throw e; } };
