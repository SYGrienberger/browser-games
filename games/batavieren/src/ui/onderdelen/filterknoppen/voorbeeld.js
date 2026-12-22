import { filterknoppen } from "./filterknoppen.js";

export default { toon: ({ niks }) => [filterknoppen([{ id: "a", naam: "Alles", icoon: "kist" }, { id: "b", naam: "Wapens", icoon: "zwaard" }], "a", niks)] };
