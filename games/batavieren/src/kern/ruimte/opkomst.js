// Hoe iemand het toneel op komt: niet van de rand, maar uit de struiken, de grond, de rook of de poort. Alleen beeld.
//   OPKOMST[uit] = { ding?, o?, z? (waar dat ding staat), geluid?, begin(f), kom(f, H) }      H: { x, z, loop, tween }
//   H.naarPose(f, pose, ms)
import { PX_PER_M } from "../../spel/pixel.js";
import { VOET_Y as GROND } from "./lens.js";

const ease = (t) => 1 - (1 - t) ** 3;
const diep = (f, z) => { f.vast_z = f.z = z; };
const naarVoren = (f, H, ms, van, over = 0) => Promise.all([H.loop(f, H.x, ms), H.tween(ms, (t) => { diep(f, van + (H.z - van) * t); f.grond = GROND - Math.sin(t * Math.PI) * over; })]);
const omhoog = (hoog, ms) => ({ begin: (f) => { f.grond = GROND + hoog * PX_PER_M; }, kom: (f, H) => H.tween(ms, (t) => { f.grond = GROND + hoog * PX_PER_M * (1 - ease(t)); }) });
// achter iets vandaan: pas te zien als het ding beweegt
const achter = (ding, o, z, meer = {}) => ({ ding, o, z, begin(f) { f.zicht = 0; }, async kom(f, H) { await H.wacht(meer.wacht ?? 420); diep(f, z - 0.55); f.x = H.x + (meer.opzij ?? 0); f.zicht = 1; await naarVoren(f, H, meer.ms ?? 1000, z - 0.55, meer.sprong ?? 0); }, geluid: meer.geluid, weer: meer.weer });

export const OPKOMST = {
  struik: achter("struik", { maat: 1.35 }, -1.35, { geluid: "ritsel", weer: "blad" }),
  riet: achter("riet", {}, -1.1, { geluid: "ritsel" }),
  boom: achter("boom", {}, -1.7, { opzij: 0, ms: 1300 }),
  duin: achter("bobbel", { kleur: "#d8c088", rand: "#b89a60", maat: 1.5 }, -1.8, { sprong: 70, ms: 700, geluid: "zoef" }),
  rots: achter("rolsteen", { groot: 0.75, van: 0 }, -1.9, { sprong: 80, ms: 750, geluid: "zoef" }),
  wrak: achter("boot", { wrak: true }, -1.6, { sprong: 60, ms: 1000, geluid: "blok" }),
  poort: achter("poort", {}, -4.9, { ms: 2300, wacht: 900, geluid: "juich" }),
  rook: { ding: "rook", o: { wolk: true, kleur: "#6e6878", licht: "#8a8494" }, z: 0.1, weg: true, begin(f) { f.zicht = 0; }, async kom(f, H) { await H.wacht(550); f.x = H.x; await H.tween(700, (t) => { f.zicht = t; }); } },
  // langzaam uit de mist of het donker
  mist: { begin(f) { f.zicht = 0; }, async kom(f, H) { f.x = H.x; await Promise.all([naarVoren(f, H, 2600, -4), H.tween(2000, (t) => { f.zicht = t; })]); } },
  grond: { ding: "bobbel", o: {}, z: 0, schok: true, geluid: "grom", ...omhoog(3, 2400) },
  zand: { ding: "bobbel", o: { kleur: "#d8c088", rand: "#b89a60", maat: 1.3 }, z: 0, schok: true, geluid: "grom", ...omhoog(3, 2400) },
  water: { ding: "poel", o: { kleur: "#2f6f9a", glans: "#bfe8ff", breed: 1.3 }, z: 0, geluid: "zoef", weer: "spetters", ...omhoog(1.9, 1500) },
  // iemand die lag of zat, staat op
  lag: { begin(f, H) { f.x = H.x; f.val = 1; }, async kom(f, H) { await H.tween(900, (t) => { f.val = 1 - ease(t); }); await H.naarPose(f, "staan", 200); } },
};
