// Wat een clan van zijn oorlog ziet (voor het scherm: schermen/clan/oorlog.js). Vechtwaarden en de speelstijl zelf
// blijven op de server; van een ghost zie je hoe hij eruitziet, zijn level en in een paar woorden hoe hij vecht.
import { AANVALLEN_PER, DUUR, ZOEKTIJD } from "../../src/data/clanoorlog.js";
import { KARAKTERS } from "../../src/data/nepclans.js";
import { stijlTekst } from "../../src/spel/speelstijl.js";

const VERLEDEN = 8;
const ANDER = { a: "b", b: "a" };
const zicht = ({ waarden, intro: _, ...v }) => ({ ...v, stijl: v.speler ? stijlTekst(waarden?.stijl) : KARAKTERS[waarden?.brein] ?? null });

// { doetMee, strijders, zoekt: { klaar } | null, nu: null | { id, tegen, computer, van, tot, n, ik, over, wij, zij, ploeg, vijanden, log }, buit, vorige: [...] }
export function overzicht(M, C, L) {
  const P = M.mijnPlek(L.pid, C.id), z = P ? null : M.zoekt(C.id);
  return {
    doetMee: !M.rust(L.pid), strijders: M.ploeg(C.id).length, zoekt: z && { klaar: z.t + ZOEKTIJD }, duur: DUUR,
    nu: P && oorlog(M, P), buit: M.teHalen(L.pid).length,
    vorige: M.rijen("SELECT * FROM oorlog WHERE (a = ? OR b = ?) AND uitslag IS NOT NULL ORDER BY id DESC LIMIT ?", C.id, C.id, VERLEDEN).map((r) => {
      const O = M.lees(r), k = O.a === C.id ? "a" : "b", { winst } = O.uitslag;
      return { id: O.id, t: O.tot, tegen: O.wie[ANDER[k]], wij: O.uitslag[k].sterren, zij: O.uitslag[ANDER[k]].sterren, uitslag: !winst ? "gelijk" : winst === k ? "winst" : "verlies" };
    }),
  };
}

function oorlog(M, { O, kant, nr, over }) {
  const ander = ANDER[kant], A = M.aanvallen(O), punten = M.punten(O, A);
  const deel = Object.fromEntries(["a", "b"].map((k) => [k, M.rijen("SELECT nr, pid, vechter FROM oorlogdeel WHERE oorlog = ? AND kant = ? ORDER BY nr", O.id, k).map((d) => ({ nr: d.nr, ...zicht(JSON.parse(d.vechter)) }))]));
  const naam = (k, i) => deel[k].find((d) => d.nr === i)?.naam ?? "Iemand";
  // beste: het beste gevecht van de ander tegen deze strijder: { sterren, deel, door }
  const beste = (van, i) => { const b = punten[van].beste[i]; return b ? { sterren: b.sterren, deel: b.deel, door: naam(van, b.wie) } : null; };
  return {
    id: O.id, tegen: O.wie[ander], computer: !O[ander], van: O.van, tot: O.tot, n: O.n, ik: nr, over,
    wij: stand(punten[kant]), zij: stand(punten[ander]),
    ploeg: deel[kant].map((d) => ({ ...d, over: AANVALLEN_PER - A.filter((x) => x.kant === kant && x.wie === d.nr).length, beste: beste(ander, d.nr) })),
    vijanden: deel[ander].map((d) => ({ ...d, beste: beste(kant, d.nr) })),
    log: A.filter((x) => x.klaar).reverse().slice(0, 30).map((x) => ({ t: x.t, wij: x.kant === kant, wie: naam(x.kant, x.wie), doel: naam(ANDER[x.kant], x.doel), sterren: x.sterren, deel: x.deel })),
  };
}
const stand = ({ sterren, deel }) => ({ sterren, deel });
