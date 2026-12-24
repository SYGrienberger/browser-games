// De bouwstenen van het logboek: een regel, en wat je op dat moment gekozen had.
//   { wie: null, tekst }                de verteller
//   { wie: "varro", tekst: '"…"' }      iemand zegt het (id uit logboek/mensen.js; tekst zoals hij is ingesproken)
//   { wie: null, naam, tekst }          iemand van wie je de naam nog niet weet
//   { jij: true, tekst, bij: [id] }     wat jij koos of zei, en tegen wie
import { KEUZES } from "../keuzes.js";
import { VOLGORDE } from "../verhaal/voorwaarden.js";
import { tekstVan, gekozen } from "../../spel/keuzes.js";
import { dief } from "../makkers.js";

const HEEL = /^"[^"]*"$/;
export const v = (tekst) => ({ wie: null, tekst });
export const jij = (tekst, ...bij) => ({ jij: true, tekst, bij });
// Een regel uit een lijst is van iemand anders dan je zou denken: begin van de regel → wie.
export const ANDERS = { "\"Hij heet Spiculus": "lucius", "\"Voor de eed is weglopen": "rufus" };
export const z = (wie, tekst) => ({ wie: Object.entries(ANDERS).find(([t]) => tekst.startsWith(t))?.[1] ?? wie, tekst });
// een lijst waarin alles wat helemaal tussen aanhalingstekens staat van één persoon is
export const lijst = (wie, regels) => (regels ?? []).map((t) => (HEEL.test(t) ? z(wie, t) : v(t)));

// Wat je koos tot en met gevecht n van dit gebied: zo staat er wat er toen gezegd werd, ook als je later anders koos.
export function toen(save, gebied, n) {
  const nr = VOLGORDE.indexOf(gebied);
  return { ...save, keuzes: Object.fromEntries(Object.entries(save.keuzes ?? {}).filter(([id]) => { const K = KEUZES[id], i = VOLGORDE.indexOf(K?.gebied); return K && (i < nr || (i === nr && K.n <= n)); })) };
}

// over wie een keuze gaat, als dat niet zijn eigen id is
const OVER = { dief, buit: () => "okke", bevel: () => "wido", stam: () => "adelmar" };
export const overWie = (save, id) => OVER[id]?.(save) ?? id;
export function keuze(save, id) {
  const O = KEUZES[id].opties[gekozen(save, id)]; if (!O) return [];
  const wie = overWie(save, id);
  return [jij(O.tekst, wie), ...lijst(wie, tekstVan(save, id, O.na))];
}
