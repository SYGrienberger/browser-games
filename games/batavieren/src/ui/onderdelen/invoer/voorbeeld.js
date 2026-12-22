import { invoer } from "./invoer.js";

export default { toon: ({ LANG }) => [invoer("CODE", "codeinvoer", { maxLength: 5 }), invoer("Leeg"), invoer("Naam", "naam", { value: LANG })] };
