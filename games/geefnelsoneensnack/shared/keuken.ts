// The Keuken (docs/koelkast-plan.md, docs/koelkast-recepten.md): ingredients wait in the Koelkast and spoil; you lay a
// group of them touching on the Aanrecht, and one that makes a recipe is cooked and eaten for a temporary buff; cooking
// raises the Koksniveau, which opens more recipes and a bigger Koelkast. Data and pure helpers only: game.ts applies them inside apply() and advance().

const MIN = 60_000, H = 3600_000;

/** The Aanrecht you cook on: KAST_W x KAST_W places, row by row. Only cooking puts things there, so the save has none. */
export const KAST_W = 5;
// Versheid: 1 is fresh, 0 is bedorven (it stays until you throw it out). Away (no action for AWAY_MS) it spoils at
// AWAY_SPOIL of its pace. The whole Koelkast at once: KOEL_X for every Koelelement in it, ROT_X while anything in it is
// under NEAR_ROT (one rotten apple).
export const AWAY_SPOIL = 0.25, KOEL_X = 0.75, ROT_X = 1.5, NEAR_ROT = 0.25;
/** What lies in the Koelkast: [ingredient, versheid 0..1]. */
export type Cell = [id: string, vers: number];

export type Tag = 'basis' | 'vlees' | 'vis' | 'zuivel' | 'groente' | 'saus' | 'extra' | 'zoet' | 'tool';
/** Every ingredient: how long it keeps at full pace (ms; Infinity never spoils) and its kind. */
export const INGR: Record<string, { ms: number; tag: Tag }> = {
  meel: { ms: 24 * H, tag: 'basis' }, paneermeel: { ms: 24 * H, tag: 'basis' }, friet: { ms: 1 * H, tag: 'basis' },
  pieper: { ms: 12 * H, tag: 'basis' }, mie: { ms: 24 * H, tag: 'basis' }, rijst: { ms: 24 * H, tag: 'basis' },
  zoeteaardappel: { ms: 12 * H, tag: 'basis' }, ei: { ms: 8 * H, tag: 'basis' }, boter: { ms: 12 * H, tag: 'zuivel' },
  ragout: { ms: 3 * H, tag: 'vlees' }, gehakt: { ms: 2 * H, tag: 'vlees' }, kip: { ms: 2 * H, tag: 'vlees' },
  shoarma: { ms: 2 * H, tag: 'vlees' }, stoofvlees: { ms: 3 * H, tag: 'vlees' },
  vis: { ms: 1 * H, tag: 'vis' }, garnalen: { ms: 1 * H, tag: 'vis' }, kaas: { ms: 6 * H, tag: 'zuivel' },
  ui: { ms: 8 * H, tag: 'groente' }, tomaat: { ms: 4 * H, tag: 'groente' }, broccoli: { ms: 4 * H, tag: 'groente' },
  peterselie: { ms: 2 * H, tag: 'groente' }, peper: { ms: 8 * H, tag: 'extra' }, goudknol: { ms: 48 * H, tag: 'extra' },
  ruimtestof: { ms: 72 * H, tag: 'extra' }, appel: { ms: 12 * H, tag: 'zoet' }, rozijnen: { ms: 48 * H, tag: 'zoet' },
  chocoreep: { ms: 48 * H, tag: 'zoet' },
  mayo: { ms: 12 * H, tag: 'saus' }, ketchup: { ms: 12 * H, tag: 'saus' }, curry: { ms: 12 * H, tag: 'saus' },
  pindasaus: { ms: 12 * H, tag: 'saus' }, knoflooksaus: { ms: 12 * H, tag: 'saus' }, mosterd: { ms: 12 * H, tag: 'saus' },
  samurai: { ms: 12 * H, tag: 'saus' }, appelmoes: { ms: 12 * H, tag: 'saus' },
  koelelement: { ms: Infinity, tag: 'tool' },
  // Added with the second batch of recipes: all from the Winkel's rotating offers.
  spek: { ms: 3 * H, tag: 'vlees' }, rookworst: { ms: 6 * H, tag: 'vlees' }, haring: { ms: 1 * H, tag: 'vis' }, mosselen: { ms: 1 * H, tag: 'vis' },
  paprika: { ms: 6 * H, tag: 'groente' }, champignon: { ms: 4 * H, tag: 'groente' }, augurk: { ms: 48 * H, tag: 'groente' },
  zuurkool: { ms: 24 * H, tag: 'groente' }, ananas: { ms: 12 * H, tag: 'zoet' }, banaan: { ms: 8 * H, tag: 'zoet' },
  stroopwafel: { ms: 72 * H, tag: 'zoet' }, slagroom: { ms: 4 * H, tag: 'zuivel' }, pindakaas: { ms: 72 * H, tag: 'zoet' },
  hagelslag: { ms: 72 * H, tag: 'zoet' }, joppie: { ms: 12 * H, tag: 'saus' }, bier: { ms: 48 * H, tag: 'basis' },
  // From the plekken in space only (RUIMTE)
  maankaas: { ms: 48 * H, tag: 'zuivel' }, marspieper: { ms: 24 * H, tag: 'basis' },
};
export const INGR_IDS = Object.keys(INGR);
export const SAUZEN = INGR_IDS.filter((id) => INGR[id].tag === 'saus');
/** "Groente" in a recipe: any of these. */
export const GROENTE = ['tomaat', 'broccoli', 'ui', 'peterselie']; // in this order: ui and peterselie are also extras
/** Ingredients that may touch a dish without being in its recipe (at most MAX_EXTRAS): each adds something. */
export const EXTRAS = ['ui', 'peper', 'peterselie', 'kaas', 'goudknol', 'ruimtestof'];
export const MAX_EXTRAS = 2, MAX_COOK = 8;
/** The Koelkast holds any number of ingredients, but at most kastMax of each: more of it (a drop or a purchase) doesn't
 * fit. KAST_MAX of a basic (ALTIJD), only KAST_ZELDZAAM of anything else: no hoarding the specific ones, so a heavy recipe
 * takes collecting. (8 of the basics too slowed the week's smart player: its draak grows on rotten friet.) */
