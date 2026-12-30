import { RARITIES, rarity, BELLY_PER_ACH, KNOWN_ALL, SAUCES, SMAAK_BONUS, SYN_PCT, TAP_PCT, UITDAGING_DOEL, type Save, type Upgrade, sps } from '../../shared/index.ts';
import { KEUKEN_TAPS, ONRUST_X, ONW_BONUS, type Dish } from '../../shared/index.ts';
import { fmt } from '../format';
import type { IconName } from '../ui/Icon';
import { snackName } from './snacks';

// Display names and icons for the rules in shared/game.ts.
export interface BuildingText { icon: IconName; name: string; many: string; flavor: string }
export const BUILDING_NAMES: Record<string, BuildingText> = {
  hand: { icon: 'hand', name: 'Helpende hand', many: 'Helpende handen', flavor: 'Een extra hand die snacks naar binnen duwt.' },
  oma: { icon: 'oma', name: 'Oma', many: "Oma's", flavor: 'Blijft maar bakken, ‘want je bent zo mager’.' },
  pan: { icon: 'pan', name: 'Frituurpan', many: 'Frituurpannen', flavor: 'Staat thuis de hele dag te pruttelen.' },
  snackbar: { icon: 'snackbar', name: 'Snackbar', many: 'Snackbars', flavor: 'De snackbar om de hoek draait alleen nog voor Nelson.' },
  wagen: { icon: 'wagen', name: 'Snackwagen', many: 'Snackwagens', flavor: 'Rijdt van kermis naar kermis, met Nelson als vaste klant.' },
  muur: { icon: 'muur', name: 'Snackmuur', many: 'Snackmuren', flavor: 'Snacks uit de muur.' },
  bezorger: { icon: 'bezorger', name: 'Bezorger', many: 'Bezorgers', flavor: 'Scheurt op de scooter met een tas vol kroketten.' },
  fabriek: { icon: 'fabriek', name: 'Frikandellenfabriek', many: 'Frikandellenfabrieken', flavor: 'Draait drie ploegen. Voor één klant.' },
  raffinaderij: { icon: 'raffinaderij', name: 'Frituurvetraffinaderij', many: 'Frituurvetraffinaderijen', flavor: 'Maakt alleen nog frituurvet.' },
  portaal: { icon: 'portaal', name: 'Frituurportaal', many: 'Frituurportalen', flavor: 'Een poort naar de frituurdimensie.' },
  tijdmachine: { icon: 'tijdmachine', name: 'Tijdmachine', many: 'Tijdmachines', flavor: 'Haalt de snacks van morgen alvast op.' },
  reactor: { icon: 'reactor', name: 'Ragoutreactor', many: 'Ragoutreactoren', flavor: 'Kernfusie op kroketragout.' },
  kloon: { icon: 'kloon', name: 'Nelson-kloon', many: 'Nelson-klonen', flavor: 'Nelson voert zichzelf. Eindelijk.' },
  satelliet: { icon: 'satelliet', name: 'Frituursatelliet', many: 'Frituursatellieten', flavor: 'Bakt in een baan om de aarde en dropt de snacks per parachute.' },
  maan: { icon: 'maan', name: 'Maanfrituur', many: 'Maanfrituren', flavor: 'Weinig zwaartekracht: de frikandellen zweven vanzelf naar Nelson.' },
  vulkaan: { icon: 'vulkaan', name: 'Frituurvulkaan', many: 'Frituurvulkanen', flavor: 'Spuwt geen lava, maar kokend frituurvet.' },
  planeet: { icon: 'planeet', name: 'Frikandelplaneet', many: 'Frikandelplaneten', flavor: 'Van de kern tot de korst: frikandel.' },
  zon: { icon: 'zon', name: 'Kroketzon', many: 'Kroketzonnen', flavor: 'Brandt al vijf miljard jaar. Krokant van buiten.' },
  wormgat: { icon: 'wormgat', name: 'Wormgatbezorging', many: 'Wormgaten', flavor: 'Je snack is er al voordat je trek hebt.' },
  mayoweg: { icon: 'mayoweg', name: 'Mayoweg', many: 'Mayowegen', flavor: 'Honderd miljard sterren, allemaal met een klodder mayo.' },
  zwartgat: { icon: 'zwartgat', name: 'Zwart frietgat', many: 'Zwarte frietgaten', flavor: 'Niets ontsnapt eraan. Net als Nelsons maag.' },
  quantum: { icon: 'quantum', name: 'Quantumkroket', many: 'Quantumkroketten', flavor: 'Tegelijk op en niet op, tot Nelson kijkt.' },
  oerknal: { icon: 'oerknal', name: 'Oerknal', many: 'Oerknallen', flavor: 'Eerst was er niets. Toen een frituur.' },
  multiversum: { icon: 'multiversum', name: 'Multiversum', many: 'Multiversums', flavor: 'Oneindig veel Nelsons, en ze hebben allemaal trek.' },
  simulatie: { icon: 'simulatie', name: 'Snacksimulatie', many: 'Snacksimulaties', flavor: 'Misschien is alles een frituur in een computer. Nelson maakt het niks uit.' },
  hemel: { icon: 'hemel', name: 'Frituurhemel', many: 'Frituurhemels', flavor: 'Waar goede kroketten heen gaan.' },
  oneindig: { icon: 'oneindig', name: 'Eeuwige frituur', many: 'Eeuwige frituren', flavor: 'Het vet wordt nooit meer koud.' },
  reuzenelson: { icon: 'reuzenelson', name: 'Reuzenelson', many: 'Reuzenelsons', flavor: 'Een Nelson zo groot als het heelal. Nog steeds trek.' },
};

