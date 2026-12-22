// Het balansmodel: alle getallen van een 1-tegen-1 in procenten en vermenigvuldigers, plus een
// rekenmachine die duels doorrekent. Los van de motor (strijd.js) en de graphics: dit is de
// "rekensom" waar de motor later naartoe gaat. scripts/balans.js gebruikt het om tabellen te maken
// en te controleren of de balans klopt (zelfde level en tier = zelfde geld uitgegeven).
//
// Kort de formules (ontwerp: docs/balans/schaal.md en balancing.md):
//   leven        60 · (1 + 4% · (level − 1))
//   uithouding   60 · (1 + 1% · (Uithouding − 1)), kosten × (1 + 1% · (level − 1))
//   schade       wapenbasis · variant · 1,12^(T−1) · (1 + 0,8% · (level − 1)) · aanval · zone · graad · krit · open · publiek
//   trefkans     basis + 0,25% · (level_a − level_v) + zone + 8% · woede + 5% wissel + 15% open − 15% verdedigt − voorspelbaar − gewicht,
//                tussen 10% en 95% (voorspelbaar: dezelfde aanval 3× of vaker achter elkaar, −8% per keer)
//   pantser      doorgelaten = ruw · (1 − bescherming_soort · (1 − doorslag)), bescherming max 75%
//   slijtage     stevigheid −= ruw · breek; op = stuk ligt eraf (alleen dit gevecht)
// T is de tier: het gebied waar het spul vandaan komt. Zelfde tier = zelfde prijsklasse.
//
// De delen staan in balans/: getallen, spullen (wapens, pantser, schilden), strijder (kansen en
// verwachte schade), tactieken (hoe hij kiest), duel (het naspelen).
export { GROEI, MAX_BESCHERMING, BESCHERMING_PER_TIER, BLOK_PER_TIER, MAX_BLOK, tierMaal, GEBIEDEN, levelVoorGebied, AANVAL, ZONE, GRAAD, KRIT, RITME, RUST, ADEM, PUBLIEK, AFSTAND } from "./balans/getallen.js";
export { WAPEN, PANTSER, SCHILD, PLEKKEN, wapenVan, pantserVan, schildVan, tegen, set } from "./balans/spullen.js";
export { strijder, kost, voorspelbaar, trefkans, verwacht } from "./balans/strijder.js";
export { TACTIEKEN } from "./balans/tactieken.js";
export { duel, simuleer } from "./balans/duel.js";