export const KAST_MAX = 20, KAST_ZELDZAAM = 8;
export const kastMax = (id: string) => (ALTIJD.some(([x]) => x === id) ? KAST_MAX : KAST_ZELDZAAM);

/** What a buff does. Productie, tikken: +x. Goud: golden kroketten come x sooner, their effects last x longer. Meeuwen:
 * they eat x less. Beest: critters pay 1 + 2x, the wasbeer steals nothing. Instant ones: tuin (minutes of growth for every
 * plant), instant (seconds of production), vet (frituurvet). */
export type Kind = 'prod' | 'tik' | 'goud' | 'meeuw' | 'beest' | 'tuin' | 'instant' | 'vet';
export const TIMED: Kind[] = ['prod', 'tik', 'goud', 'meeuw', 'beest'];
/** The five tiers: [Koksniveau, vet, kookpunten, buff length]. */
// Dishes are strong and last long, the heavy ones the most; what makes them hard is getting the ingredients (kastMax, the
// Winkel's WINKEL_MAX and prices, PLEK_TAPS). Before: 2/3 of these strengths and lengths, caps 1.5 and 3; but the light
// tiers' productie and tikken only went up by 1.25x (at 1.5x the week's smart player reached a 6th reïncarnatie on day 7).
export const TIERS: [level: number, vet: number, kp: number, ms: number][] = [[1, 10, 2, 15 * MIN], [3, 20, 5, 22.5 * MIN], [5, 30, 10, 30 * MIN], [8, 50, 20, 45 * MIN], [10, 70, 30, 60 * MIN]];
export const STRENGTH: Record<Kind, number[]> = {
  prod: [0.25, 0.45, 0.9, 1.5, 2], tik: [0.4, 0.75, 1.5, 2.4, 3.3], goud: [0.15, 0.3, 0.45, 0.6, 0.7], meeuw: [0.4, 0.75, 1, 1, 1], beest: [0.4, 0.75, 1, 1, 1],
  tuin: [25, 45, 90, 180, 270], instant: [450, 900, 1800, 5400, 8100], vet: [15, 30, 50, 100, 150],
};
/** All dish buffs of one kind together go no higher than this. */
export const CAP: Record<string, number> = { prod: 2.5, tik: 5, goud: 0.7, meeuw: 1, beest: 1 };
/** A group that isn't a recipe: it costs MISLUKT_VET, the ingredients are gone, Nelson eats it anyway (MISLUKT_SEC). */
export const MISLUKT_VET = 10, MISLUKT_SEC = 60, MISLUKT_KP = 1;
/**
 * Volle maag: a dish that brings production at once (instant, a mislukte bak) brings half as much for each one eaten in
 * the VOL_MS before it, and the same, counted apart, for one that brings frituurvet. Without it cheap Winkel ingredients
 * cooked into Kroepoek, with a Gefrituurde chocoreep refilling the pan, paid back ten times over, without end.
 */
export const VOL_MS = 3600_000;
/** Frituurvet a Gefrituurde chocoreep brings (before Volle maag). */
export const CHOCO_VET = 50;

export type Special = 'gold' | 'storm' | 'trek' | 'regen' | 'kat' | 'klik' | 'mand' | 'schotel' | 'long' | 'uur' | 'nelson' | 'vol' | 'oma';
/** `geheim`: a secret recipe, shown in the receptenboek as ??? without any of its ingredients. `plek`: a streekgerecht,
 * cooked only while Nelson is there (PLEKKEN). */
