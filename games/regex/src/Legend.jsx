// De legenda: alle regex-regels op een rij, met uitleg en een voorbeeld.
// Wat je in je huidige regex gebruikt, licht op. Klik op een regel om hem in te voegen.
import { useState } from "react";
import { collect } from "./engine.js";

// kind = kleur van de wagon op het spoor (zelfde kleuren als in het diagram)
// lv   = het level waarin deze regel wordt uitgelegd (null: komt in geen level aan bod, alleen bij "Alles")
export const LEGEND = [
  {
    title: "Tekens",
    items: [
      { tok: "abc", lv: 1, kind: "lit", name: "Gewone tekens", text: "Pakken precies deze tekens, in deze volgorde.", ex: "`kat` vindt “kat” in “kater”", ins: "", use: (u) => u.lit },
      { tok: ".", lv: 2, kind: "any", name: "Joker", text: "Pakt één willekeurig teken.", ex: "`b.l` → bal, bel, b3l", ins: ".", use: (u) => u.any },
      { tok: "\\.", lv: 21, kind: "lit", name: "Gewoon maken", text: "Een \\ voor een speciaal teken maakt het weer gewoon: `\\.` is een echte punt, `\\[` een echt blokhaakje, `\\+` een plus.", ex: "`3\\.5` → “3.5”, niet “375”", ins: "\\", use: (u) => u.escaped },
    ],
  },
  {
    title: "Keuzevakjes (één teken)",
    items: [
      { tok: "[abc]", lv: 5, kind: "class", name: "Eén van deze", text: "Pakt één teken, en dat moet een van de tekens tussen de blokhaken zijn.", ex: "`p[ao]t` → pat, pot", ins: "[]", caret: 1, use: (u) => u.cls },
      { tok: "[a-z]", lv: 6, kind: "class", name: "Van … tot", text: "Een streepje maakt een bereik. Combineren mag: `[a-zA-Z0-9]`.", ex: "`[0-9]` → elk cijfer", ins: "[-]", caret: 1, use: (u) => u.range },
      { tok: "[^abc]", lv: 7, kind: "class", name: "Alles behalve", text: "Een ^ direct na [ draait het om: één teken dat níet in de lijst staat.", ex: "`[^;]*` → alles tot de eerste ;", ins: "[^]", caret: 2, use: (u) => u.negcls },
      { tok: "\\d", lv: 8, kind: "class", name: "Cijfer", text: "Eén cijfer, hetzelfde als `[0-9]`. `\\D` is juist geen cijfer.", ex: "`\\d\\d` → 42", ins: "\\d", use: (u) => u.esc.d || u.esc.D },
      { tok: "\\w", lv: 8, kind: "class", name: "Woordteken", text: "Een letter, cijfer of _. `\\W` is juist geen woordteken.", ex: "`\\w+` → “hallo_2”", ins: "\\w", use: (u) => u.esc.w || u.esc.W },
      { tok: "\\s", lv: 8, kind: "class", name: "Witruimte", text: "Een spatie, tab of nieuwe regel. `\\S` is juist geen witruimte.", ex: "`a\\sb` → “a b”", ins: "\\s", use: (u) => u.esc.s || u.esc.S },
    ],
  },
  {
    title: "Herhalen (achter iets)",
    items: [
      { tok: "?", lv: 11, kind: "rep", name: "Misschien", text: "Het stuk ervoor 0 of 1 keer.", ex: "`kleurs?` → kleur, kleurs", ins: "?", use: (u) => u.opt },
      { tok: "*", lv: 10, kind: "rep", name: "Nul of meer", text: "Het stuk ervoor zo vaak als je wilt, ook nul keer.", ex: "`bo*k` → bk, bok, book", ins: "*", use: (u) => u.star },
      { tok: "+", lv: 9, kind: "rep", name: "Eén of meer", text: "Het stuk ervoor minstens één keer.", ex: "`hm+` → hm, hmmm", ins: "+", use: (u) => u.plus },
      { tok: "{n}", lv: 12, kind: "rep", name: "Precies n keer", text: "`{4}` precies 4 keer, `{2,4}` 2 tot 4 keer, `{2,}` 2 of meer keer.", ex: "`\\d{4}` → 2024", ins: "{}", caret: 1, use: (u) => u.count },
      { tok: "*?", lv: null, kind: "rep", name: "Zo weinig mogelijk", text: "Een ? achter *, + of {…} maakt de herhaling “lui”: hij pakt zo weinig mogelijk.", ex: "`<.+?>` → alleen “<b>” in “<b>x</b>”", ins: "?", use: (u) => u.lazy },
    ],
  },
  {
    title: "Stations (pakken geen teken)",
    items: [
      { tok: "^", lv: 3, kind: "station", name: "Begin", text: "Hier moet de tekst beginnen.", ex: "`^st` → start, níet kast", ins: "^", use: (u) => u.anchor.start },
      { tok: "$", lv: 4, kind: "station", name: "Eind", text: "Hier moet de tekst ophouden.", ex: "`er$` → bakker, níet erwt", ins: "$", use: (u) => u.anchor.end },
      { tok: "\\b", lv: 17, kind: "station", name: "Woordgrens", text: "De plek tussen een woordteken en iets anders (spatie, leesteken, begin of eind). `\\B` is juist géén woordgrens.", ex: "`\\bkat\\b` → “de kat”, níet “kater”", ins: "\\b", use: (u) => u.anchor.word || u.anchor.notword },
    ],
  },
  {
    title: "Groepen en wissels",
    items: [
      { tok: "( )", lv: 13, kind: "group", name: "Groep", text: "Maakt van een paar wagons één geheel, en onthoudt wat erin past (groep 1, 2, …). Een herhaling erachter geldt voor de hele groep.", ex: "`(ha)+` → haha", ins: "()", caret: 1, use: (u) => u.group },
      { tok: "|", lv: 14, kind: "group", name: "Wissel", text: "Het ene spoor óf het andere. Zet haakjes eromheen als de rest voor alle sporen geldt.", ex: "`^(kat|hond)$`", ins: "|", use: (u) => u.alt },
      { tok: "(?: )", lv: null, kind: "group", name: "Groep zonder nummer", text: "Een groep die niets onthoudt: handig als je alleen wilt herhalen of een wissel wilt afbakenen.", ex: "`(?:ab)+` → abab", ins: "(?:)", caret: 3, use: (u) => u.nc },
      { tok: "\\1", lv: 18, kind: "ref", name: "Terugverwijzing", text: "Nog een keer precies wat groep 1 pakte (\\2 voor groep 2, enz.).", ex: "`(.)\\1` → “oo” in boot", ins: "\\1", use: (u) => u.backref },
    ],
  },
  {
    title: "Vooruitkijken (pakt niets)",
    items: [
      { tok: "(?= )", lv: 20, kind: "look", name: "Hierna moet …", text: "Kijkt vooruit: wat erin staat moet hierna komen, maar de trein rijdt niet verder. Handig voor meerdere eisen tegelijk.", ex: "`^(?=.*\\d)` → er zit ergens een cijfer in", ins: "(?=)", caret: 3, use: (u) => u.ahead },
      { tok: "(?! )", lv: 21, kind: "neg", name: "Hierna mag níet …", text: "Kijkt vooruit en eist dat het er níet komt.", ex: "`^(?!.*test)` → nergens “test”", ins: "(?!)", caret: 3, use: (u) => u.notahead },
    ],
  },
];

