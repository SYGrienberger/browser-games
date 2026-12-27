import { overgang } from "./overgang.js";
import { knop } from "../knop/knop.js";

export default { toon: () => [knop("Speel de overgang af", () => overgang())] };
