// Draait in de browser (scripts/ui.js): zoekt op het huidige scherm naar wat stuk is en geeft een
// lijst met zinnen terug. Leeg is goed.
export function keur() {
  const mis = [], W = innerWidth, H = innerHeight;
  const zicht = (e) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && e.getBoundingClientRect().width > 0;
  const naam = (e) => { const t = (e.innerText || e.title || "").replace(/\s+/g, " ").trim().slice(0, 30); return `.${String(e.className).trim().split(/\s+/).slice(0, 2).join(".")}${t ? ` "${t}"` : ""}`; };
  const doos = (e) => e.getBoundingClientRect();
  // zit het in iets dat scrolt (of scrolt de hele pagina), dan mag het buiten beeld liggen
  const scrolt = (e, as) => { for (let p = e.parentElement; p; p = p.parentElement) { const s = getComputedStyle(p); if (/auto|scroll/.test(as === "x" ? s.overflowX : s.overflowY)) return p; } return as === "y" && document.documentElement.scrollHeight > H + 1 ? document.documentElement : null; };

  // 1. woorden die nooit in beeld horen, en tekst die uit zijn knop, chip of het scherm loopt
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) {
    const n = w.currentNode, e = n.parentElement;
    if (!n.data.trim() || !e || /^(SCRIPT|STYLE)$/.test(e.tagName) || !zicht(e)) continue;
    if (/\b(null|undefined|NaN)\b|\[object/.test(n.data)) mis.push(`"${n.data.trim().slice(0, 40)}" in beeld bij ${naam(e)}`);
    const r = document.createRange(); r.selectNodeContents(n); const t = r.getBoundingClientRect(), k = e.closest("button, .chip, .titelbord, .geld, .kaartje");
    if (!t.width) continue;
    // te klein om te lezen (het podium zelf is geschaald en telt niet mee)
    if (parseFloat(getComputedStyle(e).fontSize) < 6 && !e.closest(".stage, .spelhud, kbd")) mis.push(`onleesbaar klein: ${naam(e)}`);
    // een woord dat halverwege afbreekt (in een bericht mag dat: wat een speler typt, kan langer zijn dan het wolkje)
    if (!/^(TEXTAREA|INPUT)$/.test(e.tagName) && !e.closest(".tekstwolk")) for (const m of n.data.matchAll(/[\p{L}\d]{4,}/gu)) { r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length); const l = [...r.getClientRects()]; if (l.length > 1 && l.at(-1).top > l[0].top + 2) mis.push(`"${m[0]}" breekt af in ${naam(e)}`); }
    // afgekapt met … of achter een rand die knipt: dan loopt het nergens overheen
    let knipt = false; for (let p = e; p && p !== k?.parentElement; p = p.parentElement) if (getComputedStyle(p).overflowX !== "visible") knipt = true;
    // hard afgeknipt in een knop (zonder …)
    if (k && knipt) for (let p = e; p && p !== k.parentElement; p = p.parentElement) { const s = getComputedStyle(p), q = doos(p); if (s.overflowX === "visible") continue; if ((s.textOverflow !== "ellipsis" || /flex|grid/.test(s.display)) && !/auto|scroll/.test(s.overflowX) && (t.left < q.left - 1 || t.right > q.right + 1)) mis.push(`tekst afgeknipt in ${naam(k)}`); break; }
    // onder of boven weggevallen in een knop die te laag is geworden
    if (k && knipt && getComputedStyle(k).overflowY === "hidden" && (t.bottom > doos(k).bottom + 2 || t.top < doos(k).top - 2)) mis.push(`tekst valt weg in ${naam(k)}`);
    if (k && !knipt && !k.matches(".speld, .mikz") && !e.matches("kbd, .geld .delta")) { const q = doos(k); if (t.left < q.left - 2 || t.right > q.right + 2 || t.top < q.top - 3 || t.bottom > q.bottom + 3) mis.push(`tekst loopt uit ${naam(k)}`); }
    if (!knipt && !e.closest(".stage") && !scrolt(e, "x") && (t.left < -2 || t.right > W + 2)) mis.push(`tekst loopt uit beeld: ${naam(e)}`);
  }
  // (wat er van je geld af gaat, .delta, zweeft met opzet even onder zijn vakje)
  // 2. knoppen: helemaal in beeld, en niets eroverheen (behalve een paneel of venster dat je kunt sluiten)
  for (const b of document.querySelectorAll("button")) {
    if (!zicht(b) || b.closest(".kaartvlak")) continue;      // spelden op een kaart die je kunt schuiven
    const q = doos(b);
    if ((!scrolt(b, "x") && (q.left < -2 || q.right > W + 2)) || (!scrolt(b, "y") && (q.top < -2 || q.bottom > H + 2))) { mis.push(`knop buiten beeld: ${naam(b)}`); continue; }
    const x = q.left + q.width / 2, y = q.top + q.height / 2, bak = scrolt(b, "y");
    if (x < 0 || y < 0 || x > W || y > H) continue;
    if (bak && bak !== document.documentElement) { const s = doos(bak); if (y < s.top + bak.clientTop || y > s.top + bak.clientTop + bak.clientHeight) continue; }
    if (b.disabled) continue;
    const op = document.elementFromPoint(x, y);
    if (!op || b.contains(op)) continue;
    // een vaste balk onderin een scrollend paneel: je kunt de knop erachter vandaan scrollen
    let vast = false; for (let k = op; k && k !== bak; k = k.parentElement) if (getComputedStyle(k).position === "sticky" && bak?.contains(k)) vast = true;
    if (vast) continue;
    const laag = op.closest(".zijpaneel, .overlaag, .wijzer");
    if (laag && (laag.matches(".pauze, .paneellaag, .wijzer") || laag.querySelector(".zpsluit"))) continue;
    mis.push(`${naam(b)} ligt achter ${naam(op)}`);
  }
  // 3. het pult van een gevecht past altijd helemaal: daar scrol je niet (een drankje onder de rand vind je nooit)
  for (const b of document.querySelectorAll(".pult button")) if (zicht(b) && doos(b).bottom + scrollY > H + 1) mis.push(`onder de rand van het gevecht: ${naam(b)}`);
  // 4. wat over het gevecht heen hangt, valt niet over elkaar
  const los = [...document.querySelectorAll(".stage:not(.verborgen) :is(.beurtrij, .terreinbord, .tempoknop, .wbord, .voornemen, .kreetknop)")].filter(zicht);
  los.forEach((a, i) => { const p = doos(a); for (const b of los.slice(i + 1)) { const q = doos(b); if (Math.min(p.right, q.right) - Math.max(p.left, q.left) > 2 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 2) mis.push(`${naam(a)} valt over ${naam(b)}`); } });
  return mis;
}
