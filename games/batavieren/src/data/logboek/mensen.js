// Iedereen die in het logboek kan staan: id → een persoon zoals in data/mensen.js (naam, titel, stem, uiterlijk). Vanaf
// gebied 4 staan ze in data/mensen.js; hier komen je makkers en de mensen van de eerste drie gebieden erbij.
// Wie op meer plekken een andere naam heeft (Gerulf Wolfshoofd, later Gerulf), is hier één persoon. Puur.
import { WOUD, STAD, RONSELAAR, LOMPEN, bosman } from "../verhaal.js";
import { LEGER } from "../verhaal/castellum.js";
import { VERHALEN } from "../verhaal/alle.js";
import { alleTegen } from "../gebied/sjabloon.regels.js";
import { MENSEN } from "../mensen.js";
import { MAKKERS } from "../makkers.js";

const { ch, haar, baard, ...kleren } = RONSELAAR;
const BEGIN = {
  hrodulf: { ...bosman({ aan: {} }, () => ({})), titel: "Liep rond in jouw kleren", uitrusting: LOMPEN },
  ansgar: WOUD[1], lucius: WOUD[2], gerulf: WOUD[3], crispus: { naam: "Aulus Crispus", titel: "Romeinse ronselaar", ch, haar, baard, uitrusting: kleren },
  titus: STAD[0], gaius: STAD[1], varro: STAD[2], ursus: STAD[3],
  servius: LEGER[0], wulfric: LEGER[1], rufus: LEGER[3],
};
// wie nooit je tegenstander is (of pas later), heeft in data/mensen.js alleen een naam
const TITEL = { cerialis: "Stadhouder van Rome", veleda: "Zieneres van over de Rijn", calvus: "Tribuun van Rome" };
export const PERSONEN = { ...MENSEN, ...MAKKERS, ...BEGIN };
for (const id of Object.keys(TITEL)) PERSONEN[id] = { ...PERSONEN[id], titel: TITEL[id] };
// een monster heeft geen vaste plek in data/mensen.js: dat komt uit het verhaal zelf
for (const T of Object.values(VERHALEN).flatMap((V) => alleTegen(V.lijst))) if (T.monster) PERSONEN[T.monster] ??= T;

const BIJ_NAAM = new Map(Object.entries({ ...MENSEN, ...MAKKERS, ...PERSONEN }).map(([id, P]) => [P.naam, id]));
for (const [id, P] of Object.entries(MAKKERS)) BIJ_NAAM.set(P.naam, id);
export const idVan = (T) => T.monster ?? BIJ_NAAM.get(T.naam) ?? null;

// Mensen zonder eigen naam: ze praten mee in het verhaal, maar staan niet in de lijst.
export const NAAMLOOS = ["wacht", "ruiter"];
