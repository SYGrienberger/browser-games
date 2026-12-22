import { levelBalk } from "./levelbalk.js";
import { XP_VOOR, MAX_LEVEL } from "../../../spel/level.js";

export default { toon: ({ save }) => [levelBalk(save), levelBalk({ ...save, ervaring: XP_VOOR[MAX_LEVEL] })] };
