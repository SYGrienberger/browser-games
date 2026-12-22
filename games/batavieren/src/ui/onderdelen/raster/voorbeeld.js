import { raster } from "./raster.js";
import { kader } from "../kader/kader.js";
import { knop } from "../knop/knop.js";

export default { toon: ({ niks, LANG }) => [raster({}, kader("KRACHT", "…"), kader(LANG, "…")), raster({ smal: true }, knop("Tijgerklauw", niks), knop(LANG, niks))] };