export interface Recipe { id: string; tier: number; needs: string[]; kind: Kind; also?: Kind; saus?: boolean; special?: Special; geheim?: boolean; plek?: string }
const r = (id: string, tier: number, needs: string[], kind: Kind, o: Partial<Recipe> = {}): Recipe => ({ id, tier, needs, kind, ...o });
/** The recipes. `needs`: ingredients, or 'groente' / 'saus' for any of them. `saus`: one more sauce may touch it. */
export const RECIPES: Recipe[] = [
  r('frikandel', 0, ['gehakt', 'meel'], 'prod', { saus: true }),
  r('kroket', 0, ['ragout', 'paneermeel'], 'goud', { saus: true }),
  r('patatje', 0, ['friet', 'saus'], 'prod'),
  r('kaassouffle', 0, ['kaas', 'meel'], 'beest', { saus: true }),
  r('kibbeling', 0, ['vis', 'meel'], 'meeuw', { saus: true }),
  r('uienringen', 0, ['ui', 'meel'], 'tuin', { saus: true }),
  r('gehaktbal', 0, ['gehakt', 'paneermeel'], 'prod', { saus: true }),
  r('kroepoek', 0, ['garnalen', 'meel'], 'instant'),
  r('poppers', 0, ['peper', 'kaas'], 'tik'),
  r('appelbeignet', 0, ['appel', 'meel'], 'beest', { special: 'kat' }),
  r('zakfriet', 0, ['friet', 'friet'], 'vet', { saus: true }),
  r('groentekroket', 0, ['groente', 'paneermeel'], 'tuin', { saus: true }),

  r('bitterballen', 1, ['ragout', 'paneermeel', 'mosterd'], 'goud'),
  r('kipnuggets', 1, ['kip', 'paneermeel', 'meel'], 'prod', { saus: true }),
  r('kipstick', 1, ['kip', 'paneermeel', 'peper'], 'tik', { saus: true }),
  r('loempia', 1, ['groente', 'mie', 'meel'], 'tuin', { saus: true }),
  r('bamischijf', 1, ['mie', 'paneermeel', 'ui'], 'prod', { saus: true }),
  r('nasibal', 1, ['rijst', 'paneermeel', 'peper'], 'tik', { saus: true }),
  r('gehaktstaaf', 1, ['gehakt', 'peper', 'meel'], 'tik', { saus: true }),
  r('sate', 1, ['kip', 'pindasaus', 'ui'], 'prod', { also: 'goud' }),
  r('berenklauw', 1, ['gehakt', 'ui', 'pindasaus'], 'tik', { special: 'regen' }),
  r('kaasstengels', 1, ['kaas', 'meel', 'meel'], 'beest', { saus: true }),
  r('garnalenkroket', 1, ['garnalen', 'ragout', 'paneermeel'], 'meeuw', { saus: true }),
  r('oliebollen', 1, ['meel', 'ei', 'rozijnen'], 'instant'),
  r('appelflap', 1, ['appel', 'meel', 'boter'], 'beest', { special: 'kat' }),
  r('lekkerbekje', 1, ['vis', 'meel', 'ei'], 'meeuw', { saus: true }),
  r('kaasstick', 1, ['kaas', 'paneermeel', 'tomaat'], 'beest', { also: 'prod', saus: true }),
  r('zoetefriet', 1, ['zoeteaardappel', 'friet', 'peterselie'], 'tuin', { saus: true }),
  r('saucijzenbroodje', 1, ['gehakt', 'meel', 'ei'], 'prod'),
  r('chocoreep', 1, ['chocoreep', 'meel', 'ei'], 'vet', { special: 'vol' }),

  r('speciaal', 2, ['gehakt', 'meel', 'ui', 'mayo', 'curry'], 'prod', { also: 'tik' }),
  r('oorlog', 2, ['friet', 'mayo', 'pindasaus', 'ui'], 'prod', { also: 'goud' }),
  r('patatspeciaal', 2, ['friet', 'mayo', 'curry', 'ui'], 'prod', { also: 'tik' }),
  r('stoofvleespatat', 2, ['friet', 'stoofvlees', 'ui', 'mayo'], 'prod', { special: 'long' }),
  r('kapsalon', 2, ['friet', 'shoarma', 'kaas', 'groente', 'knoflooksaus'], 'prod', { also: 'meeuw' }),
  r('shoarmabroodje', 2, ['shoarma', 'meel', 'groente', 'knoflooksaus'], 'meeuw', { also: 'prod' }),
  r('hamburger', 2, ['gehakt', 'meel', 'tomaat', 'ui'], 'prod', { saus: true }),
  r('kaasburger', 2, ['gehakt', 'meel', 'kaas', 'ketchup'], 'prod', { also: 'beest' }),
  r('broodjekroket', 2, ['ragout', 'paneermeel', 'meel', 'mosterd'], 'goud'),
  r('goulashkroket', 2, ['stoofvlees', 'paneermeel', 'peper', 'ui'], 'tik', { saus: true }),
  r('kaaskroket', 2, ['kaas', 'ragout', 'paneermeel', 'ei'], 'beest', { also: 'goud', saus: true }),
  r('kipsate', 2, ['kip', 'pindasaus', 'friet', 'ui'], 'goud', { also: 'prod' }),
  r('loadedfriet', 2, ['friet', 'kaas', 'gehakt', 'peper'], 'tik', { also: 'prod', saus: true }),
  r('broodjebal', 2, ['gehakt', 'paneermeel', 'meel', 'ketchup'], 'prod'),
  r('visbak', 2, ['vis', 'garnalen', 'meel', 'knoflooksaus'], 'meeuw'),
  r('moestuinmand', 2, ['broccoli', 'ui', 'tomaat', 'peterselie'], 'tuin'),
  r('tosti', 2, ['meel', 'kaas', 'tomaat', 'boter'], 'beest', { also: 'instant', saus: true }),

  r('kroketxxl', 3, ['ragout', 'ragout', 'paneermeel', 'paneermeel', 'goudknol'], 'goud', { special: 'gold', saus: true }),
  r('goudenkroket', 3, ['ragout', 'paneermeel', 'goudknol', 'mosterd'], 'goud', { special: 'storm' }),
  r('galactisch', 3, ['gehakt', 'meel', 'ruimtestof', 'ruimtestof'], 'instant'),
  r('snackschotel', 3, ['gehakt', 'kip', 'shoarma', 'friet', 'saus', 'saus'], 'prod', { special: 'schotel' }),
  r('frituurmand', 3, ['paneermeel', 'gehakt', 'ragout', 'kip', 'vis'], 'prod', { special: 'mand' }),
  r('broccolikroket', 3, ['broccoli', 'broccoli', 'paneermeel', 'kaas'], 'prod', { special: 'trek', saus: true }),
  r('drakenvuur', 3, ['gehakt', 'peper', 'peper', 'peper', 'meel'], 'tik', { special: 'klik' }),
  r('maanoliebol', 3, ['meel', 'ei', 'appel', 'ruimtestof'], 'beest', { special: 'uur' }),
  r('nelsonburger', 3, ['gehakt', 'gehakt', 'kaas', 'ui', 'peper', 'tomaat', 'meel'], 'prod', { special: 'nelson', saus: true }),

  // The second batch (docs/koelkast-recepten.md): 100 more, ten of them geheim. None is an older recipe plus extras or a
  // sauce, so every group that made a dish before still makes the same one (the test 'no recipe hides another' checks).
  r('worstenbroodje', 0, ['rookworst', 'meel'], 'prod'),
  r('uitsmijter', 0, ['spek', 'ei'], 'tik', { saus: true }),
  r('hollandsenieuwe', 0, ['haring', 'ui'], 'meeuw'),
  r('mosselen', 0, ['mosselen', 'meel'], 'meeuw', { saus: true }),
  r('champignons', 0, ['champignon', 'paneermeel'], 'tuin', { saus: true }),
  r('gevuldepaprika', 0, ['paprika', 'kaas'], 'beest'),
  r('augurk', 0, ['augurk', 'paneermeel'], 'tik', { saus: true }),
  r('ananasbeignet', 0, ['ananas', 'meel'], 'beest'),
  r('bananenbeignet', 0, ['banaan', 'meel'], 'goud'),
  r('stroopwafel', 0, ['stroopwafel', 'meel'], 'tik'),
  r('apenbroodje', 0, ['pindakaas', 'banaan'], 'beest'),
  r('broodjehagel', 0, ['hagelslag', 'boter'], 'tik'),
  r('roomsoesjes', 0, ['slagroom', 'meel'], 'goud'),
  r('bierbeslagvis', 0, ['bier', 'vis'], 'meeuw', { saus: true }),
  r('bierbeslagkip', 0, ['bier', 'kip'], 'prod', { saus: true }),
  r('zuurkoolworst', 0, ['zuurkool', 'rookworst'], 'prod'),
  r('aardappelkroketjes', 0, ['pieper', 'paneermeel'], 'prod', { saus: true }),
  r('krokantekip', 0, ['kip', 'paneermeel'], 'prod', { saus: true }),
  r('poffertjes', 0, ['ei', 'meel'], 'beest'),
  r('kaasbites', 0, ['kaas', 'paneermeel'], 'beest', { saus: true }),
  r('hagelfriet', 0, ['friet', 'hagelslag'], 'tik', { also: 'beest', geheim: true }),

  r('frikandelbroodje', 1, ['gehakt', 'meel', 'boter'], 'prod', { saus: true }),
  r('schotseeieren', 1, ['gehakt', 'ei', 'paneermeel'], 'tik'),
  r('kipschnitzel', 1, ['kip', 'paneermeel', 'ei'], 'prod', { saus: true }),
  r('schnitzel', 1, ['spek', 'paneermeel', 'ei'], 'tik', { saus: true }),
  r('broodjeworst', 1, ['rookworst', 'meel', 'mosterd'], 'goud'),
  r('hotdog', 1, ['rookworst', 'meel', 'ketchup'], 'prod', { also: 'tik' }),
  r('mosselpan', 1, ['mosselen', 'ui', 'peterselie'], 'meeuw'),
  r('zureharing', 1, ['haring', 'augurk', 'ui'], 'meeuw', { also: 'tik' }),
  r('champignonkroket', 1, ['champignon', 'ragout', 'paneermeel'], 'goud', { saus: true }),
  r('gevuldechampignons', 1, ['champignon', 'kaas', 'spek'], 'beest'),
  r('kaasspekbroodje', 1, ['spek', 'kaas', 'meel'], 'prod'),
  r('bananenpannenkoek', 1, ['banaan', 'meel', 'ei'], 'beest', { also: 'goud' }),
  r('spekpannenkoek', 1, ['spek', 'meel', 'ei'], 'prod'),
  r('hawaiitosti', 1, ['ananas', 'kaas', 'spek'], 'beest', { also: 'prod' }),
  r('appelbollen', 1, ['appel', 'meel', 'rozijnen'], 'goud'),
  r('stroopwafeltoren', 1, ['stroopwafel', 'slagroom', 'chocoreep'], 'tik'),
  r('mexicaansestaaf', 1, ['gehakt', 'peper', 'paprika'], 'tik', { saus: true }),
  r('rundvleeskroket', 1, ['stoofvlees', 'ragout', 'paneermeel'], 'goud', { saus: true }),
  r('viskroket', 1, ['vis', 'ragout', 'paneermeel'], 'meeuw', { saus: true }),
  r('bamibal', 1, ['mie', 'paneermeel', 'peper'], 'tik', { saus: true }),
  r('nasischijf', 1, ['rijst', 'paneermeel', 'ui'], 'prod', { saus: true }),
  r('pittigegarnalen', 1, ['garnalen', 'peper', 'ui'], 'tik'),
  r('zuurkoolkroket', 1, ['zuurkool', 'rookworst', 'paneermeel'], 'prod', { saus: true }),
  r('bieruienringen', 1, ['bier', 'ui', 'meel'], 'tuin'),
  r('apentosti', 1, ['pindakaas', 'banaan', 'meel'], 'beest', { also: 'tik' }),
  r('hagelslagkroket', 1, ['ragout', 'paneermeel', 'hagelslag'], 'goud', { special: 'gold', geheim: true }),
  r('raretrek', 1, ['augurk', 'slagroom', 'pindakaas'], 'prod', { special: 'trek', geheim: true }),

  r('joppiebak', 2, ['friet', 'joppie', 'rookworst', 'ui'], 'beest', { also: 'prod' }),
  r('stamppot', 2, ['pieper', 'zuurkool', 'rookworst', 'spek'], 'prod', { special: 'long' }),
  r('broodjeharing', 2, ['haring', 'ui', 'augurk', 'meel'], 'meeuw', { also: 'goud' }),
  r('mosselfriet', 2, ['mosselen', 'friet', 'mayo', 'peterselie'], 'meeuw', { also: 'prod' }),
  r('fishandchips', 2, ['vis', 'bier', 'friet', 'mayo'], 'meeuw', { also: 'prod' }),
  r('bamispeciaal', 2, ['mie', 'kip', 'ei', 'ui'], 'prod', { also: 'tik' }),
  r('nasisate', 2, ['rijst', 'kip', 'ei', 'pindasaus'], 'prod', { also: 'goud' }),
  r('pizzapunt', 2, ['meel', 'tomaat', 'kaas', 'paprika'], 'beest', { also: 'prod', saus: true }),
  r('baconburger', 2, ['gehakt', 'meel', 'spek', 'ketchup'], 'prod', { also: 'tik' }),
  r('kipburger', 2, ['kip', 'meel', 'tomaat', 'mayo'], 'prod', { also: 'beest' }),
  r('visburger', 2, ['vis', 'meel', 'augurk', 'mayo'], 'meeuw', { also: 'prod' }),
  r('vegakapsalon', 2, ['friet', 'champignon', 'kaas', 'paprika', 'knoflooksaus'], 'tuin', { also: 'prod' }),
  r('borrelplank', 2, ['ragout', 'paneermeel', 'kaas', 'mosterd', 'bier'], 'goud', { also: 'beest' }),
  r('balspeciaal', 2, ['gehakt', 'paneermeel', 'ui', 'mayo', 'curry'], 'prod', { also: 'tik' }),
  r('krokantekipspeciaal', 2, ['kip', 'paneermeel', 'ui', 'mayo', 'curry'], 'prod', { also: 'tik' }),
  r('frikandelhawaii', 2, ['gehakt', 'meel', 'ananas', 'curry'], 'tik', { also: 'beest' }),
  r('berlinerbol', 2, ['meel', 'ei', 'slagroom', 'boter'], 'beest', { also: 'goud' }),
  r('bananensplit', 2, ['banaan', 'slagroom', 'chocoreep', 'hagelslag'], 'tik', { also: 'beest' }),
  r('appeltaart', 2, ['appel', 'meel', 'boter', 'rozijnen'], 'goud', { also: 'instant' }),
  r('loempiakip', 2, ['mie', 'kip', 'meel', 'groente'], 'tuin', { also: 'prod', saus: true }),
  r('lekkerbekfriet', 2, ['vis', 'meel', 'ei', 'friet'], 'meeuw', { also: 'prod', saus: true }),
  r('eierbal', 2, ['ei', 'ragout', 'paneermeel', 'meel'], 'goud', { also: 'tik', saus: true }),
  r('stoofpotje', 2, ['stoofvlees', 'appelmoes', 'friet', 'ui'], 'prod', { also: 'beest', special: 'oma', geheim: true }),
  r('melkwegkroket', 2, ['ragout', 'paneermeel', 'ruimtestof', 'slagroom'], 'goud', { special: 'gold', geheim: true }),

  r('rijsttafel', 3, ['rijst', 'kip', 'pindasaus', 'garnalen', 'ei'], 'prod', { also: 'goud' }),
  r('zuurkoolschotel', 3, ['pieper', 'zuurkool', 'rookworst', 'spek', 'mosterd'], 'prod', { special: 'uur' }),
  r('visschotel', 3, ['vis', 'haring', 'mosselen', 'garnalen', 'knoflooksaus'], 'meeuw', { also: 'goud' }),
  r('kapsalonxxl', 3, ['friet', 'shoarma', 'kaas', 'groente', 'knoflooksaus', 'samurai'], 'prod', { also: 'tik' }),
  r('frikandelxxl', 3, ['gehakt', 'gehakt', 'meel', 'meel', 'curry'], 'prod', { special: 'long' }),
  r('bitterbalschaal', 3, ['ragout', 'ragout', 'paneermeel', 'paneermeel', 'mosterd'], 'goud', { also: 'tik' }),
  r('driedubbeleburger', 3, ['gehakt', 'gehakt', 'gehakt', 'meel', 'kaas', 'ketchup'], 'prod', { also: 'beest' }),
  r('uitdemuur', 3, ['gehakt', 'meel', 'ragout', 'paneermeel', 'kaas'], 'prod', { also: 'beest' }),
  r('oudjaarsschaal', 3, ['meel', 'ei', 'rozijnen', 'appel', 'slagroom'], 'instant', { also: 'goud' }),
  r('patatjealles', 3, ['friet', 'mayo', 'curry', 'ui', 'pindasaus', 'ketchup'], 'prod', { also: 'goud' }),
  r('kipemmer', 3, ['kip', 'kip', 'kip', 'paneermeel', 'peper'], 'tik', { also: 'prod' }),
  r('frietberg', 3, ['friet', 'friet', 'friet', 'friet', 'mayo'], 'prod', { special: 'long' }),
  r('pannenkoekentaart', 3, ['meel', 'meel', 'ei', 'ei', 'slagroom', 'banaan'], 'beest', { also: 'goud' }),
  r('omakroket', 3, ['ragout', 'paneermeel', 'boter', 'slagroom', 'rozijnen'], 'goud', { also: 'prod', special: 'oma', geheim: true }),
  r('ufoburger', 3, ['gehakt', 'meel', 'ruimtestof', 'kaas', 'augurk'], 'goud', { special: 'storm', geheim: true }),
  r('sausfeest', 3, ['friet', 'mayo', 'ketchup', 'curry', 'joppie', 'samurai', 'knoflooksaus'], 'tik', { special: 'klik', geheim: true }),

  r('kroketroyale', 4, ['ragout', 'ragout', 'paneermeel', 'paneermeel', 'goudknol', 'goudknol', 'mosterd', 'boter'], 'goud', { special: 'storm' }),
  r('goudenfrikandel', 4, ['gehakt', 'gehakt', 'meel', 'goudknol', 'goudknol', 'mayo'], 'prod', { special: 'gold' }),
  r('verjaardagstaart', 4, ['meel', 'meel', 'ei', 'ei', 'slagroom', 'slagroom', 'chocoreep', 'hagelslag'], 'beest', { also: 'instant' }),
  r('kerstdiner', 4, ['kip', 'kip', 'stoofvlees', 'pieper', 'broccoli', 'appelmoes'], 'prod', { special: 'long' }),
  r('allesvandekaart', 4, ['gehakt', 'ragout', 'kaas', 'kip', 'friet', 'paneermeel', 'meel', 'mayo'], 'prod', { also: 'tik' }),
  r('zeevruchtentoren', 4, ['vis', 'haring', 'mosselen', 'garnalen', 'garnalen', 'knoflooksaus', 'peterselie'], 'meeuw', { also: 'beest' }),
  r('wereldburger', 4, ['gehakt', 'gehakt', 'kaas', 'spek', 'ananas', 'augurk', 'meel', 'ketchup'], 'prod', { also: 'tik' }),
  r('vuurspuwer', 4, ['gehakt', 'peper', 'peper', 'peper', 'peper', 'meel', 'samurai'], 'tik', { special: 'klik' }),
  r('oogstfeest', 4, ['broccoli', 'tomaat', 'ui', 'peterselie', 'paprika', 'champignon', 'zuurkool'], 'tuin'),
  r('galactischekapsalon', 4, ['friet', 'shoarma', 'kaas', 'ruimtestof', 'ruimtestof', 'ruimtestof', 'knoflooksaus'], 'instant', { special: 'gold' }),
  r('lievelingsbord', 4, ['gehakt', 'ragout', 'paneermeel', 'meel', 'mayo', 'curry', 'ui', 'goudknol'], 'prod', { special: 'trek', geheim: true }),
  r('zondagsmaal', 4, ['stoofvlees', 'pieper', 'appelmoes', 'boter', 'broccoli', 'rozijnen'], 'prod', { also: 'goud', special: 'oma', geheim: true }),

  // Streekgerechten: cooked only where Nelson is (PLEKKEN), three per plek.
  r('vispannetje', 1, ['vis', 'mosselen', 'ui'], 'meeuw', { saus: true, plek: 'vijver' }),
  r('vissoep', 2, ['vis', 'garnalen', 'mosselen', 'tomaat'], 'meeuw', { also: 'tik', plek: 'vijver' }),
  r('vijverfeest', 3, ['haring', 'haring', 'vis', 'garnalen', 'mosselen', 'mayo'], 'meeuw', { also: 'goud', plek: 'vijver' }),
  r('boerenomelet', 1, ['ei', 'ei', 'spek', 'kaas'], 'prod', { plek: 'stal' }),
  r('boerenburger', 2, ['gehakt', 'spek', 'ei', 'meel', 'kaas'], 'prod', { also: 'beest', plek: 'stal' }),
  r('boerenbuffet', 3, ['kip', 'gehakt', 'spek', 'rookworst', 'ei', 'kaas'], 'prod', { special: 'long', plek: 'stal' }),
  r('hutspot', 1, ['pieper', 'pieper', 'ui'], 'tuin', { plek: 'polder' }),
  r('groentetaart', 2, ['meel', 'ei', 'broccoli', 'tomaat'], 'tuin', { also: 'beest', saus: true, plek: 'polder' }),
  r('polderschotel', 3, ['pieper', 'paneermeel', 'paneermeel', 'broccoli', 'zuurkool', 'meel'], 'tuin', { also: 'prod', plek: 'polder' }),
  r('kermispoffertjes', 1, ['ei', 'meel', 'slagroom'], 'beest', { also: 'goud', plek: 'kermis' }),
  r('kermisbanaan', 2, ['banaan', 'chocoreep', 'meel', 'slagroom'], 'tik', { also: 'beest', plek: 'kermis' }),
  r('oliebollenkraam', 3, ['meel', 'meel', 'ei', 'ei', 'rozijnen', 'appel'], 'instant', { also: 'goud', plek: 'kermis' }),
  r('maansouffle', 1, ['maankaas', 'meel', 'ei'], 'beest', { saus: true, plek: 'maan' }),
  r('maanburger', 2, ['gehakt', 'meel', 'maankaas', 'ruimtestof'], 'goud', { also: 'prod', plek: 'maan' }),
  r('kraterkroket', 3, ['ragout', 'paneermeel', 'maankaas', 'maankaas', 'ruimtestof'], 'goud', { special: 'gold', plek: 'maan' }),
  r('rodefriet', 1, ['marspieper', 'marspieper', 'peper'], 'tik', { saus: true, plek: 'mars' }),
  r('marsstamppot', 2, ['marspieper', 'tomaat', 'peper', 'ui'], 'tik', { also: 'tuin', plek: 'mars' }),
  r('marsbuffet', 3, ['marspieper', 'gehakt', 'peper', 'peper', 'tomaat', 'samurai'], 'tik', { special: 'klik', plek: 'mars' }),
  r('mayobad', 1, ['friet', 'mayo', 'mayo'], 'prod', { plek: 'mayoweg' }),
  r('sauzenzee', 2, ['friet', 'mayo', 'curry', 'joppie', 'samurai'], 'prod', { also: 'tik', plek: 'mayoweg' }),
  r('melkwegmenu', 3, ['friet', 'gehakt', 'ragout', 'paneermeel', 'mayo', 'curry'], 'prod', { also: 'goud', plek: 'mayoweg' }),
];
// Most ingredients first: a bigger recipe wins over a smaller one inside it (a Hamburger isn't a Frikandel with extras).
const BY_SIZE = [...RECIPES].sort((a, b) => b.needs.length - a.needs.length);

