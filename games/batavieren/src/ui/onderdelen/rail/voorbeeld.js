import { rail } from "./rail.js";

const LIJST = [{ id: "een", naam: "Zwaarden en messen", kort: "Zwaard", icoon: "zwaard" }, { id: "twee", naam: "Schilden", icoon: "schild" }, { id: "drie", naam: "Kisten", icoon: "kist", tip: true }];
export default { podium: ({ zones, niks }) => zones.rail.append(rail(LIJST, "een", niks)) };
