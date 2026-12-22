import { titelbord } from "./titelbord.js";

export default { toon: ({ LANG }) => [titelbord("NOVIOMAGUS · DE MARKT", "Dag 12"), titelbord("KORT"), titelbord("LANG").bij(LANG.toUpperCase(), LANG)] };
