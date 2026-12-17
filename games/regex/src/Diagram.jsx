// Tekent een regex als spoorlijn: wagons op een spoor, wissels voor |, lussen voor herhalingen,
// stations voor ^ $ \b. Met een "show" laat hij zien welke wagon welke letters pakte.
import { useLayoutEffect, useRef } from "react";
import { LOCO_PARTS } from "./Loco.jsx";
import { describe, times, collect } from "./engine.js";

const FONT = '600 15px ui-monospace, "SF Mono", Menlo, Consolas, monospace';
let ctx;
function textW(t) {
  if (typeof document === "undefined") return t.length * 9.2;
  ctx ??= document.createElement("canvas").getContext("2d");
  ctx.font = FONT;
  return ctx.measureText(t).width;
}

const G = 18;      // spoor tussen wagons
const UP = 46;     // wagon boven het spoor (tot en met het dak)
const BELOW = 32;  // onder het spoor: ballast plus de gepakte letters

// Past de gepakte tekst onder de wagon? Anders inkorten met …
const fit = (t, w) => { const max = Math.max(3, Math.floor((w + 10) / 8.6)); return t.length > max ? t.slice(0, max - 1) + "…" : t; };
const visible = (t) => t.replace(/ /g, "␣").replace(/\n/g, "↵").replace(/\t/g, "⇥");

function label(n) {
  switch (n.type) {
    case "lit": return visible(n.text);
    case "any": return "•";
    case "class": return n.label;
    case "backref": return `\\${n.index}`;
    case "anchor": return { start: "^", end: "$", word: "\\b", notword: "\\B" }[n.kind];
  }
  return "";
}

// ------------------------------------------------------------------ vormen (ook gebruikt in de legenda)

// Echt spoor: ballastbed, dwarsliggers en twee stalen rails. Werkt ook in bochten.
export function Rail({ d, className = "" }) {
  return (
    <g className={`rail ${className}`}>
      <path className="ballast" d={d} />
      <path className="ties" d={d} />
      <path className="steel" d={d} />
      <path className="gauge" d={d} />
      <path className="ties inner" d={d} />
    </g>
  );
}

// Een wagon die op de rails staat (y = hoogte van het spoor).
export function WagonShape({ x, y, w, t, cls = "", children, title }) {
  return (
    <g className={`wagon ${cls}`}>
      {title && <title>{title}</title>}
      <path className="coupler" d={`M${x - 6} ${y - 17}H${x}M${x + w} ${y - 17}H${x + w + 6}`} />
      <rect className="chassis" x={x + 3} y={y - 14} width={w - 6} height="5" rx="2" />
      <rect className="body" x={x} y={y - 40} width={w} height="27" rx="3" />
      <rect className="roof" x={x - 2.5} y={y - 45} width={w + 5} height="6.5" rx="3.2" />
      {[x + 12, x + w - 12].map((cx) => (
        <g key={cx} className="wheelset">
          <circle className="wheel" cx={cx} cy={y - 7.5} r="5.6" />
          <circle className="hub" cx={cx} cy={y - 7.5} r="1.9" />
        </g>
      ))}
      <text x={x + w / 2} y={y - 21.5} className="wl">{t}</text>
      {children}
    </g>
  );
}

// Een stationnetje naast het spoor, met het teken op de gevel.
export function StationShape({ x, y, w, t, name, cls = "", children, title }) {
  return (
    <g className={`station ${cls}`}>
      {title && <title>{title}</title>}
      <rect className="platform" x={x - 1} y={y - 16} width={w + 2} height="6" rx="1.5" />
      <rect className="house" x={x + 4} y={y - 42} width={w - 8} height="26" rx="2" />
      <path className="roof" d={`M${x - 1} ${y - 41}L${x + w / 2} ${y - 56}L${x + w + 1} ${y - 41}Z`} />
      <text x={x + w / 2} y={y - 24} className="wl">{t}</text>
      {name && <text x={x + w / 2} y={y - 61} className="sname">{name}</text>}
      {children}
    </g>
  );
}

