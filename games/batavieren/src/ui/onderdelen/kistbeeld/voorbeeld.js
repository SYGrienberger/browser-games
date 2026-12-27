import { kistbeeld } from "./kistbeeld.js";

export default { toon: ({ rij }) => [
  rij(kistbeeld(), kistbeeld({ kleuren: { B: "#b8323a", b: "#7a1e24", Y: "#ffe08a" } })),
  kistbeeld({ maat: "groot", schud: true }),
  kistbeeld({ maat: "groot", open: "#b06ae8" }),
] };
