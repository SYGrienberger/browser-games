// Hinderlagen: wie je onderweg overvalt en hoe groot de kans is. Een overvaller is een willekeurige vechter
// uit het gebied waar je loopt (maakTegen), maar zwakker: hij moet je tocht spannend maken, niet stuk.
import { REGELS } from "./gevechten.js";
import { maakTegen, vrijStand } from "./vrijspel.js";

export const HINDERLAAG = {
  // [vast, per pixel op de kaart, hoogstens]
  gebied: [0.06, 0.00035, 0.35], wereld: [0.2, 0.0003, 0.5],
  hp: 0.55, kracht: -1, beloning: 0.6, xp: 0.6,      // × leven, + kracht, × de beloning en ervaring van vrij spel
  groei: 10,                                         // hoogstens met zoveel vrije overwinningen mee sterker
};

const TITEL = { woud: "Struikrover", noviomagus: "Zakkensnijder", castellum: "Verlopen soldaat" };
const INTRO = {
  woud: [["De takken naast het pad bewegen. Er is geen wind.", "\"Je geld of je leven. Ik neem ze ook allebei.\""], ["Een boomstam ligt dwars over het pad. Dat is geen toeval.", "\"Ver van huis, vriend?\""], ["Achter je knapt een tak. Voor je ook.", "\"Niet rennen. Dat maakt mij alleen maar moe.\""]],
  noviomagus: [["De steeg wordt smaller. Iemand sluit de poort achter je.", "\"Mooie spullen. Die staan mij beter.\""], ["Een bedelaar staat op, en blijkt een kop groter dan jij.", "\"De tol is alles wat je hebt.\""], ["Je hoort sandalen die precies even snel lopen als jij.", "\"Jij bent toch die Bataaf uit de arena? Laat maar eens zien.\""]],
  castellum: [["Een soldaat zonder legioen stapt de weg op. Zijn helm is van iemand anders.", "\"Tol voor de keizer. De keizer, dat ben ik.\""], ["Er ligt een kar op zijn kant. Er kreunt iemand onder. Iets te overtuigend.", "\"Eindelijk. Ik lig hier al de hele ochtend voor.\""], ["Achter de struiken klinkt het geluid van ijzer. Iemand trekt heel langzaam een zwaard.", "\"Er zit een stempel op. Dat verkoopt goed, aan de overkant.\""]],
};

// De overvaller van de hinderlaag waar je nu in zit (save.tocht.val), of van de vorige als die net voorbij is.
export function overvaller(save, gebied = save.tocht.gebied) {
  const G = REGELS[gebied], H = HINDERLAAG, nr = save.tocht.val?.nr ?? save.tocht.nr;
  const T = maakTegen(G, Math.min(H.groei, vrijStand(save, gebied).w), 5000 + nr, TITEL[gebied] ?? "Overvaller");
  const regels = INTRO[gebied] ?? INTRO.woud;
  return { ...T, vrij: undefined, intro: regels[nr % regels.length], beloning: Math.round(T.beloning * H.beloning),
    stats: { ...T.stats, hp: Math.round(T.stats.hp * H.hp), kracht: Math.max(1, T.stats.kracht + H.kracht) } };
}
