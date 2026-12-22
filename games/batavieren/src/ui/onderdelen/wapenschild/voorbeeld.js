import { wapenschild } from "./wapenschild.js";

const kleuren = ["#a8323a", "#e8dcc0"];
export default { toon: ({ rij }) => [
  rij(...["effen", "half", "kruis", "ring", "zon"].map((patroon) => wapenschild({ kleuren, patroon }, { titel: patroon }))),
  rij(wapenschild({ kleuren: ["#3a5fa8", "#d8a83a"], patroon: "zon" }, { maat: "groot" })),
] };