const TAP_NAMES = ['Sterke vingers', 'Snelle vingers', 'Vette vingers', 'Frituurvingers', 'Gouden vingers', 'Diamanten vingers', 'Kosmische vingers', 'Planeetvingers', 'Zonnevingers', 'Zwarte-gatvingers', 'Oerknalvingers'];
export const ROMAN = { 1: 'I', 5: 'II', 25: 'III', 50: 'IV', 100: 'V' } as Record<string, string>;
const SAUCE_NAMES: Record<string, string> = { mayo: 'Mayo', curry: 'Curry', pindasaus: 'Pindasaus', oorlog: 'Oorlog', truffel: 'Truffelmayo', nelsonsaus: 'Nelsonsaus' };

export interface UpgradeText { icon: IconName; name: string; desc: string; badge?: string; rarity?: string } // rarity: a building upgrade's, this run
/** Zeldzaamheid names, by RARITIES id. */
export const RARITY_TEXT: Record<string, string> = { gewoon: 'Gewoon', zeldzaam: 'Zeldzaam', episch: 'Episch', legendarisch: 'Legendarisch' };
/** `s`: the save, so a building upgrade shows its rarity this run (without one it reads as a plain ×2). */
export function upgradeText(u: Upgrade, s?: Save): UpgradeText {
  const [kind, key] = u.id.split(':');
  if (kind === 'menu') return { icon: 'snack', name: `${snackName(key)} op het menu`, desc: `+5% productie · de ${snackName(key).toLowerCase()} komt in je bakje` };
  if (kind === 'saus') {
    const k = SAUCES.find(([id]) => id === key)![1];
    return { icon: 'saus', name: SAUCE_NAMES[key], desc: `+${fmt(k * BELLY_PER_ACH * 100, 1)}% productie per oorkonde` };
  }
  if (kind === 'tap') return { icon: 'tap', name: TAP_NAMES[Number(key) - 1], desc: Number(key) <= 2 ? 'Tikken ×2' : `Elke tik +${fmt(TAP_PCT * 100, 1)}% van je productie` };
  if (kind === 'goud') return { icon: 'snack', name: GOLD_UPS[Number(key) - 1][0], desc: GOLD_UPS[Number(key) - 1][1] };
  if (kind === 'smaak') return { icon: 'saus', name: SMAAK_NAMES[key], desc: `+${fmt(SMAAK_BONUS * 100)}% productie` };
  if (kind === 'oud') return { icon: 'oliebol', name: OUDJAAR_NAMES[key], desc: `+${fmt(ONW_BONUS * 100)}% productie · alleen met Oud & Nieuw te koop` };
  if (kind === 'draak') return { icon: 'draak', name: 'Drakenei', desc: 'Er komt een Frituurdraak uit: je hulpkok. Voer hem bedorven spul in de Keuken.' };
  if (kind === 'onrust') { const [name, desc] = ONRUST_TEXT[key]; return { icon: BUILDING_NAMES.oma.icon, name, desc, badge: `×${ONRUST_X}` }; }
  if (kind === 'syn') {
    const lo = BUILDING_NAMES[key], hi = BUILDING_NAMES[u.id.split(':')[2]];
    return { icon: hi.icon, name: `${lo.many} en ${hi.many.toLowerCase()}`, desc: `${hi.many} +${fmt(SYN_PCT * 100, 1)}% per ${lo.name.toLowerCase()}`, badge: '+%' };
  }
  const b = BUILDING_NAMES[kind];
  const [rid, x] = RARITIES[(s && rarity(s, u.id)) ?? 0];
  return { icon: b.icon, name: `${b.name} ${ROMAN[key]}`, desc: `${b.many} maken ${x}× zoveel`, badge: `×${x}`, rarity: rid };
}

