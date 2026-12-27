// De bouwstenen van een spreuk (recepten: bouw.js). EFFECT: wat er kan gebeuren, met of zonder getal ("duw:2").
// doe(m, n, doel, e, k): m is de motor (../../vaardigheden.js), doel wie geraakt is (leeg bij jezelf), e de treffer,
// k de kracht van een spreuk voor jezelf. tekst(n): in woorden, na "wie geraakt is," of na "jij".
const gemiddeld = (m) => (m.ik.W.schade[0] + m.ik.W.schade[1]) / 2;
const beurten = (n) => (n === 1 ? "een beurt" : `${n} beurten`), vakken = (n) => (n === 1 ? "een vak" : `${n} vakken`);
const wond = (soort, deel, tekst) => ({ doe: (m, n, doel) => m.gif(doel, n, Math.round(gemiddeld(m) * deel), soort), tekst: (n) => tekst.replace("*", beurten(n)) });
const echt = (doel, e) => !e.geblokt && (doel.grootte ?? 1) === 1;

export const EFFECT = {
  // ---- bij wie geraakt is
  brand: wond("brand", 0.2, "brandt *"), gif: wond("gif", 0.17, "is * vergiftigd"), bloed: wond("bloed", 0.18, "bloedt *"), vorst: wond("vorst", 0.16, "is * bevroren"), vloek: wond("vloek", 0.17, "is * vervloekt"),
  mank: { doe: (m, n, doel) => m.raakt(doel, "mank"), tekst: () => "wordt mank" },
  zwak: { doe: (m, n, doel) => m.raakt(doel, "zwak"), tekst: () => "slaat slapper" },
  moe: { doe: (m, n, doel) => m.moe(doel, n), tekst: (n) => `verliest ${n} uithouding` },
  duw: { doe: (m, n, doel) => m.duw(doel, n), tekst: (n) => `vliegt ${vakken(n)} achteruit` },
  vast: { doe: (m, n, doel, e) => (echt(doel, e) ? m.vast(doel, "bijl") : m.moe(doel, 12)), tekst: () => "zit een beurt vast (een maat met een bijl hakt hem los)" },
  suf: { doe: (m, n, doel, e) => { if (m.R() < n && echt(doel, e)) m.suf(doel); }, tekst: (n) => `heeft ${Math.round(n * 100)}% kans om verdoofd te raken` },
  stil: { doe: (m, n, doel) => m.stil(doel, n), tekst: (n) => `kan ${beurten(n)} geen vaardigheid gebruiken` },
  zuig: { doe: (m, n, doel, e) => m.herstel(m.ik, { hp: e.schade * n }), tekst: (n) => `geeft jou ${Math.round(n * 100)}% van de schade als leven` },
  slurp: { doe: (m, n, doel) => { m.moe(doel, n); m.herstel(m.ik, { sta: n }); }, tekst: (n) => `geeft jou ${n} van zijn uithouding` },
  // ---- vooraf (m.hij is het doelwit), of bij wie geraakt is
  trek: { doe: (m, n, doel) => { for (const v of doel ? [doel] : m.vijanden(6)) if (doel || v === m.hij || Math.abs(v.x - m.hij.x) <= 2) m.trek(v, n); }, tekst: (n, na) => `${na ? "wordt" : "trekt hem"} ${vakken(n)} naar je toe${na ? " getrokken" : ""}` },
  naar: { doe: (m) => m.naar(m.hij), tekst: () => "komt meteen naast hem terecht" },
  offer: { doe: (m, n) => m.offer(m.ik.maxHp * n), tekst: (n) => `geeft ${Math.round(n * 100)}% van je eigen leven` },
  // ---- bij jezelf
  hp: { doe: (m, n, d, e, k) => m.herstel(m.ik, { hp: m.ik.maxHp * n * k }), tekst: () => "krijgt leven terug" },
  sta: { doe: (m, n, d, e, k) => m.herstel(m.ik, { sta: n * k }), tekst: () => "krijgt uithouding terug" },
  schild: { doe: (m) => m.schild(), tekst: () => "staat meteen in de verdediging" },
  focus: { doe: (m, n) => m.focus(n), tekst: (n) => `krijgt ${n} focus (je raakt vaker, en vaker kritiek)` },
  combo: { doe: (m) => m.combo(), tekst: () => "hebt meteen een combo (je volgende aanval komt zwaar aan)" },
  lading: { doe: (m, n, d, e, k) => m.lading(n * k), tekst: () => "doet met je volgende rake klap veel meer schade" },
  terug: { doe: (m, n) => m.terug(n), tekst: (n) => `springt ${vakken(n)} terug` },
  schoon: { doe: (m) => m.schoon(m.ik), tekst: () => "raakt gif, bloed en vuur kwijt" },
  bezield: { doe: (m, n) => m.bezield(n), tekst: () => "houdt wat bezieling over: je volgende move komt eerder" },
  publiek: { doe: (m, n) => m.publiek(n, "Het publiek is betoverd!"), tekst: () => "wint het publiek" },
};

const wondVan = (soort) => ({ doel }) => !!doel.wonden?.includes(soort);
// Een wond telt het hele gevecht: tussen twee spreuken zitten te veel beurten om hem nog open te vinden.
// MITS: wanneer een spreuk harder slaat. stand: jouw focus en treffers op rij van voor de spreuk; ver: vakken tussen jullie.
export const MITS = {
  brandt: { als: wondVan("brand"), tekst: "Veel harder als hij dit gevecht al gebrand heeft" },
  bloedt: { als: wondVan("bloed"), tekst: "Veel harder als hij dit gevecht al gebloed heeft" },
  giftig: { als: wondVan("gif"), tekst: "Veel harder als hij dit gevecht al vergiftigd was" },
  koud: { als: ({ doel }) => !!doel.wonden?.includes("vorst") || doel.mank != null, tekst: "Veel harder als hij mank is, of dit gevecht al bevroren was" },
  gewond: { als: ({ doel }) => doel.hp < doel.maxHp * 0.45, tekst: "Veel harder als hij minder dan de helft van zijn leven heeft" },
  gezond: { als: ({ doel }) => doel.hp >= doel.maxHp * 0.75, tekst: "Veel harder als hij nog bijna niets heeft opgelopen" },
  metaal: { als: ({ doel }) => (doel.stukken?.length ?? 0) >= 4, tekst: "Harder als hij helemaal in het pantser zit" },
  blokt: { als: ({ doel }) => !!doel.verdedigt, tekst: "Veel harder als hij zich verdedigt" },
  ikgewond: { als: ({ ik }) => ik.hp < ik.maxHp * 0.5, tekst: "Veel harder als jij minder dan de helft van je leven hebt" },
  ver: { als: ({ ver }) => ver >= 4, tekst: "Harder vanaf 4 vakken afstand" },
  focus: { als: ({ stand }) => (stand.focus ?? 0) > 0, tekst: "Veel harder als je net gemist hebt" },
  combo: { als: ({ stand }) => (stand.reeks ?? 0) >= 2, tekst: "Veel harder na twee treffers op rij" },
  laat: { als: ({ g }) => g.ronde >= 5, tekst: "Harder vanaf de vijfde ronde" },
  gok: { tekst: "Een gok: heel hard, of juist heel zacht" },
};