// Elke layout: { w, up, down, draw(x, y, out) } met y = hoogte van het spoor.
function layout(n) {
  switch (n.type) {
    case "lit": case "any": case "class": case "backref": {
      const t = label(n);
      const w = Math.max(44, textW(t) + 26);
      return { w, up: UP, down: BELOW, draw: (x, y, out) => out.push({ kind: "wagon", n, x, y, w, t }) };
    }
    case "anchor": {
      const t = label(n);
      const w = Math.max(44, textW(t) + 24);
      return { w, up: 72, down: BELOW, draw: (x, y, out) => out.push({ kind: "station", n, x, y, w, t }) };
    }
    case "seq": {
      if (!n.items.length) return { w: 30, up: 4, down: 4, draw: (x, y, out) => out.push({ kind: "track", d: `M${x} ${y}H${x + 30}` }) };
      const ls = n.items.map(layout);
      const w = ls.reduce((s, l) => s + l.w, 0) + G * (ls.length - 1);
      return {
        w, up: Math.max(...ls.map((l) => l.up)), down: Math.max(...ls.map((l) => l.down)),
        draw: (x, y, out) => {
          let cx = x;
          ls.forEach((l, i) => {
            if (i) out.push({ kind: "track", d: `M${cx - G} ${y}H${cx}` });
            l.draw(cx, y, out);
            cx += l.w + G;
          });
        },
      };
    }
    case "alt": {
      const A = 46, GAP = 14;
      const ls = n.options.map(layout);
      const W = Math.max(...ls.map((l) => l.w));
      const ys = [0];
      for (let i = 1; i < ls.length; i++) ys.push(ys[i - 1] + ls[i - 1].down + GAP + ls[i].up);
      return {
        w: W + 2 * A, up: Math.max(ls[0].up, 72), down: ys[ys.length - 1] + ls[ls.length - 1].down,
        draw: (x, y, out) => {
          ls.forEach((l, i) => {
            const yy = y + ys[i], xr = x + A + W + A;
            const d = (i === 0 ? `M${x} ${y}H${x + A}` : `M${x} ${y}C${x + A * 0.7} ${y} ${x + A * 0.3} ${yy} ${x + A} ${yy}`)
              + `M${x + A + l.w} ${yy}H${x + A + W}` + (i === 0 ? `H${xr}` : `C${xr - A * 0.3} ${yy} ${xr - A * 0.7} ${y} ${xr} ${y}`);
            out.push({ kind: "lane", d, n, opt: n.options[i], i, x, y, yy, xa: x + A, xo: x + A + W, xr,
              ind: i ? `M${x} ${y}C${x + A * 0.7} ${y} ${x + A * 0.3} ${yy} ${x + A} ${yy}` : null,
              outd: i ? `M${x + A + W} ${yy}C${xr - A * 0.3} ${yy} ${xr - A * 0.7} ${y} ${xr} ${y}` : null });
            l.draw(x + A, yy, out);
            out.push({ kind: "laneno", x: x + A - 15, y: yy + 16, i, n, opt: n.options[i] });
          });
          out.push({ kind: "switch", x: x + 3, y, n, count: ls.length });
        },
      };
    }
    case "repeat": {
      const A = 26;
      const c = layout(n.child);
      const loop = n.max > 1, bypass = n.min === 0;
      const up = c.up + (bypass ? 22 : 0) + (!loop ? 18 : 0);
      const down = c.down + (loop ? 38 : 0);
      return {
        w: c.w + 2 * A, up, down,
        draw: (x, y, out) => {
          const xl = x + A, xr = x + A + c.w, xe = x + c.w + 2 * A;
          out.push({ kind: "track", d: `M${x} ${y}H${xl}M${xr} ${y}H${xe}` });
          c.draw(xl, y, out);
          const txt = times(n) + (n.lazy ? " (lui)" : "");
          if (loop) {
            const ly = y + c.down + 8;
            out.push({ kind: "loop", n, y, xl, xr, d: `M${xr} ${y}C${xe} ${y} ${xe} ${ly} ${xr} ${ly}H${xl}C${x} ${ly} ${x} ${y} ${xl} ${y}` });
            out.push({ kind: "arrow", x: (xl + xr) / 2, y: ly, n });
            out.push({ kind: "note", x: (xl + xr) / 2, y: ly + 25, t: txt, n });
          }
          if (bypass) {
            const by = y - c.up - 12;
            out.push({ kind: "bypass", n, y, x, xe, d: `M${x} ${y}C${x + A} ${y} ${x} ${by} ${xl} ${by}H${xr}C${xe} ${by} ${xr + A - A} ${y} ${xe} ${y}` });
            if (!loop) out.push({ kind: "note", x: (xl + xr) / 2, y: by - 13, t: txt, n });
          }
        },
      };
    }
    case "group": case "look": {
      const P = 10, H = 20;
      const c = layout(n.child);
      return {
        w: c.w + 2 * P + 8, up: c.up + P + H, down: c.down + P,
        draw: (x, y, out) => {
          out.push({ kind: "frame", n, x, ty: y, y: y - c.up - P - H, w: c.w + 2 * P + 8, h: c.up + c.down + 2 * P + H });
          out.push({ kind: "track", d: `M${x} ${y}H${x + P + 4}M${x + P + 4 + c.w} ${y}H${x + c.w + 2 * P + 8}` });
          c.draw(x + P + 4, y, out);
        },
      };
    }
  }
  return { w: 0, up: 0, down: 0, draw: () => {} };
}