/** [name, how to get it, progress now (only with a save)] */
export function achievementText(id: string, s?: Save): [string, string, string?] {
  const [kind, key, n] = id.split(':');
  const x = Number(kind === 'own' ? n : key);
  const now = (v: number) => (s ? `nu ${fmt(v, 0, true)}` : undefined);
  if (kind === 'snacks') return [`${fmt(10 ** x)} snacks`, 'ooit gegeten', now(s?.allTime ?? 0)];
  if (kind === 'sps') return [`${fmt(10 ** x)} per seconde`, 'snacks per seconde', now(s ? sps(s) : 0)];
  if (kind === 'own') {
    const b = BUILDING_NAMES[key];
    return [x === 1 ? `Eerste ${b.name.toLowerCase()}` : `${x} ${b.many.toLowerCase()}`, x === 1 ? `Koop een ${b.name.toLowerCase()}` : `Heb ${x} ${b.many.toLowerCase()}`, now(s?.owned[key] ?? 0)];
  }
  if (kind === 'gold') return [x === 1 ? 'Goudzoeker' : `${x} gouden kroketten`, x === 1 ? 'Een gouden kroket gevangen' : `${x} gouden kroketten gevangen`, now(s?.caught ?? 0)];
  if (kind === 'taps') return [`${fmt(x)} tikken`, `${fmt(x)} keer op Nelson getikt`, now(s?.taps ?? 0)];
  if (kind === 'draak') return [x === 1 ? 'Uit het ei' : `Draak niveau ${x}`, x === 1 ? 'Je draak voor het eerst laten groeien' : `Je draak op niveau ${x}`, now(s?.draak ?? 0)];
  if (kind === 'uitdaging') return [CHALLENGE_TEXT[key][0], `${fmt(UITDAGING_DOEL)} snacks in een uitdaging: ${CHALLENGE_TEXT[key][1].toLowerCase()}`];
  if (kind === 'geheim') return SECRETS[key];
  if (kind === 'wasbeer') return [x === 1 ? 'Wegwezen, wasbeer!' : `${x} wasberen verjaagd`, x === 1 ? 'Een wasbeer weggejaagd voor hij bij je bakje was' : `${x} wasberen weggejaagd`, now(s?.rec.wasbeer ?? 0)];
  if (kind === 'kat') return [x === 1 ? 'Poezenvriend' : `${x} keer gespind`, x === 1 ? 'De kat bleef zijn hele tijd op Nelsons schoot liggen' : `De kat bleef ${x} keer zijn hele tijd liggen`, now(s?.rec.kat ?? 0)];
  if (kind === 'mol') return [x === 1 ? 'Mollenmepper' : `${x} keer alle mollen`, x === 1 ? 'Alle mollen in je moestuin geraakt' : `${x} keer alle mollen geraakt`, now(s?.rec.mol ?? 0)];
  if (kind === 'ufo') return [x === 1 ? 'Neergehaald!' : `${x} ufo's neergehaald`, x === 1 ? 'Een ufo uit de Groenteverse neergeschoten' : `${x} ufo's neergeschoten`, now(s?.rec.ufo ?? 0)];
  if (kind === 'zegen') return [x === 1 ? 'Eerste gebed' : `${x} zegeningen`, x === 1 ? 'Een zegening uitgesproken in de Frituurtempel' : `${x} zegeningen die lukten`, now(s?.rec.zegen ?? 0)];
  if (kind === 'relic') return x === 1 ? ['Opgegraven', 'Een relikwie gevonden', now(s?.relics.length ?? 0)] : ['Museumstuk', `Alle ${x} relikwieën gevonden`, now(s?.relics.length ?? 0)];
  if (kind === 'tree') return x === 1 ? ['Ingewijd', 'Je eerste kracht uit de Heilig vet-boom', now(s?.tree.length ?? 0)] : ['Frituurheilige', 'De hele Heilig vet-boom', now(s?.tree.length ?? 0)];
  if (kind === 'reinc') return [x === 1 ? 'Herboren' : `${x} levens`, x === 1 ? 'Nelson voor het eerst laten reïncarneren' : `Nelson ${x} keer laten reïncarneren`, now(s?.reincs ?? 0)];
  if (kind === 'lab') return key === '1' ? ['Eerste gerecht', 'Je eerste gerecht gekookt in de Keuken', now(s?.known.length ?? 0)]
    : ['Meesterkok', `${KNOWN_ALL} recepten ontdekt`, now(s?.known.length ?? 0)];
  if (kind === 'duel') return [x === 1 ? 'Gewonnen!' : `${x} eetwedstrijden gewonnen`, x === 1 ? 'Een eetwedstrijd gewonnen' : `${x} eetwedstrijden gewonnen`, now(s?.duelWins ?? 0)];
  if (kind === 'gull') return [x === 1 ? 'Wegwezen!' : `${x} meeuwen verjaagd`, x === 1 ? 'Een meeuw verjaagd' : `${x} meeuwen verjaagd`, now(s?.popped ?? 0)];
  return [x === 1 ? 'Eerste dieet' : `${x} diëten`, x === 1 ? 'Nelson op dieet gestuurd' : `${x} keer op dieet`, now(s?.detoxes ?? 0)];
}

/** Snacktempel gods: [name, the good, the bad]. Effects at full strength (the first altar). */
export const GOD_TEXT: Record<string, [string, string, string]> = {
  sint: ['Sint-Frikandel', '+15% productie', 'tikken −10%'],
  mayo: ['De Mayogodin', 'gouden kroketten 20% vaker', 'productie −5%'],
  duivel: ['De Frituurduivel', 'tikken +50%', 'productie −10%'],
  oma: ['Oergrootmoeder', 'je 5 goedkoopste gebouwen ×3', 'je 5 duurste gebouwen −10%'],
  meeuw: ['De Meeuwenkoning', 'meeuwen geven +30% terug', 'meeuwen komen 30% vaker'],
  chaos: ['Kroketchaos', 'goede gouden effecten 25% langer', 'gouden kroketten 30% korter in beeld'],
  slaap: ['De Slaapgod', 'terwijl je weg bent 2× zoveel', 'productie −5%'],
};
export const ALTARS = ['Hoofdaltaar', 'Zijaltaar', 'Kaarsje'];

/** Reïncarnatie perks, bought with Levens: [name, what it does]. */
export const LIFE_PERK_TEXT: Record<string, [string, string]> = {
  vroeg: ['Vroege vogel', 'Na een dieet of reïncarnatie 50 van de eerste 6 gebouwen'],
  oudemaag: ['Oude maag', 'Houd 10% van je magen bij een reïncarnatie, hooguit de helft van de magen die volledig tellen'],
  gouden: ['Gouden handen', 'Goede gouden kroketten pak je vanzelf (verbrande laat hij liggen)'],
  karma: ['Goed karma', '+50% productie, voor altijd'],
};

