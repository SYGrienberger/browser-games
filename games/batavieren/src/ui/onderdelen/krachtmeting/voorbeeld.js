import { krachtmeting } from "./krachtmeting.js";
import { wapenschild } from "../wapenschild/wapenschild.js";

const schild = (a, b, patroon) => wapenschild({ kleuren: [a, b], patroon });
export default { toon: () => [
  krachtmeting({ beeld: schild("#a8323a", "#e8dcc0", "zon"), naam: "De Wolven", stand: "12", sub: "67% schade" }, { beeld: schild("#3a5fa8", "#d8a83a", "ring"), naam: "Wwwwww Wolvenwww", stand: "9", sub: "50% schade" }, "Nog 3 u 20 min"),
  krachtmeting({ naam: "Links", stand: "0" }, { naam: "Rechts", stand: "45" }),
] };
