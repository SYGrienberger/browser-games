// De getallen van de motor: wat missen, ritme, verdedigen en samenwerken opleveren.
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const LOOP = 3;               // uithouding voor één vak lopen
// focus per misser: + trefkans en + kritiekkans per punt, tot max punten
export const FOCUS = { max: 3, kans: 0.08, krit: 0.05 };
// open na een misser: de ander krijgt + trefkans en × schade; een tegenaanval slaat met maal × wapenschade
export const OPEN = { kans: 0.15, schade: 1.25, tegen: 0.8 };
// ritme: na combo treffers op rij telt je volgende aanval als zware klap (zonder extra uithouding);
// een andere aanval dan de vorige geeft wissel trefkans erbij, saai keer hetzelfde verveelt het publiek. Vanaf de derde
// keer dezelfde aanval ziet de ander hem aankomen: voorspelbaar trefkans eraf per keer, tot maxVoorspelbaar. Wie je
// aanvallen onthoudt (de truc geheugen), heeft aan één keer genoeg: dan is het meteen geheugen.
export const RITME = { combo: 3, wissel: 0.05, saai: 3, voorspelbaar: 0.08, maxVoorspelbaar: 0.24, geheugen: 0.3 };
// na een move (vaardigheden met een set: data/moves.js) moeten je andere moves zoveel beurten op adem komen. Eén move is zo
// net zo sterk als altijd, maar drie achter elkaar kan niet: anders telt elke spreuk erbij dubbel.
export const MOVERUST = 1;
// verdedigen: zoveel uithouding als niemand je raakte voor je weer aan de beurt bent
export const ADEM = 10;
// samen vechten (strijder.ploeg): × schade op wie een bondgenoot net raakte; tot hoeveel vakken je een
// bondgenoot dekt of overeind helpt, wat dat kost, en met welk deel van zijn leven en uithouding hij opstaat
export const SAMEN = { schade: 1.15, bereik: 2, help: 15, dek: 8, hp: 0.3, sta: 0.4 };
// de makker die met je meeloopt, houdt zijn schild voor je (hulp.js): zoveel komt er nog door van de volgende klap
export const DEKKING = 0.25;
// een drankje: welk deel van je leven je terugkrijgt, en hoeveel beurten later het volgende kan
export const DRANK = { deel: 0.4, afkoel: 4 };
