// Alleen in een raid of tweegevecht (B.vooraf): de kreten, wat er over de verbinding komt, en jouw zet via de server.
import { wait } from "../../kern/dom.js";
import { maakKreten } from "../../ui/hud/kreten.js";
import { KRETEN } from "../../data/raids.js";
import * as S from "../../kern/geluid.js";

export function maakRaid(B) {
  // kreten naar de andere spelers, en wat er verder over de verbinding komt (kern/raid.js)
  const duel = !B.ploeg, V_ = B.vooraf.verbinding;
  const lijst = KRETEN.map((k, i) => ({ ...k, i })).filter((k) => (duel ? k.duel : !k.alleenDuel));
  B.kreten = maakKreten(B.stage, B.wereld, { F: B.F, kreten: lijst, stuur: (i, d) => V_.roep(i, d), doel: () => B.g.s[B.doel], plek: (id) => { const p = B.ruimte.boven(B.F[id], 215); return [p.x, B.ploeg?.boven(id) ?? p.y]; } });
  let weg_ = [];
  V_.bij = (m) => {
    if (!B.actief()) return;
    if (m.type === "roep") { B.kreten.toon(m.wie, m.i, B.g.s[m.doel]?.naam); if (m.doel) B.ploeg?.wijs(m.doel); if (m.wie !== B.IK) S.speel("klik", { vol: 0.6 }); }
    if (m.type === "verbinding") B.roep("Verbinding kwijt, even opnieuw proberen…");
    if (m.type === "fout" && m.einde) B.roep(m.tekst);
    if (m.tafel?.weg) {
      for (const id of m.tafel.weg) if (!weg_.includes(id) && id !== B.IK) B.roep(`${B.g.s[id].naam} is weg: de computer vecht voor hem verder`);
      weg_ = m.tafel.weg;
    }
  };
}

// jouw zet in een raid: je kiest, de server zet hem in de log en stuurt hem terug. Is je tijd om,
// dan stuurt de server zelf "verdedig" en stoppen we met wachten op de knoppen.
export async function raidZet(B, x) {
  B.zetBanner(x.verdoofd ? "JE BENT VERDOOFD" : "JOUW BEURT");
  const komt = B.vooraf.verbinding.volgende();
  let binnen = false;
  // wat de vijanden van plan lijken, weet alleen de server (die kiest voor ze)
  for (const [id, p] of Object.entries(B.vooraf.verbinding.plannen ?? {})) if (B.g.s[id]) B.g.s[id].plan = p;
  komt.then(() => { binnen = true; B.wachten?.(null); });
  B.toonPlannen = true;
  const a = x.verdoofd ? (await wait(500), "rust") : await B.kiesSpeler();
  B.toonPlannen = false;
  if (a && !binnen) B.vooraf.verbinding.zet({ type: a, doel: B.doelBij(a), ...B.zoneBij(a) });
  const zet_ = await komt;
  B.zetBanner("");
  return zet_;
}