/** Which recipe a group of ingredients makes, with the sauces in it and the extras on top; null for none (a mislukte bak). */
export function matchRecipe(ids: string[]): { r: Recipe; sauzen: string[]; extras: string[] } | null {
  for (const rc of BY_SIZE) {
    const bag = [...ids];
    const take = (ok: (x: string) => boolean) => { const i = bag.findIndex(ok); if (i < 0) return false; bag.splice(i, 1); return true; };
    const exact = rc.needs.filter((n) => n !== 'groente' && n !== 'saus');
    if (!exact.every((n) => take((x) => x === n))) continue;
    if (!rc.needs.filter((n) => n === 'groente').every(() => GROENTE.some((g) => take((x) => x === g)))) continue;
    if (!rc.needs.filter((n) => n === 'saus').every(() => take((x) => SAUZEN.includes(x)))) continue;
    const slot = bag.filter((x) => SAUZEN.includes(x)), extras = bag.filter((x) => !SAUZEN.includes(x));
    if (slot.length > (rc.saus ? 1 : 0) || extras.length > MAX_EXTRAS || !extras.every((x) => EXTRAS.includes(x))) continue;
    return { r: rc, sauzen: ids.filter((x) => SAUZEN.includes(x)), extras };
  }
  return null;
}

/** What eating a dish does: timed buffs [kind, strength, ms], and what happens at once. */
/** `kalm`: oma's own cooking (special 'oma') calms restless oma's like a bloemetje. */
export interface Dish { buffs: [Kind, number, number][]; tuinMin: number; instantSec: number; vet: number; gold: boolean; storm: boolean; trek: boolean; regen: boolean; kat: boolean; klik: boolean; kalm: boolean }
/**
 * The dish a recipe makes from these ingredients. `fresh`: their average versheid. `vuur`: the draak's Vuuradem (25%
 * stronger), `schrok`: his Schrokop (50% longer). Every sauce in it adds its own effect at half strength (mayo productie,
 * curry tikken, pindasaus and mosterd goud, knoflooksaus meeuwen, joppie beestjes) or changes the dish (ketchup longer, samurai twice as
 * strong for half as long, appelmoes fresh); extras the same (ui longer, peper tikken, kaas beestjes, peterselie fresh,
 * goudknol twice as strong, ruimtestof a golden kroket).
 */