/** [name, what it does] */
export const PERK_TEXT: Record<string, [string, string]> = {
  offline: ['Doggybag', '25% terwijl je weg bent'],
  start: ['Vliegende start', 'Na een dieet 10 handen en 10 oma’s'],
  goud: ['Goudkoorts', 'Gouden kroket vaker'],
  tik: ['Vingervlug', 'Tikken +25%'],
  kroket: ['Kroketradar', 'Gouden kroket blijft 2× zo lang'],
  menu: ['Vaste klant', 'Je menu blijft na een dieet'],
  meeuw: ['Meeuwenvanger', 'Meeuwen geven 10% meer terug'],
  duel: ['Eetkampioen', 'Eetwedstrijd levert 2× zoveel op'],
  lang: ['Lange nacht', 'Tot 24 uur weg telt mee'],
  saus: ['Sauskelder', 'Gouden saus elke 9 uur in plaats van 12'],
  recept: ['Kookboek', 'Frituurvet vult 2× zo snel'],
  draak: ['Drakenei', 'Elk hapje voor je draak telt dubbel'],
  beurs: ['Beursvloer', 'Beurs open zonder snackbarniveau'],
  tier: ['Stamgast', 'Je I-upgrades blijven'],
  magen: ['Rekbare maag', 'Elke maag 6% in plaats van 5% waard'],
  vast1: ['Vaste plek', 'Eén upgrade naar keuze blijft na een dieet'],
  vast2: ['Tweede vaste plek', 'Nog een upgrade blijft na een dieet'],
  vast3: ['Derde vaste plek', 'En nog een upgrade blijft na een dieet'],
};
/** Schakelaars, by SWITCHES id: [name, what it does]. */
export const SWITCH_TEXT: Record<string, [string, string]> = {
  goud: ['Kroketslot', 'productie +50%, maar geen gouden kroketten meer'],
  gok: ['Kroketregen', 'gouden kroketten 2× zo vaak, maar productie −25%'],
};
/** Soorten gouden saus, by SAUS_SOORTEN id: [name, toast]. */
export const SAUS_TEXT: Record<string, [string, string]> = {
  gewoon: ['Gouden saus', ''],
  dubbel: ['Dubbele klodder!', 'Deze gouden saus telt dubbel'],
  goud: ['Gouden emmer!', 'Een hele emmer gouden saus'],
};

const GOLD_UPS: [string, string][] = [
  ['Geluksdag', 'Gouden kroket vaker, en 2× zo lang in beeld'],
  ['Toevalstreffer', 'Gouden kroket nog wat vaker'],
  ['Lang leve de kroket', 'Goede effecten van een gouden kroket duren 2× zo lang'],
];
const OUDJAAR_NAMES: Record<string, string> = { oliebol: 'Oliebol', appelflap: 'Appelflap', berlinerbol: 'Berlinerbol', ananasbeignet: 'Ananasbeignet', kinderchampagne: 'Kinderchampagne' };
const SMAAK_NAMES: Record<string, string> = {
  joppie: 'Joppiesaus', knoflook: 'Knoflooksaus', samurai: 'Samuraisaus', andalouse: 'Andalousesaus', piccalilly: 'Piccalilly',
  satesaus: 'Satésaus', zuurvlees: 'Zuurvlees', stoofvlees: 'Stoofvlees', uitjes: 'Uitjes', kaas: 'Gesmolten kaas', bacon: 'Bacon', speciaal: 'Speciaalsaus',
};

/** [name, what you do] */
export const CHALLENGE_TEXT: Record<string, [string, string]> = {
  geentik: ['Handen thuis', 'Tikken leveren niks op'],
  geenup: ['Zonder franje', 'Geen upgrades kopen'],
};

/** Secret oorkondes: [name, how you got it]; shown as ??? until earned. */
const SECRETS: Record<string, [string, string]> = {
  combo: ['Dubbel feest', 'Getikt tijdens een Vreetbui én Klikgekte'],
  verbrand: ['Aangebrand', '5 verbrande kroketten gepakt'],
  geduld: ['Geduld is een schone zaak', 'Een meeuw een uur laten zitten'],
  snel: ['Snelle hap', 'Een eetwedstrijd in 30 seconden gewonnen'],
  koorts: ['Koortsdroom', 'Een Vreetkoorts gehad'],
  geluk: ['Geluksvogel', 'Alle gelukskoekjes verzameld'],
  tuin: ['Groene vingers', 'Een goudknol geoogst'],
  groen: ['Terug naar de frituur', 'Nelson uit de Groenteverse gehaald'],
  mislukt: ['Dat is geen snack', '5 keer iets mislukts gebakken'],
  nul: ['Nelson pakt de pot', 'De roulette stopte op 0'],
  raak: ['Raak!', 'Op één getal gewed en gewonnen'],
  ketting: ['Kettingvreter', 'Een kroketketting van 4 schakels'],
  katweg: ['Rustig nou!', 'De kat 10 keer weggejaagd met wild getik'],
  zegenmis: ['Ongelovige', '10 zegeningen die misgingen'],
  storm: ['Stormjager', 'Alle kroketten van een kroketstorm gepakt'],
};

/** Oma-onrust upgrades, by the key after 'onrust:': [name, what it does]. */
const ONRUST_TEXT: Record<string, [string, string]> = {
  schrift: ['Oma’s receptenschrift', `Oma’s maken ${ONRUST_X}× zoveel, maar ze worden onrustig`],
  koffie: ['Sterke bak koffie', `Oma’s nog eens ${ONRUST_X}× zoveel, en nóg onrustiger`],
  breiclub: ['De breiclub', `Oma’s nog eens ${ONRUST_X}× zoveel. Ze gaan helemaal los`],
};
/** Golden kroket effects: [title, line]. */
export const GOLDEN_TEXT: Record<string, [string, string]> = {
  vreet: ['Vreetbui!', 'Even lang alles ×7.'],
  meevaller: ['Meevaller!', ''],
  klik: ['Klikgekte!', 'Even lang tikken ×777. Tikken maar!'],
  spits: ['Spits!', ''],
  regen: ['Snackregen!', 'Elke tik levert nu 10 seconden productie op.'],
  koorts: ['Vreetkoorts!', '6 seconden lang alles ×666.'],
  maagpijn: ['Maagpijn...', 'Nelson voelt zich even beroerd: productie de helft.'],
  brand: ['Brandje!', ''],
  ketting: ['Kroketketting!', ''],
  storm: ['Kroketstorm!', 'Het regent kroketten. Tik ze allemaal!'],
};
/** Running effects in the strip. */
export const BUFF_TEXT: Record<string, string> = {
  vreet: 'VREETBUI', klik: 'KLIKGEKTE', storm: 'KROKETSTORM · tik ze allemaal!', spits: 'SPITS', regen: 'SNACKREGEN', koorts: 'VREETKOORTS', maagpijn: 'MAAGPIJN', trek: 'SNACKTREK · alles ×3',
  wakker: 'WAKKER · tikken ×2', gang: 'GANGENMENU',
};
/** A gangenmenu by its number of kinds: Driegangenmenu, Viergangenmenu, Vijfgangenmenu. */
export const GANG_NAME = (n: number) => `${['', '', '', 'Drie', 'Vier', 'Vijf'][n] ?? 'Vijf'}gangenmenu`;

