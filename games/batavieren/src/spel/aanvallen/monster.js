// Bewegingen: monsters (modellen.js vertaalt de houding naar zijn eigen lijf). Wat een sleutel betekent, staat bovenin ../aanvallen.js.
import { POSES } from "../figuur.js";

export const monster = {
  hap: { soort: "slag", raak: 0.42, stop: 0.05, vast: true, k: [
    [0.28, POSES.klap, "uit"], [0.42, { ...POSES.slag, stap: 1 }, "hard"], [0.54, { ...POSES.slag, stap: 1 }]] },
};