export function dishOf(m: { r: Recipe; sauzen: string[]; extras: string[] }, fresh: number, vuur = false, schrok = false, sterk = false): Dish {
  const { r: rc, sauzen, extras } = m, t = rc.tier, has = (x: string) => sauzen.includes(x) || extras.includes(x);
  const f = has('peterselie') || has('appelmoes') ? 1 : 0.5 + 0.5 * fresh;
  const x = f * (sterk ? 2 : 1) * (has('goudknol') ? 2 : 1) * (vuur ? 1.25 : 1) * (has('samurai') ? 2 : 1) * (rc.special === 'nelson' ? 1 / STRENGTH.prod[3] : 1);
  const ms = TIERS[t][3] * (has('ketchup') ? 1.5 : 1) * (has('ui') && !rc.needs.includes('ui') ? 1.5 : 1) * (has('samurai') ? 0.5 : 1)
    * (schrok ? 1.5 : 1) * (rc.special === 'long' ? 1.5 : 1) * (rc.special === 'uur' ? 2 : 1);
  const d: Dish = { buffs: [], tuinMin: 0, instantSec: 0, vet: 0, gold: has('ruimtestof') && !rc.needs.includes('ruimtestof'), storm: false, trek: false, regen: false, kat: false, klik: false, kalm: rc.special === 'oma' };
  const add = (k: Kind, part: number, tier = t) => {
    const v = STRENGTH[k][tier] * part;
    if (k === 'tuin') d.tuinMin += v * x;
    else if (k === 'instant') d.instantSec += v * x;
    else if (k === 'vet') d.vet += v;
    else {
      const b = d.buffs.find(([y]) => y === k);
      if (b) b[1] += v * x; else d.buffs.push([k, v * x, ms]);
    }
  };
  if (rc.special === 'trek') d.trek = true;
  else if (rc.special === 'klik') d.klik = true;
  else if (rc.special === 'schotel') for (const k of ['prod', 'tik', 'goud'] as Kind[]) add(k, 1, 2);
  else if (rc.special === 'mand') for (const k of ['prod', 'tik', 'goud', 'meeuw', 'beest'] as Kind[]) add(k, 1, 1);
  else if (rc.special === 'vol') d.vet = CHOCO_VET;
  else add(rc.kind, 1);
  if (rc.also) add(rc.also, 0.5);
  const half: Record<string, Kind> = { mayo: 'prod', curry: 'tik', pindasaus: 'goud', mosterd: 'goud', knoflooksaus: 'meeuw', joppie: 'beest', peper: 'tik', kaas: 'beest' };
  for (const y of [...sauzen, ...extras]) if (half[y] && !(rc.needs.includes(y) && half[y] === rc.kind)) add(half[y], 0.5);
  if (rc.special === 'gold' || rc.special === 'storm') d.gold = true;
  if (rc.special === 'storm') d.storm = true;
  if (rc.special === 'regen') d.regen = true;
  if (rc.special === 'kat') d.kat = true;
  return d;
}

