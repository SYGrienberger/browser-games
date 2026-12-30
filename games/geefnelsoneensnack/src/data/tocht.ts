import { DUEL_AT, GULL_AT, TUIN_AT, WAS_AT, type Save, type TochtGoal } from '../../shared/index.ts';
import { fmt } from '../format';
import { BUILDING_NAMES } from './names';

/** Snackvontuur missions: [name, what happens when Nelson gets there, the souvenir he takes home (for a klus: what it is)]. */
export const TOCHT_TEXT: Record<string, [name: string, story: string, souvenir: string]> = {
  bank: ['De bank', 'Nelson wordt wakker op de bank. Koelkast leeg, maag rommelt. Tijd voor actie.', 'Een kussen vol kruimels'],
  hoek: ['De snackbar op de hoek', 'Eerste stop: de snackbar op de hoek. Ze kennen hem daar al bij naam.', 'Een volle stempelkaart'],
  kermis: ['De kermis', 'Op de kermis vliegen de gouden kroketten je om de oren. Pakken die handel!', 'Een suikerspin'],
  park: ['Het park', 'Lekker picknicken in het park. Maar er ritselt iets in de bosjes...', 'Een picknickkleed met vlekken'],
  plein: ['Het dorpsplein', 'Er is een eetwedstrijd op het plein. Nelson staat al vooraan voordat iemand iets kan zeggen.', 'Een blikken beker'],
  boulevard: ['De boulevard', 'Patatje aan zee. Alleen de meeuwen hebben andere plannen.', 'Een schelp met mayo'],
  volkstuin: ["Opa's volkstuintje", 'Opa vindt dat Nelson eens groente moet zien. Nelson wil vooral weten of je piepers kunt frituren.', 'Een zak eigen piepers'],
  sterrenkok: ['Bij de sterrenkok', 'Een sterrenkok laat Nelson in zijn keuken. Grote fout.', 'Een koksmuts met vetvlekken'],
  frietkot: ['Een frietkot in België', 'Over de grens bakken ze de friet twee keer. Nelson is er stil van.', 'Een puntzak met stoofvleessaus'],
  portaal: ['Door het frituurportaal', 'Nelson valt door een portaal in een wereld waar iedereen broccoli eet. Help!', 'Een gouden spruitje'],
  museum: ['Het snackmuseum', 'In het snackmuseum hangt een lege lijst met zijn naam erop. Die moet vol.', 'Een gesigneerde oorkonde'],
  frikandel: ['De Gouden Frikandel', 'Daar ligt hij, op een berg mayo: de Gouden Frikandel. Nog één keer alles geven.', 'De Gouden Frikandel'],
  // Klussen: again and again, for ingredients.
  markt: ['Marktkraam', 'Een groenteboer op de markt zoekt een hulpje. Betaalt in natura.', 'Een klus voor groente en fruit'],
  visboer: ['De visboer', 'De visboer op de boulevard heeft last van meeuwen. Nelson helpt graag, voor een zakje garnalen.', 'Een klus voor vis'],
  shoarmazaak: ['De shoarmazaak', 'Win een eetwedstrijd en de shoarmazaak trakteert.', 'Een klus voor shoarma'],
  boer: ['Bij de boer', 'De boer naast opa heeft mollen. Jaag ze weg en je krijgt wat van het land.', 'Een klus voor de boer'],
};

/** A goal mid-sentence: "Haal Nelson..." as "haal Nelson..." (names keep their capital). */
export const klein = (t: string) => t[0].toLowerCase() + t.slice(1);

/** What the goal of a mission asks, with how many. */
export function goalText(goal: TochtGoal, n: number) {
  const x = fmt(n);
  return ({
    tik: `Tik Nelson ${x} keer`,
    eet: `Eet ${x} snacks`,
    goud: `Vang ${x} gouden ${n === 1 ? 'kroket' : 'kroketten'}`,
    wasbeer: `Verjaag ${x} ${n === 1 ? 'wasbeer' : 'wasberen'}`,
    duel: `Win ${x} ${n === 1 ? 'eetwedstrijd' : 'eetwedstrijden'}`,
    meeuw: `Verjaag ${x} meeuwen`,
    oogst: `Oogst ${x} keer in je moestuin`,
    kook: `Kook ${x} gerechten in de Keuken`,
    groen: `Haal Nelson ${x} keer terug uit de Groenteverse`,
    oorkonde: `Verdien ${x} nieuwe oorkondes`,
    mol: `Jaag ${n === 1 ? 'de mollen' : `${x} keer de mollen`} uit je moestuin`,
  } satisfies Record<TochtGoal, string>)[goal];
}

/** Why a goal can't move yet (the thing it counts isn't open), or null. */
export function goalLock(s: Save, goal: TochtGoal): string | null {
  const at = (n: number, what: string) => (s.allTime < n ? `${what} komen pas vanaf ${fmt(n)} snacks ooit.` : null);
  if (goal === 'wasbeer') return at(WAS_AT, 'Wasberen');
  if (goal === 'duel') return at(DUEL_AT, 'Eetwedstrijden');
  if (goal === 'meeuw') return at(GULL_AT, 'Meeuwen');
  if (goal === 'oogst') return s.allTime < TUIN_AT ? `Je moestuin gaat open bij ${fmt(TUIN_AT)} snacks ooit.` : null;
  if (goal === 'mol') return s.allTime < TUIN_AT ? `Mollen komen pas als je moestuin open is, bij ${fmt(TUIN_AT)} snacks ooit.` : null;
  if (goal === 'groen') return s.owned.portaal ? null : `Nelson kan pas naar de Groenteverse als je een ${BUILDING_NAMES.portaal.name.toLowerCase()} hebt.`;
  return null;
}
