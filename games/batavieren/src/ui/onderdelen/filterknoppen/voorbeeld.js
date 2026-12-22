import { filterknoppen } from "./filterknoppen.js";

export default { toon: ({ niks }) => [filterknoppen([{ id: "a", naam: "Alles", icoon: "kist" }, { id: "b", naam: "Borstpantser", kort: "Borst", icoon: "pantser" }], "a", niks)] };