/** Koksniveau thresholds: total kookpunten to reach level n + 1 (index n). */
export const KOOK_LEVELS = [0, 10, 35, 85, 175, 325, 555, 895, 1375, 2025];
export const kookLevel = (kp: number) => KOOK_LEVELS.filter((x) => kp >= x).length;
export const SIDES = [[-1, 0], [1, 0], [0, -1], [0, 1]];
/** The places on the Aanrecht next to place i (not diagonal). */
export const sides = (i: number) => SIDES.map(([dr, dc]) => [Math.floor(i / KAST_W) + dr, (i % KAST_W) + dc])
  .filter(([y, x]) => y >= 0 && y < KAST_W && x >= 0 && x < KAST_W).map(([y, x]) => y * KAST_W + x);
/** Whether these places on the Aanrecht touch as one group. */
export function connected(cells: number[]) {
  const seen = new Set([cells[0]]), todo = [cells[0]];
  while (todo.length) for (const j of sides(todo.pop()!)) if (cells.includes(j) && !seen.has(j)) { seen.add(j); todo.push(j); }
  return seen.size === cells.length;
}

const perishable = (c: Cell) => isFinite(INGR[c[0]]?.ms ?? Infinity);
/** The whole Koelkast's pace now: KOEL_X per Koelelement, ROT_X while something in it is (almost) bedorven, the Koelbloed aura. */
export const kastPace = (kast: Cell[], koel: boolean) => KOEL_X ** kast.filter((c) => c[0] === 'koelelement').length
  * (kast.some((c) => perishable(c) && c[1] < NEAR_ROT) ? ROT_X : 1) * (koel ? 0.75 : 1);