const STATION_NAME = { start: "begin", end: "einde", word: "grens", notword: "geen grens" };

// show: { s, spans, failId, failPos, activeId, done, ok, match: [van, tot], pos }
const LOCO_W = 54, LOCO_H = 42;
export default function Diagram({ ast, show }) {
  const trainRef = useRef(null), routeRef = useRef(null), last = useRef({ step: null, front: null, id: null, route: null });
  // (hooks staan bovenaan; tekenen alleen als er een regex is)
  const out = ast ? draw(layout(ast), show, last.current) : null;
  const route = out?.route ?? null, staticT = out?.staticT ?? "";

  // Rijdt de trein een rondje over een lus of over een omleiding? Dan volgt hij dat spoor
  // echt, met de neus vooruit. Anders schuift hij gewoon (CSS-overgang) naar de volgende stop.
  useLayoutEffect(() => {
    const g = trainRef.current, path = routeRef.current;
    if (!g) return;
    if (show?.step !== last.current.step) last.current = { step: show?.step ?? null, front: out.front, ty: out.ty, id: show?.activeId ?? null, route };
    const reduce = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!route || !path || reduce) { g.style.transition = ""; g.style.transform = staticT; return; }
    const total = path.getTotalLength();
    const dur = Math.max(300, Math.min(520, total / 0.55));
    const place = (len) => {
      const f = path.getPointAtLength(Math.min(len, total)), r = path.getPointAtLength(Math.max(0, len - LOCO_W));
      const ang = (Math.atan2(f.y - r.y, f.x - r.x) * 180) / Math.PI, flip = Math.abs(ang) > 90;
      g.style.transform = `translate(${(f.x + r.x) / 2}px, ${(f.y + r.y) / 2}px) rotate(${flip ? ang - 180 : ang}deg)${flip ? " scaleX(-1)" : ""} translate(${-LOCO_W / 2}px, ${-LOCO_H - 1.5}px)`;
    };
    g.style.transition = "none";
    place(LOCO_W);
    const t0 = performance.now();
    let raf;
    const tick = (now) => {
      const k = Math.min(1, (now - t0) / dur), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      place(LOCO_W + (total - LOCO_W) * e);
      if (k < 1) raf = requestAnimationFrame(tick);
      else { g.style.transition = ""; g.style.transform = staticT; }
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); g.style.transition = ""; };
  }, [route, staticT, show?.step]);

  if (!ast) return null;
  return out.render(trainRef, routeRef);
}

