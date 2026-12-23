// Het prikbord (data/klussen.js): welke klussen er vandaag hangen, hoe ver je bent en wat je krijgt.
//   save.prikbord = { dag, gebied, tel: { klus: hoe vaak }, vol, week }
//     dag, gebied   van welke dag de telling is, en hoe ver je toen was (dat ligt vast tot morgen)
//     vol           op hoeveel dagen je alles afhad
//     week          de laatste week waarin je de baas van de week versloeg
// Puur; de tijd komt van buiten (nu), want de server rekent hetzelfde uit (GROOTBOEK).
import { toeval, hash } from "./toeval.js";
import { verdienKist, kistVan } from "./buit.js";
import { REGELS, versteGebied } from "../data/gevechten.js";
import { PLEKKEN } from "../data/kaart.js";
import { KLUSSEN, SOORTEN, PER_KLUS, VOLLE_WEEK, WEEKBAZEN } from "../data/klussen.js";

const DAG = 86400_000, UUR = 3600_000;
export const leegPrikbord = () => ({ dag: 0, gebied: null, tel: {}, vol: 0, week: 0 });
export const dagVan = (nu) => Math.floor((nu + UUR) / DAG);              // een dag begint om middernacht (wintertijd)
export const weekVan = (nu) => Math.floor((dagVan(nu) + 3) / 7);         // een week begint op maandag
export const totMorgen = (nu) => (dagVan(nu) + 1) * DAG - UUR - nu;
export const dagenTotMaandag = (nu) => 7 - ((dagVan(nu) + 3) % 7);
export const prikbordOpen = (save) => (save.voortgang?.woud ?? 0) >= 4 || (save.ronde ?? 0) > 0;   // eerst leren vechten

export const weekbaas = (nu) => WEEKBAZEN[weekVan(nu) % WEEKBAZEN.length];
export const weekbaasGehad = (save, nu) => save.prikbord?.week === weekVan(nu);

// De klussen van vandaag: [{ id, gebied, tekst, icoon, doel, stand, klaar }]. Verandert niets aan de save.
export function klussen(save, nu) {
  const dag = dagVan(nu), B = save.prikbord, bezig = B?.dag === dag, ver = bezig ? B.gebied : versteGebied(save).id;
  const r = toeval(hash(`prikbord:${dag}`));
  return SOORTEN.map((soort) => {
    const lijst = Object.keys(KLUSSEN).filter((id) => KLUSSEN[id].soort === soort), worp = r(), tweede = r();
    let id = lijst[Math.floor(worp * lijst.length)];
    if (KLUSSEN[id].kan && !KLUSSEN[id].kan(save) && !B?.tel[id]) id = lijst[0];
    const K = KLUSSEN[id], open = Object.values(REGELS).filter((G) => G.nr <= REGELS[ver].nr);
    const gebied = soort === "waar" ? open[Math.floor(tweede * open.length)].id : null, stand = bezig ? Math.min(K.doel, B.tel[id] ?? 0) : 0;
    return { id, gebied, tekst: gebied ? K.tekst.replace("{gebied}", PLEKKEN[gebied].naam) : K.tekst, icoon: K.icoon, doel: K.doel, stand, klaar: stand >= K.doel };
  });
}
export const klusGoud = (save, nu) => Math.round(REGELS[save.prikbord?.dag === dagVan(nu) ? save.prikbord.gebied : versteGebied(save).id].vrij.beloning * PER_KLUS);

// Een gevecht is voorbij: tel het mee. Roep dit aan vóór naGevecht() en verwerk(): het kijkt naar de save van
// tijdens het gevecht. Geeft wat er in beeld moet, { klaar: [tekst], goud, kisten, vol }, of null.
export function telKlussen(save, gebied, n, uit, nu) {
  if (!uit.gewonnen || !prikbordOpen(save) || ["oorlog", "stropop"].includes(n?.modus) || n?.id === "duel") return null;
  save.prikbord ??= leegPrikbord();
  const B = save.prikbord, dag = dagVan(nu);
  const lijst = klussen(save, nu), goud = klusGoud(save, nu);
  if (B.dag !== dag) Object.assign(B, { dag, gebied: versteGebied(save).id, tel: {} });
  const klaar = [];
  for (const k of lijst) {
    if (k.klaar || (k.gebied && k.gebied !== gebied) || !KLUSSEN[k.id].telt(uit, n, save)) continue;
    B.tel[k.id] = k.stand + 1;
    if (B.tel[k.id] >= k.doel) { klaar.push(k.tekst); save.goud += goud; }
  }
  if (!klaar.length) return null;
  const vol = lijst.every((k) => (B.tel[k.id] ?? 0) >= k.doel), kisten = [];
  if (vol) { B.vol++; for (let i = 0; i < (B.vol % VOLLE_WEEK ? 1 : 2); i++) kisten.push(verdienKist(save, kistVan(B.gebied))); }
  return { klaar, goud: goud * klaar.length, kisten, vol };
}

// Je versloeg raid id. Is dat de baas van de week, en is het de eerste keer deze week? Dan een tweede kist van hem.
export function telWeekbaas(save, id, kist, nu) {
  if (weekbaas(nu) !== id || weekbaasGehad(save, nu)) return null;
  save.prikbord ??= leegPrikbord();
  save.prikbord.week = weekVan(nu);
  return verdienKist(save, kist);
}