/** How fast each ingredient spoils now, as a share of its houdbaarheid per ms (0 for a tool or already bedorven). */
export function paces(kast: Cell[], koel: boolean) {
  const x = kastPace(kast, koel);
  return kast.map((c) => (c[1] <= 0 || !perishable(c) ? 0 : x / INGR[c[0]].ms));
}

// Plekken: where Nelson is. Free to change at any time ('plek'). Each one drops one of its ingredients every PLEK_TAPS taps
// (seeded), puts its Winkel ingredients on offer all the time, and has its streekgerechten (Recipe.plek). And a catch:
// at the vijver the meeuwen come PLEK_X as often, in the stal the wasbeer, in the polder the mollen; at the kermis golden
// kroketten burn PLEK_BURNT more often. '' is home, the snackbar: none of it. The plekken in space open after `reincs`
// reïncarnaties: on the maan the ufo comes PLEK_X as often, on mars frituurvet fills MARS_VET as fast, on the mayoweg
// golden kroketten take MAYOWEG_GOLD as long to come.
export const PLEK_TAPS = 250, PLEK_X = 1.5, PLEK_BURNT = 0.1, MARS_VET = 0.5, MAYOWEG_GOLD = 1.25;
export const PLEKKEN: { id: string; drops: string[]; reincs?: number }[] = [
  { id: 'vijver', drops: ['vis', 'garnalen', 'haring', 'mosselen'] },
  { id: 'stal', drops: ['gehakt', 'kip', 'spek', 'rookworst', 'kaas', 'ei'] },
  { id: 'polder', drops: ['meel', 'paneermeel', 'pieper', 'ui', 'tomaat', 'broccoli', 'zuurkool'] },
  { id: 'kermis', drops: ['appel', 'rozijnen', 'slagroom', 'chocoreep', 'hagelslag', 'stroopwafel', 'banaan'] },
  { id: 'maan', drops: ['ruimtestof', 'maankaas', 'kaas'], reincs: 5 },
  { id: 'mars', drops: ['marspieper', 'peper', 'tomaat'], reincs: 5 },
  { id: 'mayoweg', drops: ['mayo', 'curry', 'joppie', 'samurai', 'knoflooksaus'], reincs: 5 },
];
/** What the space ingredients cost on their own plek's Winkel (they're in no other Winkel): seconds of production. */
export const RUIMTE: [id: string, sec: number][] = [['maankaas', 90], ['marspieper', 90], ['ruimtestof', 360]];
/** A plek's ingredients, or none at home. */
export const plekDrops = (plek: string) => PLEKKEN.find((p) => p.id === plek)?.drops ?? [];