function draw(L, show, prev) {
  const S = 86, E = 92, PAD = 14;
  const s = show?.s ?? null;
  const CW = 26, TH = 30;                         // cel van de tekstband
  const tapeX = PAD + S;
  const W = Math.max(S + L.w + E + 2 * PAD, s != null ? tapeX + s.length * CW + 110 : 0);
  const y = PAD + Math.max(L.up, LOCO_H + 4);
  const tapeY = y + L.down + 46;
  const H = s != null ? tapeY + TH + 40 : y + L.down + PAD;
  const parts = [];
  L.draw(PAD + S, y, parts);

  const spanOf = (id) => show?.spans?.[id];
  const taken = (id) => { const sp = spanOf(id); return sp && s != null ? s.slice(sp[0], sp[1]) : null; };
  const state = (id) => (show?.activeId === id ? "active" : show?.failId === id ? "fail" : spanOf(id) ? "hit" : "");
  const pos = {};
  for (const p of parts) if (p.n && (p.kind === "wagon" || p.kind === "station" || p.kind === "frame")) pos[p.n.id] ??= p;
  const failAt = show?.failId != null ? (show.failPos >= s.length ? "einde" : visible(s[show.failPos])) : null;
  const used = (node) => collect(node).some((k) => spanOf(k.id));
  const laneState = (p) => (used(p.opt) ? "taken" : p.n.options.some(used) ? "skip" : "");

  // De locomotief rijdt over het spoor: in het depot, vóór de wagon die nu aan de beurt is,
  // vóór de wagon waar hij ontspoorde, of aan het eind bij de stootblok.
  // Op een zijspoor van een wissel staat hij op de hoogte van dat zijspoor.
  const stopBefore = (id) => pos[id] ? pos[id].x - LOCO_W - 4 : null;
  const trackY = (id) => (pos[id] ? pos[id].ty ?? pos[id].y : y);
  const xEnd = W - PAD - 14 - LOCO_W;
  let lx = PAD + 10, ty = y, moving = false, at = null;
  if (show?.activeId != null) { at = show.activeId; moving = true; }
  else if (show?.done && !show.ok && show.failId != null) at = show.failId;
  if (at != null && pos[at]) { lx = stopBefore(at); ty = trackY(at); }
  else if (show?.done && show.ok) lx = xEnd;
  lx = Math.max(PAD + 10, Math.min(lx, xEnd));
  const front = lx + LOCO_W;
  const staticT = `translate(${lx}px, ${ty - LOCO_H - 1.5}px)`;

  // De route sinds de vorige stap, als die over iets anders gaat dan rechtdoor:
  // een wissel op of af, een omleiding (0 keer), of een rondje over een lus (nog een keer).
  const tail = (d) => d.replace(/^M[^C]*/, "");
  const inside = (node, id) => id != null && collect(node).some((k) => k.id === id);
  const lanes = parts.filter((p) => p.kind === "lane" && p.i > 0);
  // Van (x0, y0) bij `fromId` vooruit naar (x1, y1) bij `toId`. Geeft het padstuk zonder M, of null.
  const forward = (x0, y0, fromId, x1, y1, toId) => {
    const ev = [
      ...lanes.filter((p) => inside(p.opt, fromId) && !inside(p.opt, toId) && p.xo <= x1 + 2).map((p) => ({ at: p.xo, y: p.yy, d: p.outd, to: p.y, end: p.xr })),
      ...lanes.filter((p) => inside(p.opt, toId) && !inside(p.opt, fromId) && p.x >= x0 - LOCO_W - 2).map((p) => ({ at: p.x, y: p.y, d: p.ind, to: p.yy, end: p.xa })),
      ...parts.filter((p) => p.kind === "bypass" && p.x >= x0 - 2 && p.xe <= x1 + 2).map((p) => ({ at: p.x, y: p.y, d: p.d, to: p.y, end: p.xe, by: true })),
    ].sort((a, b) => a.at - b.at || (a.y === b.y ? 0 : a.y > b.y ? -1 : 1));
    let d = "", cx = x0, cy = y0, end = -Infinity;
    for (const e of ev) {
      if (Math.abs(e.y - cy) > 0.5 || (e.by && e.at < end)) continue;
      if (e.at > cx) d += `H${e.at}`;
      d += tail(e.d); cy = e.to; cx = e.end;
      if (e.by) end = e.end;
    }
    if (Math.abs(cy - y1) > 0.5) return null;
    if (x1 > cx) d += `H${x1}`;
    return d;
  };
  let route = null;
  const riding = show?.activeId != null || show?.done;
  if (show?.step != null && show.step === prev.step) route = prev.route;
  else if (riding && show?.step != null && (prev.step != null ? show.step === prev.step + 1 && prev.front != null : show.step === 0)) {
    const first = prev.step == null;
    const F0 = first ? PAD + 10 + LOCO_W : prev.front, Y0 = first ? y : prev.ty, fromId = first ? null : prev.id;
    const a = fromId != null ? pos[fromId] : null, b = pos[at];
    const lp = a && b && b.x <= a.x && parts.filter((p) => p.kind === "loop" && inside(p.n, fromId) && inside(p.n, at))
      .sort((p, q) => (p.xr - p.xl) - (q.xr - q.xl))[0];
    let body = null;
    if (lp) {
      const go = forward(F0, Y0, fromId, lp.xr, lp.y, null), back = forward(lp.xl, lp.y, null, front, ty, at);
      if (go != null && back != null) body = go + tail(lp.d) + back;
    } else if (front > F0 + 1) {
      const d = forward(F0, Y0, fromId, front, ty, at);
      if (d != null && /C/.test(d)) body = d;
    }
    if (body) route = `M${F0 - LOCO_W} ${Y0}H${F0}` + body;
  }

  const main = [`M${PAD + 4} ${y}H${PAD + S}`, `M${PAD + S + L.w} ${y}H${W - PAD - 6}`,
    ...parts.filter((p) => p.kind === "track").map((p) => p.d),
    ...parts.filter((p) => p.kind === "station").map((p) => `M${p.x} ${p.y}H${p.x + p.w}`)].join("");

  return { route, staticT, front, ty, render: (trainRef, routeRef) => (
    <svg className="diagram" viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label="De regex als spoorlijn">

      {/* frames eerst, zodat de rest erover valt */}
      {parts.filter((p) => p.kind === "frame").map((p) => {
        const capt = p.n.type === "group" && p.n.index && taken(p.n.id);
        const title = p.n.type === "look" ? (p.n.negate ? "kijk vooruit: mag níet" : "kijk vooruit: moet") : p.n.index ? `groep ${p.n.index}` : "groep";
        return (
          <g key={`f${p.n.id}`} className={`frame ${p.n.type} ${p.n.negate ? "neg" : ""} ${state(p.n.id)}`}>
            <title>{describe(p.n)}</title>
            <rect x={p.x} y={p.y} width={p.w} height={p.h} rx="12" />
            <text x={p.x + 10} y={p.y + 15} className="ftitle">{title}{capt != null && capt !== false ? ` = “${fit(visible(capt), p.w - 90)}”` : ""}</text>
          </g>
        );
      })}

      {/* zijsporen (lussen en omleidingen) onder het hoofdspoor */}
      {parts.map((p, i) => (p.kind === "loop" || p.kind === "bypass") &&
        <Rail key={i} d={p.d} className={`branch ${p.kind} ${state(p.n.id)}`} />)}
      {parts.map((p, i) => p.kind === "lane" && <Rail key={`l${i}`} d={p.d} className={`lane ${laneState(p)}`} />)}
      <Rail d={main} />

      {/* draadjes van elke wagon naar de letters die hij pakte */}
      {s != null && parts.map((p, i) => {
        if (p.kind !== "wagon" && p.kind !== "station") return null;
        const sp = spanOf(p.n.id); if (!sp) return null;
        const sx = p.x + p.w / 2, sy = p.y + 32, ty = tapeY - 9;
        const tx = tapeX + ((sp[0] + sp[1]) / 2) * CW;
        const my = (sy + ty) / 2;
        const cls = `link ${p.kind === "station" ? "st" : p.n.type} ${state(p.n.id)}`;
        return (
          <g key={`k${i}`} className={cls}>
            <path className="wire" d={`M${sx} ${sy}C${sx} ${my} ${tx} ${my} ${tx} ${ty}`} />
            {sp[1] > sp[0]
              ? <path className="brace" d={`M${tapeX + sp[0] * CW + 3} ${tapeY - 3}V${tapeY - 9}H${tapeX + sp[1] * CW - 3}V${tapeY - 3}`} />
              : <path className="tick" d={`M${tx} ${tapeY - 9}V${tapeY + TH + 5}`} />}
          </g>
        );
      })}

      {/* de tekstband: het woord, letter voor letter */}
      {s != null && (
        <g className="tape" aria-label={`Het woord: ${s}`}>
          <text className="tape-end" x={tapeX - 10} y={tapeY + 19} textAnchor="end">begin ▸</text>
          {[...s].map((c, k) => {
            const inM = show.match && k >= show.match[0] && k < show.match[1];
            const isFail = show.failId != null && k === show.failPos;
            return (
              <g key={k} className={`cell ${inM ? "in" : ""} ${isFail ? "fail" : ""}`}>
                <rect x={tapeX + k * CW + 1} y={tapeY} width={CW - 2} height={TH} rx="4" />
                <text x={tapeX + k * CW + CW / 2} y={tapeY + 20}>{visible(c)}</text>
                <text className="idx" x={tapeX + k * CW + CW / 2} y={tapeY + TH + 12}>{k + 1}</text>
              </g>
            );
          })}
          {!s.length && <text className="tape-empty" x={tapeX + 4} y={tapeY + 19}>(leeg woord)</text>}
          <text className="tape-end" x={tapeX + (s.length || 4) * CW + 10} y={tapeY + 19}>◂ einde</text>
          {show.failId != null && show.failPos >= s.length && <text className="miss" x={tapeX + s.length * CW + 4} y={tapeY - 14}>✗</text>}
          {show.pos != null && (
            <g className="cursor" style={{ transform: `translateX(${tapeX + show.pos * CW}px)` }}>
              <path d={`M0 ${tapeY + TH + 16}l-6 8h12z`} />
              <text x="0" y={tapeY + TH + 36}>trein</text>
            </g>
          )}
        </g>
      )}

      {/* depot en eindpunt */}
      <g className="buffer" transform={`translate(${PAD} ${y})`}>
        <rect x="-2" y="-15" width="8" height="15" rx="1.5" /><rect className="stripe" x="-2" y="-11" width="8" height="3.5" />
      </g>
      <text className="note depot" x={PAD + 10 + LOCO_W / 2} y={y + 25}>start</text>
      <g className="buffer" transform={`translate(${W - PAD - 10} ${y})`}>
        <rect x="0" y="-15" width="8" height="15" rx="1.5" /><rect className="stripe" x="0" y="-11" width="8" height="3.5" />
      </g>
      <g className="finish" transform={`translate(${W - PAD - 8} ${y - 44})`} aria-label="eindstation">
        <path d="M2 1V29" className="pole" />
        <rect x="2" y="1" width="16" height="10" className="flag-w" />
        <path d="M2 1h4v5H2zM10 1h4v5h-4zM6 6h4v5H6zM14 6h4v5h-4z" className="flag-b" />
        <rect x="2" y="1" width="16" height="10" className="flag-edge" />
      </g>

      {parts.map((p, i) => {
        switch (p.kind) {
          case "arrow": return <path key={i} className={`arrow ${state(p.n.id)}`} d={`M${p.x + 5} ${p.y - 6}L${p.x - 3} ${p.y}L${p.x + 5} ${p.y + 6}`} />;
          case "note": return <text key={i} className="note" x={p.x} y={p.y}>{p.t}</text>;
          case "laneno": return (
            <g key={i} className={`laneno ${laneState(p)}`}><circle cx={p.x} cy={p.y} r="8.5" /><text x={p.x} y={p.y + 4}>{p.i + 1}</text></g>);
          case "switch": {
            const any = p.n.options.some(used);
            return (
              <g key={i} className={`signal ${any ? "set" : ""}`}>
                <title>{`Wissel: de trein kiest één van de ${p.count} sporen`}</title>
                <path className="post" d={`M${p.x} ${p.y - 6}V${p.y - 40}`} />
                <rect className="head" x={p.x - 7} y={p.y - 58} width="14" height="22" rx="4" />
                <circle className="lamp" cx={p.x} cy={p.y - 47} r="4" />
                <text className="sname" x={p.x} y={p.y - 63}>wissel</text>
              </g>
            );
          }
          case "wagon": {
            const st = state(p.n.id), got = taken(p.n.id);
            return (
              <WagonShape key={i} x={p.x} y={p.y} w={p.w} t={p.t} cls={`${p.n.type} ${st}`} title={describe(p.n)}>
                {got != null && st !== "fail" && <text x={p.x + p.w / 2} y={p.y + 26} className="got">{fit(visible(got), p.w) || "∅"}<title>{got}</title></text>}
                {st === "fail" && <text x={p.x + p.w / 2} y={p.y + 26} className="miss">✗ {failAt}</text>}
              </WagonShape>
            );
          }
          case "station": {
            const st = state(p.n.id);
            return (
              <StationShape key={i} x={p.x} y={p.y} w={p.w} t={p.t} name={STATION_NAME[p.n.kind]} cls={st} title={describe(p.n)}>
                {st === "hit" && <text x={p.x + p.w / 2} y={p.y + 26} className="got">✓</text>}
                {st === "fail" && <text x={p.x + p.w / 2} y={p.y + 26} className="miss">✗</text>}
              </StationShape>
            );
          }
        }
        return null;
      })}

      <path ref={routeRef} d={route ?? "M0 0"} fill="none" stroke="none" />
      <g ref={trainRef} className={`train ${moving ? "moving" : ""}`}>
        <ellipse className="shadow" cx={LOCO_W / 2} cy={LOCO_H + 1} rx={LOCO_W / 2 - 2} ry="2.4" />
        <svg width={LOCO_W} height={LOCO_H} viewBox="0 0 36 28" fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinejoin="round">{LOCO_PARTS}</svg>
      </g>
    </svg>
  ) };
}