/** Frituurdraak auras: [name, what it does]. */
export const AURA_TEXT: Record<string, [string, string]> = {
  vuur: ['Vuuradem', 'gerechten 25% sterker'],
  koel: ['Koelbloed', 'alles in je koelkast bederft 25% trager'],
  proef: ['Proever', 'een mislukte bak geeft de helft terug'],
  schrok: ['Schrokop', 'gerechten werken 50% langer'],
  goud: ['Gouden adem', '1 op de 10 gerechten brengt een gouden kroket'],
};
/** Moestuin seeds: [name, what it does when ripe]. */
export const SEED_TEXT: Record<string, [string, string]> = {
  peterselie: ['Peterselie', 'Snel klaar. Peterselie voor je koelkast'],
  pieper: ['Pieper', 'Geeft 2 piepers en 12 minuten productie'],
  ui: ['Uitje', 'Rijp: gouden kroket 10% sneller. Geeft 2 uitjes'],
  peper: ['Pepertje', 'Rijp: tikken +20%. Geeft 2 pepertjes'],
  goudknol: ['Goudknol', 'Oogst: meteen een gouden kroket, en een goudknol'],
  tarwe: ['Tarwe', 'Geeft 3 zakken meel'],
  tomaat: ['Tomaat', 'Geeft 2 tomaten'],
  koolzaad: ['Koolzaad', 'Oogst: vult je frituurvet met 25'],
  broccoli: ['Broccoli', 'Geeft broccoli'],
  maanbloem: ['Maanbloem', 'Geeft ruimtestof'],
  zoeteaardappel: ['Zoete aardappel', 'Kruising. Geeft 2 zoete aardappels'],
  appel: ['Appelboompje', 'Kruising. Geeft 2 appels'],
  knoflook: ['Knoflook', 'Kruising. Geeft knoflooksaus'],
};
/** Koelkast ingredients, by id. */
export const INGR_TEXT: Record<string, string> = {
  meel: 'Meel', paneermeel: 'Paneermeel', friet: 'Friet', pieper: 'Pieper', mie: 'Mie', rijst: 'Rijst', zoeteaardappel: 'Zoete aardappel',
  ei: 'Ei', boter: 'Boter', ragout: 'Ragout', gehakt: 'Gehakt', kip: 'Kip', shoarma: 'Shoarma', stoofvlees: 'Stoofvlees', vis: 'Vis',
  garnalen: 'Garnalen', kaas: 'Kaas', ui: 'Uitje', tomaat: 'Tomaat', broccoli: 'Broccoli', peterselie: 'Peterselie', peper: 'Pepertje',
  goudknol: 'Goudknol', ruimtestof: 'Ruimtestof', appel: 'Appel', rozijnen: 'Rozijnen', chocoreep: 'Chocoreep', mayo: 'Mayo',
  ketchup: 'Ketchup', curry: 'Curry', pindasaus: 'Pindasaus', knoflooksaus: 'Knoflooksaus', mosterd: 'Mosterd', samurai: 'Samurai',
  appelmoes: 'Appelmoes', koelelement: 'Koelelement', groente: 'Groente', saus: 'Saus',
  spek: 'Spek', rookworst: 'Rookworst', haring: 'Haring', mosselen: 'Mosselen', paprika: 'Paprika', champignon: 'Champignon',
  augurk: 'Augurk', zuurkool: 'Zuurkool', ananas: 'Ananas', banaan: 'Banaan', stroopwafel: 'Stroopwafel', slagroom: 'Slagroom',
  pindakaas: 'Pindakaas', hagelslag: 'Hagelslag', joppie: 'Joppiesaus', bier: 'Bier', maankaas: 'Maankaas', marspieper: 'Marspieper',
};
/** Where an ingredient comes from, when it isn't the Winkel. */
export const INGR_FROM: Record<string, string> = {
  meel: `elke ${KEUKEN_TAPS} tikken, en van tarwe`, paneermeel: 'bij gouden kroketten', ragout: 'bij gouden kroketten', friet: 'van meeuwen',
  vis: 'van meeuwen', kaas: 'van de wasbeer', pieper: 'van mollen en de moestuin', ruimtestof: 'van de ufo en de maanbloem',
  chocoreep: 'bij gelukskoekjes', broccoli: 'uit de Groenteverse en de moestuin', mayo: 'bij een eetwedstrijd (een saus)',
};
/** Recipe names, by id. */
export const GERECHT_TEXT: Record<string, string> = {
  frikandel: 'Frikandel', kroket: 'Kroket', patatje: 'Patatje', kaassouffle: 'Kaassoufflé', kibbeling: 'Kibbeling', uienringen: 'Uienringen',
  gehaktbal: 'Gehaktbal', kroepoek: 'Kroepoek', poppers: 'Pittige poppers', appelbeignet: 'Appelbeignet', zakfriet: 'Zakje friet',
  groentekroket: 'Groentekroket', bitterballen: 'Bitterballen', kipnuggets: 'Kipnuggets', kipstick: 'Kipstick', loempia: 'Loempia',
  bamischijf: 'Bamischijf', nasibal: 'Nasibal', gehaktstaaf: 'Pikante gehaktstaaf', sate: 'Satéstokjes', berenklauw: 'Berenklauw',
  kaasstengels: 'Kaasstengels', garnalenkroket: 'Garnalenkroket', oliebollen: 'Oliebollen', appelflap: 'Appelflap', lekkerbekje: 'Lekkerbekje',
  kaasstick: 'Kaasstick met tomaat', zoetefriet: 'Zoete-aardappelfriet', saucijzenbroodje: 'Saucijzenbroodje', chocoreep: 'Gefrituurde chocoreep',
  speciaal: 'Frikandel speciaal', oorlog: 'Patatje oorlog', patatspeciaal: 'Patatje speciaal', stoofvleespatat: 'Patat stoofvlees',
  kapsalon: 'Kapsalon', shoarmabroodje: 'Shoarmabroodje', hamburger: 'Hamburger', kaasburger: 'Kaasburger', broodjekroket: 'Broodje kroket',
  goulashkroket: 'Goulashkroket', kaaskroket: 'Kaaskroket', kipsate: 'Kipsaté met friet', loadedfriet: 'Loaded friet', broodjebal: 'Broodje bal',
  visbak: 'Visbak', moestuinmand: 'Moestuinmand', tosti: 'Tosti', kroketxxl: 'Kroket XXL', goudenkroket: 'Gouden kroket',
  galactisch: 'Galactische frikandel', snackschotel: 'Snackschotel', frituurmand: 'Frituurmand', broccolikroket: 'Broccolikroket',
  drakenvuur: 'Drakenvuur', maanoliebol: 'Maanoliebol', nelsonburger: 'Nelsonburger',
  worstenbroodje: 'Worstenbroodje', uitsmijter: 'Uitsmijter', hollandsenieuwe: 'Hollandse nieuwe', mosselen: 'Gefrituurde mosselen',
  champignons: 'Gefrituurde champignons', gevuldepaprika: 'Gevulde paprika', augurk: 'Gefrituurde augurk', ananasbeignet: 'Ananasbeignet',
  bananenbeignet: 'Bananenbeignet', stroopwafel: 'Gefrituurde stroopwafel', apenbroodje: 'Apenbroodje', broodjehagel: 'Broodje hagel',
  roomsoesjes: 'Roomsoesjes', bierbeslagvis: 'Vis in bierbeslag', bierbeslagkip: 'Kip in bierbeslag', zuurkoolworst: 'Zuurkool met worst',
  aardappelkroketjes: 'Aardappelkroketjes', krokantekip: 'Krokante kip', poffertjes: 'Poffertjes', kaasbites: 'Kaasbites', hagelfriet: 'Friet met hagelslag',
  frikandelbroodje: 'Frikandelbroodje', schotseeieren: 'Schotse eieren', kipschnitzel: 'Kipschnitzel', schnitzel: 'Schnitzel',
  broodjeworst: 'Broodje worst', hotdog: 'Hotdog', mosselpan: 'Pannetje mosselen', zureharing: 'Zure haring', champignonkroket: 'Champignonkroket',
  gevuldechampignons: 'Gevulde champignons', kaasspekbroodje: 'Kaas-spekbroodje', bananenpannenkoek: 'Bananenpannenkoek',
  spekpannenkoek: 'Spekpannenkoek', hawaiitosti: 'Tosti Hawaï', appelbollen: 'Appelbollen', stroopwafeltoren: 'Stroopwafeltoren',
  mexicaansestaaf: 'Mexicaanse staaf', rundvleeskroket: 'Rundvleeskroket', viskroket: 'Viskroket', bamibal: 'Bamibal', nasischijf: 'Nasischijf',
  pittigegarnalen: 'Pittige garnalen', zuurkoolkroket: 'Zuurkoolkroket', bieruienringen: 'Uienringen in bierbeslag', apentosti: 'Apentosti',
  hagelslagkroket: 'Kroket met hagelslag', raretrek: 'Rare trek',
  joppiebak: 'Joppiebak', stamppot: 'Zuurkoolstamppot', broodjeharing: 'Broodje haring', mosselfriet: 'Mosselen met friet',
  fishandchips: 'Fish & chips', bamispeciaal: 'Bami speciaal', nasisate: 'Nasi met saté', pizzapunt: 'Pizzapunt', baconburger: 'Baconburger',
  kipburger: 'Kipburger', visburger: 'Visburger', vegakapsalon: 'Vega kapsalon', borrelplank: 'Borrelplank', balspeciaal: 'Bal speciaal',
  krokantekipspeciaal: 'Krokante kip speciaal', frikandelhawaii: 'Frikandel Hawaï', berlinerbol: 'Berliner bol', bananensplit: 'Bananensplit',
  appeltaart: 'Appeltaart', loempiakip: 'Loempia met kip', lekkerbekfriet: 'Lekkerbekje met friet', eierbal: 'Eierbal',
  stoofpotje: 'Stoofpotje van oma', melkwegkroket: 'Melkwegkroket',
  rijsttafel: 'Rijsttafel', zuurkoolschotel: 'Zuurkoolschotel', visschotel: 'Visschotel', kapsalonxxl: 'Kapsalon XXL',
  frikandelxxl: 'Frikandel XXL', bitterbalschaal: 'Bitterballenschaal', driedubbeleburger: 'Driedubbele burger', uitdemuur: 'Uit de muur',
  oudjaarsschaal: 'Oudjaarsschaal', patatjealles: 'Patatje alles', kipemmer: 'Kipemmer', frietberg: 'Frietberg',
  pannenkoekentaart: 'Pannenkoekentaart', omakroket: 'Oma’s geheime kroket', ufoburger: 'Ufoburger', sausfeest: 'Sausfeest',
  kroketroyale: 'Kroket royale', goudenfrikandel: 'Gouden frikandel', verjaardagstaart: 'Nelsons verjaardagstaart', kerstdiner: 'Kerstdiner',
  allesvandekaart: 'Alles van de kaart', zeevruchtentoren: 'Zeevruchtentoren', wereldburger: 'Wereldburger', vuurspuwer: 'Vuurspuwer',
  oogstfeest: 'Oogstfeest', galactischekapsalon: 'Galactische kapsalon', lievelingsbord: 'Nelsons lievelingsbord', zondagsmaal: 'Oma’s zondagsmaal',
  vispannetje: 'Vispannetje', vissoep: 'Vissoep', vijverfeest: 'Vijverfeest', boerenomelet: 'Boerenomelet', boerenburger: 'Boerenburger',
  boerenbuffet: 'Boerenbuffet', hutspot: 'Hutspot', groentetaart: 'Groentetaart', polderschotel: 'Polderschotel',
  kermispoffertjes: 'Kermispoffertjes', kermisbanaan: 'Gebakken banaan', oliebollenkraam: 'Uit de oliebollenkraam',
  maansouffle: 'Maankaassoufflé', maanburger: 'Maanburger', kraterkroket: 'Kraterkroket', rodefriet: 'Rode friet',
  marsstamppot: 'Marsstamppot', marsbuffet: 'Marsbuffet', mayobad: 'Mayobad', sauzenzee: 'Sauzenzee', melkwegmenu: 'Melkwegmenu',
};
/** Plekken (PLEKKEN; '' is home): [name, where he is, the catch]. */
export const PLEK_TEXT: Record<string, [string, string, string]> = {
  '': ['Thuis', 'in de snackbar', 'geen streekgerechten, niks extra'],
  vijver: ['De vijver', 'bij de vijver', 'meeuwen komen vaker'],
  stal: ['De stal', 'in de stal', 'de wasbeer komt vaker'],
  polder: ['De polder', 'in de polder', 'mollen komen vaker'],
  kermis: ['De kermis', 'op de kermis', 'gouden kroketten verbranden vaker'],
  maan: ['De maan', 'op de maan', 'de ufo komt vaker'],
  mars: ['Mars', 'op Mars', 'frituurvet loopt half zo snel vol'],
  mayoweg: ['De Mayoweg', 'op de Mayoweg', 'gouden kroketten komen minder vaak'],
};
/** Levensloop: what Nelson is reborn as (LIJVEN): [name, what changes]. */
export const LIJF_TEXT: Record<string, [string, string]> = {
  '': ['Gewoon Nelson', 'niks bijzonders'],
  meeuw: ['Meeuw-Nelson', 'meeuwen eten niks mee en elke meeuw geeft +10% productie, maar tikken telt de helft'],
  oma: ['Oma-Nelson', 'oma’s meteen ×8, maar ze zijn vanaf het begin zo onrustig als het maar kan'],
  draak: ['Draak-Nelson', 'gerechten 2× zo sterk, maar de winkel is dicht'],
  spook: ['Spook-Nelson', 'tikken levert niks op, maar terwijl je weg bent eet hij gewoon door'],
};
export const TIER_TEXT = ['Snel uit het vet', 'Snackbar', 'Specialiteit', 'Meesterwerk', 'Sterrenkeuken'];
/** What a breiende oma whispers about each geheim recept (in RECIPES order): the receptenboek shows one more per oma sent home. */
export const GEHEIM_HINT: Record<string, string> = {
  hagelfriet: 'Nelson strooit alles over z’n friet. Echt alles, ook wat je op je boterham doet.',
  hagelslagkroket: 'Een kroket die zich heeft verkleed als boterham met hagel.',
  raretrek: 'Tante Truus heeft rare trek: iets zuurs uit een pot, een wolk room en wat de apen op hun brood doen.',
  stoofpotje: 'Zondag bij oma: stoofvlees met friet en een uitje, en een flinke lepel van iets met appels.',
  melkwegkroket: 'Een kroket uit de ruimte, met een melkweg van room erop.',
  omakroket: 'Oma’s kroket is zoet: roomboter, slagroom en rozijnen erin. Niemand snapt waarom, iedereen wil er nog een.',
  ufoburger: 'Wat de ufo achterlaat, tussen een burger met kaas en iets zuurs.',
  sausfeest: 'Friet met zes sauzen tegelijk. Niet twee, niet drie: zes. Welke? Allemaal behalve de zoete en de pinda.',
  lievelingsbord: 'Nelsons lievelingsbord: een frikandel speciaal én een kroket, met iets gouds uit de moestuin erbij.',
  zondagsmaal: 'Oma’s zondagsmaal: stoofvlees, piepers en broccoli, appelmoes, een klont boter en rozijnen toe.',
};
const pc = (x: number) => `${fmt(Math.round(x * 100))}%`;
const mins = (ms: number) => `${Math.round(ms / 60_000)} min`;
/** What eating a dish does, as short Dutch lines: "+20% productie, 15 min". */
/** What a timed dish effect does: "+35% productie". */
export const effectText = (k: string, x: number) => ({
  prod: `+${pc(x)} productie`, tik: `+${pc(x)} tikken`, goud: `gouden kroketten ${pc(x)} sneller`, meeuw: `meeuwen eten ${pc(Math.min(1, x))} minder`,
  beest: `beestjes ${fmt(1 + 2 * Math.min(1, x), 1)}× zoveel`,
} as Record<string, string>)[k] ?? '';
export function dishText(d: Dish): string[] {
  const out = d.buffs.map(([k, x, ms]) => `${effectText(k, x)}, ${mins(ms)}`);
  if (d.tuinMin) out.push(`moestuin ${Math.round(d.tuinMin)} min verder`);
  if (d.instantSec) out.push(`${Math.round(d.instantSec / 60)} min productie`);
  if (d.vet) out.push(`+${Math.round(d.vet)} frituurvet`);
  if (d.gold) out.push('meteen een gouden kroket');
  if (d.storm) out.push('een kroketstorm');
  if (d.trek) out.push('snacktrek: 3 min alles ×3');
  if (d.regen) out.push('snackregen');
  if (d.kat) out.push('de kat komt langs');
  if (d.kalm) out.push('oma’s een uur rustig');
  if (d.klik) out.push('Klikgekte');
  return out;
}