// Frituurdraak, the sous-chef: hatched from the Drakenei, he grows on bedorven and almost bedorven ingredients (under
// NEAR_ROT): level n needs DRAAK_FOOD[n - 1] in all. Each level opens an aura; one at a time, switching costs AURA_VET.
export const DRAAK_FOOD = [4, 12, 24, 40, 60], AURA_VET = 20;
export const AURAS: [id: string, level: number][] = [['vuur', 1], ['koel', 2], ['proef', 3], ['schrok', 4], ['goud', 5]];
export const GOUD_ADEM = 0.1; // the Gouden adem: one in ten dishes also brings a golden kroket

// Winkel: the basics are always there; WINKEL_N rotating offers per WINKEL_MS slot (from Koksniveau 2, one more from 9),
// seeded per player so the server replays them, and the plek's own. Of a rotating or plek offer you buy at most WINKEL_MAX
// a slot (the basics as many as fit). Prices are seconds of production; the offers cost three times what they did (the basics
// stay cheap: three times as dear, the first detox came up to an hour later), still under what a dish pays.
export const WINKEL_MS = 30 * MIN, WINKEL_N = 3, WINKEL_MAX = 2;
export const ALTIJD: [id: string, sec: number][] = [
  ['meel', 2], ['paneermeel', 4], ['friet', 4], ['gehakt', 12], ['kip', 12], ['ragout', 18], ['vis', 12], ['kaas', 12],
  ['ei', 6], ['boter', 6], ['mayo', 4], ['ketchup', 4], ['curry', 4],
];
export const ROTEREND: [id: string, sec: number][] = [
  ['pindasaus', 18], ['knoflooksaus', 18], ['mosterd', 18], ['samurai', 18], ['appelmoes', 18], ['shoarma', 72], ['stoofvlees', 72],
  ['garnalen', 72], ['mie', 18], ['rijst', 18], ['rozijnen', 18], ['appel', 18], ['zoeteaardappel', 18], ['chocoreep', 36],
  ['peper', 18], ['ui', 18], ['tomaat', 18], ['broccoli', 24], ['koelelement', 720],
  ['spek', 54], ['rookworst', 54], ['haring', 54], ['mosselen', 72], ['paprika', 18], ['champignon', 18], ['augurk', 18], ['zuurkool', 18],
  ['ananas', 24], ['banaan', 18], ['stroopwafel', 24], ['slagroom', 24], ['pindakaas', 24], ['hagelslag', 18], ['joppie', 18], ['bier', 24],
];