// Wat gebruikt deze regex? (op basis van de boom van de engine)
export function usage(parsed, pattern) {
  const u = { esc: {}, anchor: {} };
  if (!parsed?.ast) return u;
  for (const n of collect(parsed.ast)) {
    const src = pattern.slice(n.from, n.to);
    if (n.type === "lit") { u.lit = true; if (src.includes("\\")) u.escaped = true; }
    if (n.type === "any") u.any = true;
    if (n.type === "class") {
      if (n.items.length === 1 && n.items[0].esc && src.startsWith("\\")) u.esc[n.items[0].esc] = true;
      else {
        u.cls = true;
        if (n.negated) u.negcls = true;
        if (n.items.some((it) => it.from !== undefined)) u.range = true;
        for (const it of n.items) if (it.esc) u.esc[it.esc] = true;
      }
    }
    if (n.type === "anchor") u.anchor[n.kind] = true;
    if (n.type === "backref") u.backref = true;
    if (n.type === "alt") u.alt = true;
    if (n.type === "group") { if (n.index) u.group = true; else u.nc = true; }
    if (n.type === "look") { if (n.negate) u.notahead = true; else u.ahead = true; }
    if (n.type === "repeat") {
      if (n.lazy) u.lazy = true;
      if (n.min === 0 && n.max === 1) u.opt = true;
      else if (n.min === 0 && n.max === Infinity && src.endsWith("*") ) u.star = true;
      else if (n.min === 1 && n.max === Infinity && src.endsWith("+")) u.plus = true;
      else if (/\}\??$/.test(src)) u.count = true;
      else if (n.min === 0 && n.max === Infinity) u.star = true;
      else if (n.min === 1 && n.max === Infinity) u.plus = true;
    }
  }
  return u;
}