/** The challengers in the Eetwedstrijd, in turn. */
export const RIVALS = ['Ome Henk', 'De Snackkoning', 'Mukbang Mo'];

/** Frituurvetbeurs goods: [name, unit]. */
export const GOOD_NAMES: Record<string, string> = {
  vet: 'Frituurvet', mayo: 'Mayo', piepers: 'Piepers', ragout: 'Ragout', frikandel: 'Frikandellen', kroket: 'Kroketten',
  bitterbal: 'Bitterballen', kaassouffle: 'Kaassoufflés', loempia: "Loempia's", kipcorn: 'Kipcorns',
};

/** What a boost from boosts() is called. */
export function boostName(id: string) {
  const [kind, key] = id.split(':');
  if (kind === 'saus') return `Saus: ${SAUCE_NAMES[key]}`;
  return ({
    menu: 'Snacks op het menu', magen: 'Magen (dieet)', feest: 'Feestweek', smaak: 'Sausjes', oud: 'Oud & Nieuw', geluk: 'Gelukskoekjes', kampioen: 'Koning van de week', erfenis: 'Seizoensbonus', karma: 'Goed karma (Levens)', tempel: 'Frituurtempel (Heilig vet, relikwieën)', goden: 'Snacktempel (goden)', tocht: 'Souvenirs (Snackvontuur)', schakel: 'Schakelaar', beurs: 'Beursbonus (Frituurvetbeurs)',
  } as Record<string, string>)[kind] ?? id;
}

