// Een strijder maken: een speler of een tegenstander uit de data.
import { WAPENS, vaardighedenVan } from "./wapens.js";
import { TRUCS } from "../vaardigheden/trucs.js";
import { heel, PANTSER, stuk } from "./pantser.js";
import { BEZIELING } from "../strijd/getallen.js";
import { schietWaarden } from "./schieten.js";

// Een strijder: gewone data (JSON), zodat de server en andere spelers precies dezelfde kunnen maken.
//   id        uniek in het gevecht ("a", "b", "wolf2" …); gebeurtenissen en acties gebruiken het
//   team      "a" (links, kijkt naar rechts: de spelers) of "b" (rechts)
//   x         het vak waar hij staat; grootte: hoeveel vakken hij inneemt (een draak meer dan één)
//   besturing "speler" (knoppen), "ai" (kiesActie) of "afstand" (een andere speler, via de server)
//   wapen     het look-id (voor de graphics); W: de waarden van het wapen (standaard WAPENS[wapen],
//             een exemplaar kan ze aanpassen). blok: welk deel van de schade nog doorkomt als je verdedigt.
//   pantser   vaste bescherming overal; stukken: pantser en kleding die kunnen slijten en afvallen.
//   mods      eigenschappen van je uitrusting die in het gevecht meedoen (zie mods.js).
//   vaardigheden  ids uit spel/vaardigheden.js (standaard die van je wapen); afkoel: id → beurten
//   bezieling hoe vol zijn balk is voor een move (BEZIELING in strijd/getallen.js); bezield: hij begint met een volle (een baas die meteen uithaalt)
//   fases     (bazen) wat er gebeurt als zijn leven onder een grens zakt: [{ onder: 0.5, naam, tekst,
//             stats: { kracht: 2 }, vaardigheden: ["brul"], brein: "woest" }], in volgorde
//   brein     hoe de AI kiest (BREINEN in ai.js); niet: acties die hij niet kan (een draak schopt niet)
//   slijt     hoe zwaar pantser op hem drukt: zijn pantser vangt 1/slijt × zoveel op (stat pantserdracht)
//   schiet    de waarden van zijn afstandswapen (AFSTANDSWAPENS), of niets; munitie: hoeveel schoten hij nog heeft
//   drank     hoeveel drankjes hij bij zich heeft (alleen jij, op je tocht: spel/tocht.js)
//   hulp      { id, naam }: de makker die je één keer mag roepen (alleen jij: strijd/hulp.js)
//   stijl     de ghost van een speler: hoe die meestal vecht (spel/speelstijl.js); de AI doet dat na
//   les       de move die hij je leert (data/moves/leermeesters.js): die laat hij graag zien (spel/ai.js)
//   truc      de eigen truc van een verhaalvechter (vaardigheden/trucs.js)
//   aanp      aanpassingen per kenmerk van uitrusting en punten: { kost, schade, kans } (spel/kenmerken.js)
export function maakStrijder({ id, team, naam, wapen = "framea", W = null, hp = 60, sta = 60, kracht = 4, beh = 4, pantser = 0, charisma = 3, blok = 0.45, stukken = [], mods = [], x, grootte = 1, besturing = "ai",
  vaardigheden = null, fases = [], drank = null, brein = "standaard", niet = [], aanp = null, slijt = 1, stijl = null, schiet = null, truc = null, les = null, bezield = false }) {
  if (!id || !team) throw new Error("maakStrijder: id en team zijn nodig");
  if (!WAPENS[wapen] && !W) wapen = "geen";
  W ??= WAPENS[wapen];
  return { id, team, naam, besturing, wapen, W: structuredClone(W), hp, maxHp: hp, sta, maxSta: sta, kracht, beh, pantser, charisma, blok, x, grootte,
    verdedigt: false, verdoofd: false, mods: structuredClone(mods),
    vaardigheden: [...(vaardigheden ?? vaardighedenVan(W)), ...(truc && !TRUCS[truc].gewoonte ? [truc] : [])], afkoel: {}, bezieling: bezield ? BEZIELING.vol : les ? BEZIELING.les : aanp?.bezieling?.begin ?? 0, fases: structuredClone(fases), fase: 0, brein, niet: [...niet],
    ...(aanp ? { aanp: structuredClone(aanp) } : {}), ...(slijt !== 1 ? { slijt } : {}), ...(stijl ? { stijl } : {}), ...(truc ? { truc } : {}), ...(les ? { les } : {}), ...(drank != null ? { drank } : {}),
    ...(schiet ? { schiet: structuredClone(schiet), munitie: schiet.munitie } : {}),
    stukken: stukken.filter(heel).map((s) => ({ ...s, dekt: { ...s.dekt }, weer: { ...s.weer }, ...(s.vast ? {} : { over: s.houdt }) })) };
}
// Een tegenstander uit de data: zijn pantser, helm en kleding (uitrusting) worden echte stukken.
// Een monster (T.monster) heeft geen uitrusting maar eigen waarden: T.W (zijn "wapen": klauwen,
// tanden), T.stukken (schubben), T.vaardigheden, T.fases, T.brein, T.niet, T.grootte.
// T.moves: spreuken en andere moves die hij kent, naast wat zijn wapen kan (data/vijandmoves.js).
// De ghost van een speler heeft T.waarden: alles voor maakStrijder, al uitgerekend (worker/kaart.js: vechterVan).
export function tegenStrijder(T, { id = "b", team = "b", x, besturing = "ai" } = {}) {
  if (T.waarden) return maakStrijder({ ...T.waarden, id, team, naam: T.naam, besturing, x });
  const stukken = [...Object.values(T.uitrusting ?? {}).map((l) => l?.id).filter((id) => PANTSER[id]).map((id) => stuk(id)), ...(T.stukken ?? [])];
  // zijn afstandswapen: { id, stof, munitie? } (minder schoten dan jij, bv. voor een beginner)
  const ver = T.uitrusting?.afstand, schiet = ver ? schietWaarden(ver.id, 1, ver.munitie ? { munitie: ver.munitie } : {}) : null;
  const wapen = T.uitrusting?.wapen?.id ?? T.wapen ?? "geen";
  return maakStrijder({ id, team, naam: T.naam, besturing, schiet, wapen, W: T.W ?? null, ...T.stats, pantser: 0, stukken, x,
    grootte: T.grootte ?? 1, vaardigheden: T.moves ? [...(T.vaardigheden ?? vaardighedenVan(T.W ?? WAPENS[wapen] ?? WAPENS.geen)), ...T.moves] : T.vaardigheden ?? null, fases: T.fases ?? [], brein: T.brein ?? "standaard", niet: T.niet ?? [], truc: T.truc ?? null, les: T.les ?? null, bezield: T.bezield ?? false });
}