const Code = ({ children }) => <code className="code">{children}</code>;
function Rich({ text }) {
  return text.split(/(`[^`]+`)/g).map((part, i) =>
    part.startsWith("`") ? <Code key={i}>{part.slice(1, -1)}</Code> : <span key={i}>{part}</span>);
}

// Kleine plaatjes van het spoor, met dezelfde stijl als het grote diagram.
function Mini({ kind }) {
  const box = (cls, label) => (
    <g className={`wagon ${cls}`}>
      <rect x="6" y="6" width="44" height="20" rx="5" />
      <circle cx="15" cy="27" r="3" className="wheel" /><circle cx="41" cy="27" r="3" className="wheel" />
      <text x="28" y="20.5" className="wl" style={{ fontSize: 11 }}>{label}</text>
    </g>
  );
  let body;
  if (kind === "wagon") body = <><path className="track" d="M2 30H54" />{box("lit", "abc")}</>;
  else if (kind === "station") body = <><path className="track" d="M2 30H54" /><g className="station"><rect x="14" y="6" width="28" height="16" rx="4" /><text x="28" y="18" className="wl" style={{ fontSize: 11 }}>^</text></g></>;
  else if (kind === "loop") body = <><path className="track" d="M2 30H54" /><path className="track loop" d="M44 30 C56 30 56 8 28 8 C0 8 0 30 12 30" /><path className="arrow" d="M17 25L11 30L17 35" /></>;
  else if (kind === "bypass") body = <><path className="track" d="M2 18H54" /><path className="track bypass" d="M6 18 C12 34 44 34 50 18" /></>;
  else if (kind === "group") body = <g className="frame group"><rect x="3" y="4" width="50" height="28" rx="8" /></g>;
  else if (kind === "look") body = <g className="frame look"><rect x="3" y="4" width="50" height="28" rx="8" /></g>;
  else if (kind === "neg") body = <g className="frame look neg"><rect x="3" y="4" width="50" height="28" rx="8" /></g>;
  else if (kind === "fail") body = <><path className="track" d="M2 30H54" /><g className="wagon fail"><rect x="6" y="6" width="44" height="20" rx="5" /></g><text x="28" y="21" className="wl" style={{ fontSize: 11, fill: "#fff", textAnchor: "middle", fontWeight: 700 }}>✗</text></>;
  return <svg className="diagram mini" viewBox="0 0 56 38" width="56" height="38" aria-hidden="true">{body}</svg>;
}

const TRACK = [
  { kind: "wagon", text: "Een wagon pakt tekens. De kleur zegt wat voor wagon: blauw = gewone tekens, paars = joker, groen = keuzevakje, oranje = terugverwijzing." },
  { kind: "station", text: "Een station (^, $, \\b) controleert een plek, maar pakt zelf geen teken." },
  { kind: "loop", text: "Een lus terug: deze wagon of groep mag vaker (+, *, {n})." },
  { kind: "bypass", text: "Een omleiding: dit stuk mag je overslaan (?, *, {0,…})." },
  { kind: "group", text: "Oranje stippelkader: een groep. Bovenin staat wat hij onthoudt." },
  { kind: "look", text: "Groen stippelkader: vooruitkijken (?=…). Rood kader: (?!…), dat mag níet komen." },
  { kind: "fail", text: "Rode wagon met ✗: hier ontspoorde de trein. Daaronder staat welk teken hij niet kon pakken." },
];

const SWATCH = { lit: "var(--lit)", any: "var(--any)", class: "var(--cls)", ref: "var(--ref)", station: "var(--station)", rep: "var(--rail)", group: "var(--ref)", look: "var(--cls)", neg: "var(--w-neg, var(--no))" };
// Op lichte stations en sporen (donkere modus) komt donkere tekst, anders wit.
const TOK_INK = { station: "var(--paper)", rep: "var(--paper)" };

const MODE_KEY = "regex-legend-mode";

// level: het level waar je nu bent (of null in de speeltuin); solved(n): heb je level n al opgelost?
export default function Legend({ parsed, pattern, onInsert, onClose, level = null, solved = () => false }) {
  const u = usage(parsed, pattern);
  const [mode, setModeState] = useState(() => localStorage.getItem(MODE_KEY) === "alles" ? "alles" : "kent");
  const setMode = (m) => { setModeState(m); try { localStorage.setItem(MODE_KEY, m); } catch {} };
  const known = (it) => it.lv != null && (it.lv === level || solved(it.lv));
  const all = LEGEND.flatMap((g) => g.items);
  const nKnown = all.filter(known).length, nLater = all.length - nKnown;
  const groups = LEGEND.map((g) => ({ ...g, items: g.items.filter((it) => mode === "alles" || known(it) || it.use(u)) }))
    .filter((g) => g.items.length);
  return (
    <aside className="legend" aria-label="Legenda">
      <div className="legend-head">
        <h2>📖 Legenda</h2>
        {onClose && <button className="btn small ghost" onClick={onClose} aria-label="Legenda sluiten">✕</button>}
      </div>
      <div className="lg-mode" role="group" aria-label="Welke regels laten zien">
        <button className={mode === "kent" ? "on" : ""} aria-pressed={mode === "kent"} onClick={() => setMode("kent")}>Al gehad <span>{nKnown}</span></button>
        <button className={mode === "alles" ? "on" : ""} aria-pressed={mode === "alles"} onClick={() => setMode("alles")}>Laat alles zien <span>{all.length}</span></button>
      </div>
      <p className="legend-tip">
        {mode === "kent" ? "De regels die je in de levels al hebt gehad en uitgelegd kreeg. " : "Alle regels, ook die je nog tegenkomt. "}
        Wat je regex gebruikt, licht op. Klik op een regel om hem in te voegen.
      </p>
      {mode === "kent" && nKnown === 0 && !groups.length && <p className="lg-empty">Je hebt nog geen regels gehad. Begin bij level 1, of kies <b>Laat alles zien</b>.</p>}
      {groups.map((g) => (
        <section key={g.title} className="lg-group">
          <h3>{g.title}</h3>
          <ul>
            {g.items.map((it) => {
              const on = !!it.use(u);
              const isNew = it.lv != null && it.lv === level;
              const later = !known(it);
              return (
                <li key={it.tok}>
                  <button className={`lg-item ${on ? "on" : ""} ${later ? "later" : ""}`} onClick={() => it.ins && onInsert?.(it.ins, it.caret ?? it.ins.length)}
                    disabled={!it.ins} title={it.ins ? `Voeg ${it.ins} in` : undefined}>
                    <span className="lg-tok" style={{ "--sw": SWATCH[it.kind], "--tok-ink": TOK_INK[it.kind] }}>{it.tok}</span>
                    <span className="lg-body">
                      <span className="lg-name"><b>{it.name}</b>
                        {isNew && <span className="lg-new">nieuw in dit level</span>}
                        {on && <span className="lg-used">in jouw regex</span>}
                        {later && <span className="lg-later">{it.lv != null ? `komt in level ${it.lv}` : "extra"}</span>}
                      </span>
                      <span className="lg-text"><Rich text={it.text} /></span>
                      <span className="lg-ex">Voorbeeld: <Rich text={it.ex} /></span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      {mode === "kent" && nLater > 0 && (
        <p className="lg-more">Nog {nLater} {nLater === 1 ? "regel" : "regels"} die je later tegenkomt. <button className="parlink" onClick={() => setMode("alles")}>Laat alles zien</button></p>
      )}
      <section className="lg-group">
        <h3>Op het spoor</h3>
        <ul className="lg-track">
          {TRACK.map((t) => <li key={t.kind}><Mini kind={t.kind} /><span>{t.text}</span></li>)}
        </ul>
      </section>
      <section className="lg-group">
        <h3>Sterren en par</h3>
        <p className="lg-text">Par is de lengte van onze eigen oplossing. Even lang of korter: ★★★. Tot anderhalf keer zo lang: ★★. Opgelost: ★.</p>
      </section>
    </aside>
  );
}
