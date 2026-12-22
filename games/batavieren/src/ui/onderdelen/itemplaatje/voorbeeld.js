import { itemplaatje } from "./itemplaatje.js";

export default { toon: ({ rij }) => [rij(...["tegel", "klein", "vak", "groot"].map((maat) => itemplaatje("wapen", { id: "gladius" }, { maat, snel: 0 })), itemplaatje("helm", null))] };
