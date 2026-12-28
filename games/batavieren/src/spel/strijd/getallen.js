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
// Bezieling: een move (vaardigheid met een set: data/moves.js) kan pas als je balk vol is. Een beurt waarin je raak slaat of
// schiet geeft raak, met een voltreffer of een kritieke klap hard. Alle moves delen de balk en een move maakt hem leeg;
// mist hij helemaal, dan houd je mis over. kans: zoveel trefkans krijgt een move erbij. Wie een ander een move leert, begint met les.
export const BEZIELING = { vol: 5, raak: 1, hard: 2, mis: 2, kans: 0.12, les: 3 };
// verdedigen: zoveel uithouding als niemand je raakte voor je weer aan de beurt bent
export const ADEM = 10;
// samen vechten (strijder.ploeg): × schade op wie een bondgenoot net raakte; tot hoeveel vakken je een
// bondgenoot dekt of overeind helpt, wat dat kost, en met welk deel van zijn leven en uithouding hij opstaat
export const SAMEN = { schade: 1.15, bereik: 2, help: 15, dek: 8, hp: 0.3, sta: 0.4 };
// de makker die met je meeloopt, houdt zijn schild voor je (hulp.js): zoveel komt er nog door van de volgende klap
export const DEKKING = 0.25;
// een drankje: welk deel van je leven je terugkrijgt, en hoeveel beurten later het volgende kan
export const DRANK = { deel: 0.4, afkoel: 4 };
// uitdagen: zoveel schuift het publiek (en 2 per punt charisma, en een beetje geluk), en zoveel uithouding krijg je terug:
// sta altijd, en tot juich erbij als het hele publiek voor je juicht. Meer kan niet: dan worden de sterkste sets te sterk (npm run balans)
export const UITDAGEN = { meter: 10, sta: 0, juich: 4 };