/** Frituurtempel: the branches of the Heilig vet-boom, its nodes, the zegeningen and the relikwieën: [name, what it does]. */
export const TREE_BRANCHES: [prefix: string, name: string][] = [['p', 'Productie'], ['g', 'Gouden kroketten'], ['t', 'Tikken en beestjes'], ['z', 'Zonden']];
export const TREE_TEXT: Record<string, [string, string]> = {
  p1: ['Heilige frituur', 'productie +50%'],
  p2: ['Eeuwige walm', 'offline 2× zoveel, en 12 uur langer'],
  p3: ['Gezegende magen', '1000 magen extra tellen volledig mee'],
  p4: ['Tempelrente', 'beursbonus ×3'],
  p5: ['Hemelse honger', 'productie ×3'],
  g1: ['Gouden gloed', 'gouden kroketten 25% vaker'],
  g2: ['Lang leve goud', 'gouden effecten duren 2× zo lang'],
  g3: ['Driedubbele meevaller', 'een Meevaller levert 3× zoveel op'],
  g4: ['Vreetvuur', 'Vreetbui 2× zo sterk'],
  g5: ['Goudkoorts', '+1% productie per 5 gouden kroketten (tot +200%)'],
  t1: ['Heilige vingers', 'tikken ×2'],
  t2: ['Beestenkenner', 'beestjes leveren 5× zoveel op'],
  t3: ['Vrome tik', 'elke tik levert ook 2% van je productie'],
  t4: ['Kattenfluisteraar', 'de kat geeft +50% in plaats van +10%'],
  t5: ['Meestertikker', 'tikken ×5'],
  z1: ['Gulzigheid', 'productie ×2, maar meeuwen eten 2× zoveel'],
  z2: ['Hebzucht', 'Meevaller en Kroketketting ×3, maar een Brandje kost 3× zoveel en maagpijn duurt 3× zo lang'],
  z3: ['Luiheid', 'offline 3× zoveel, maar tikken ×0,5'],
  z4: ['Hoogmoed', 'zegeningen 2× zo sterk, maar ze gaan 1,5× zo vaak mis'],
  z5: ['Vraatzucht', 'productie ×4, maar je magen tellen maar half'],
};
export const ZEGEN_TEXT: Record<string, [string, string]> = {
  groei: ['Groeigebed', 'je hele moestuin is meteen rijp'],
  vet: ['Vette zegen', 'productie ×15, anderhalve minuut lang'],
  wonder: ['Snackwonder', 'een uur productie in één klap'],
  goud: ['Gouden regen', 'meteen een gouden kroket, en het regent kroketten'],
  tijd: ['Tijdgebed', 'alles wat nu loopt duurt 2× zo lang'],
  mirakel: ['Frituurmirakel', 'productie ×77, 77 seconden lang'],
};
/** What a zegening costs when it goes wrong. */
export const ZEGEN_MIS_TEXT: Record<string, string> = {
  groei: 'je moestuin moet opnieuw groeien, alles staat weer op nul',
  vet: 'Nelson heeft 3 minuten maagpijn',
  wonder: '15 minuten productie gaat in rook op',
  goud: 'Nelson heeft 2 minuten maagpijn',
  tijd: 'alles wat liep is meteen voorbij',
  mirakel: 'Nelson heeft 10 minuten maagpijn',
};
export const RELIC_TEXT: Record<string, [string, string]> = {
  vork: ['Gouden vork', 'tikken ×1,5'],
  pan: ['Heilige pan', 'productie +15%'],
  zout: ['Eeuwig zout', 'gouden kroketten 10% vaker'],
  mand: ['Bodemloze frietmand', 'offline 50% meer'],
  bakje: ['Oerbakje', 'beestjes leveren 2× zoveel op'],
  kroon: ['Frikandelkroon', '+3% productie per relikwie die je hebt'],
  zak: ['Patatzak der Ouden', 'geloof loopt 50% sneller vol'],
  spies: ['Spies van Sint-Frikandel', 'zegeningen gaan half zo vaak mis'],
  pot: ['Mayopot der Eeuwen', 'beursbonus ×1,5'],
};
