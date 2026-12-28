// Oud spul (spel/achterstand.js): wie doorloopt zonder iets nieuws, merkt het. Verbeteren en bijzonder spul houden het langer
// bij, een tweegevecht of raid telt het niet mee, en wat je in beeld ziet klopt met het gevecht.
import { faal } from "./hulp.js";
import { halverwege, kansVan } from "./hulp/ver.js";
import { REGELS, bouwOpzet } from "../../src/data/gevechten.js";
import { ITEMS } from "../../src/data/items.js";
import { SETS } from "../../src/data/items/episch.js";
import { geef, itemVan, waarden, isLeeg } from "../../src/spel/inventaris.js";
import { teltVoor, nrVan, veroudert } from "../../src/spel/achterstand.js";
import { vechtwaarden, nrNu } from "../../src/spel/winkel.js";
import { oudTekst, oudGedragen } from "../../src/ui/stats/oud.js";

const wil = (waar, m) => { if (!waar) faal(`achterstand: ${m}`); };
const id = (nr) => Object.values(REGELS).find((G) => G.nr === nr).id, SLOTS = { wapen: "zwaard-a", schild: "schild-a", helm: "helm-a", pantser: "borst-a", armen: "armen-a", benen: "benen-a" };
const met = (nr, van, niveau, episch = false) => {
  const s = halverwege(nr), set = Object.values(SETS).find((S) => S.gebied === id(van)).id;
  for (const [slot, deel] of Object.entries(SLOTS)) s.aan[slot] = geef(s, episch ? `${set}-${slot}` : `${id(van)}-${deel}`, { niveau }).uid;
  return s;
};
// elk wapen, schild en pantser weet uit welk gebied het komt
for (const it of ITEMS) if (!isLeeg(it.id) && veroudert(waarden({ basis: it.id }))) wil(nrVan(it) >= 1 && nrVan(it) <= 10, `${it.id} hoort bij geen gebied (waar, vondst of tier)`);
{
  const x = { basis: "castellum-borst-a" }, it = itemVan(x), t = (nr, extra = {}) => teltVoor({ ...x, ...extra }, it, nr);
  wil(t(3) === 1 && t(1) === 1 && t(null) === 1, "spul uit het gebied zelf (of een later) telt niet helemaal mee");
  wil(t(4) < 1 && t(5) < t(4) && t(6) < t(5), "hoe ouder, hoe minder: dat klopt niet");
  wil(t(5, { niveau: 5 }) > t(5) && t(5, { zeldzaam: "episch" }) > t(5), "verbeterd of episch spul houdt het niet langer bij");
}
{ // in beeld en in het gevecht hetzelfde, en niet bij een raid of tweegevecht
  const s = met(6, 3, 0), ik = bouwOpzet(s, "kust", 0, 1).opzet.strijders[0], v = vechtwaarden(s, s.aan, nrNu(s));
  wil(JSON.stringify(ik.W.schade) === JSON.stringify(v.W.schade) && ik.blok === v.blok, "het scherm toont andere getallen dan het gevecht");
  wil(ik.W.schade[1] < vechtwaarden(s).W.schade[1], "oud spul slaat in het gevecht even hard");
  wil(oudTekst(s.inventaris.find((x) => x.uid === s.aan.wapen), s) && oudGedragen(s) && !oudGedragen(met(6, 6, 0)), "het scherm zegt niet (of te vaak) dat je spullen oud zijn");
}
// met alles uit gebied 3 kom je niet door gebied 6, ook niet helemaal verbeterd; nieuw, verbeterd en episch loont
const win = (s) => { let t = 0; for (const n of [0, 1, 2]) t += kansVan(s, "kust", n, 60); return Math.round(t / 3); };
const k = { oud: win(met(6, 3, 5)), oudEpisch: win(met(6, 3, 5, true)), nieuw: win(met(6, 6, 0)), beter: win(met(6, 6, 5)), episch: win(met(6, 6, 0, true)) };
console.log(`  in gebied 6: alles uit gebied 3 op +5 ${k.oud}%, de epische set van toen op +5 ${k.oudEpisch}%; nieuw ${k.nieuw}%, nieuw op +5 ${k.beter}%, de nieuwe epische set ${k.episch}%`);
wil(k.oud <= k.nieuw - 15, "spul uit gebied 3 is in gebied 6 nog bijna zo goed als nieuw");
wil(k.oudEpisch < k.episch - 10, "een epische set uit gebied 3 is in gebied 6 nog bijna zo goed als die van daar");
wil(k.beter >= k.nieuw + 15 && k.episch >= k.nieuw + 8, "verbeteren of een epische set loont te weinig");
