// Losse effecten in het beeld: zwevende tekst, vonken, vlammen, confetti, schudden, sterretjes; en de kreten bij pijn.
import { zweef, vonken, confetti, sterretjes, vlammen } from "../../ui/onderdelen.js";
import { rnd } from "../../kern/dom.js";
import { GROND } from "../../kern/podium.js";

// 20 verschillende kreten als jij geraakt wordt (public/audio/auw/1..20.mp3), nooit twee keer dezelfde achter elkaar
export const AUW = 20;
let vorigeAuw = 0;
export const auw = () => { let i; do i = 1 + rnd(AUW); while (i === vorigeAuw); vorigeAuw = i; return `auw/${i}`; };

export function maakEffecten(B) {
  const fx = (x, y, tekst, kleur) => zweef(B.ruimte.anker(x, y, { tekst: true }), 0, 0, tekst, kleur, 950);
  const spat = (x, y, kleuren, aantal, kracht) => vonken(B.ruimte.anker(x, y), 0, 0, kleuren, aantal, kracht);
  const feest = (aantal) => confetti(B.stage, B.G.thema === "hout" ? ["#5f8f3a", "#8ab04a", "#a8742a", "#c9a040"] : ["#e8b830", "#e4dcc6", "#b8323a", "#5fbf5a"], aantal);
  const schud = () => { B.stage.classList.remove("schud"); void B.stage.offsetWidth; B.stage.classList.add("schud"); };
  const rustPose = (id) => (B.g.s[id].verdedigt ? "verdedig" : B.g.s[id].sta < B.g.s[id].maxSta * 0.2 ? "uitpuffen" : "staan");
  // ben ik dat (geluid en trillen als jij geraakt wordt)?
  const benIk = (id) => B.g.s[id]?.besturing === "speler";
  Object.assign(B, { fx, vonken: spat, vlammen: (x, y, o) => vlammen(B.ruimte.anker(x, y), 0, 0, o), confetti: feest, schud, rustPose, benIk, sterretjes: (f) => sterretjes(B.ruimte.anker(f.x, GROND - 180), 0, 0) });
}
