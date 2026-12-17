// Tekent een regex als spoorlijn: wagons op een spoor, wissels voor |, lussen voor herhalingen,
// stations voor ^ $ \b. Met een "show" laat hij zien welke wagon welke letters pakte.
import { LOCO_PARTS } from "./Loco.jsx";
import { describe, times } from "./engine.js";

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
export function StationShape({ x, y, w, t, cls = "", children, title }) {
  return (
    <g className={`station ${cls}`}>
      {title && <title>{title}</title>}
      <rect className="platform" x={x - 1} y={y - 16} width={w + 2} height="6" rx="1.5" />
      <rect className="house" x={x + 4} y={y - 42} width={w - 8} height="26" rx="2" />
      <path className="roof" d={`M${x - 1} ${y - 41}L${x + w / 2} ${y - 56}L${x + w + 1} ${y - 41}Z`} />
      <text x={x + w / 2} y={y - 24} className="wl">{t}</text>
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
      return { w, up: 58, down: BELOW, draw: (x, y, out) => out.push({ kind: "station", n, x, y, w, t }) };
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
      const A = 42, GAP = 12;
      const ls = n.options.map(layout);
      const W = Math.max(...ls.map((l) => l.w));
      const ys = [0];
      for (let i = 1; i < ls.length; i++) ys.push(ys[i - 1] + ls[i - 1].down + GAP + ls[i].up);
      return {
        w: W + 2 * A, up: ls[0].up, down: ys[ys.length - 1] + ls[ls.length - 1].down,
        draw: (x, y, out) => {
          ls.forEach((l, i) => {
            const yy = y + ys[i], xr = x + A + W + A;
            out.push({ kind: "track", d: i === 0
              ? `M${x} ${y}H${x + A}`
              : `M${x} ${y}C${x + A * 0.7} ${y} ${x + A * 0.3} ${yy} ${x + A} ${yy}` });
            l.draw(x + A, yy, out);
            out.push({ kind: "track", d: `M${x + A + l.w} ${yy}H${x + A + W}` + (i === 0
              ? `H${xr}`
              : `C${xr - A * 0.3} ${yy} ${xr - A * 0.7} ${y} ${xr} ${y}`) });
          });
          out.push({ kind: "switch", x: x + 6, y, n });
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
            out.push({ kind: "loop", n, d: `M${xr} ${y}C${xe} ${y} ${xe} ${ly} ${xr} ${ly}H${xl}C${x} ${ly} ${x} ${y} ${xl} ${y}` });
            out.push({ kind: "arrow", x: (xl + xr) / 2, y: ly, n });
            out.push({ kind: "note", x: (xl + xr) / 2, y: ly + 25, t: txt, n });
          }
          if (bypass) {
            const by = y - c.up - 12;
            out.push({ kind: "bypass", n, d: `M${x} ${y}C${x + A} ${y} ${x} ${by} ${xl} ${by}H${xr}C${xe} ${by} ${xr + A - A} ${y} ${xe} ${y}` });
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
          out.push({ kind: "frame", n, x, y: y - c.up - P - H, w: c.w + 2 * P + 8, h: c.up + c.down + 2 * P + H });
          out.push({ kind: "track", d: `M${x} ${y}H${x + P + 4}M${x + P + 4 + c.w} ${y}H${x + c.w + 2 * P + 8}` });
          c.draw(x + P + 4, y, out);
        },
      };
    }
  }
  return { w: 0, up: 0, down: 0, draw: () => {} };
}

// show: { s, spans, failId, failPos, activeId, done, ok }
const LOCO_W = 54, LOCO_H = 42;
export default function Diagram({ ast, show }) {
  if (!ast) return null;
  const L = layout(ast);
  const S = 86, E = 92, PAD = 14;
  const W = S + L.w + E + 2 * PAD;
  const y = PAD + Math.max(L.up, LOCO_H + 4);
  const H = y + L.down + PAD;
  const parts = [];
  L.draw(PAD + S, y, parts);

  const s = show?.s ?? "";
  const spanOf = (id) => show?.spans?.[id];
  const taken = (id) => { const sp = spanOf(id); return sp ? s.slice(sp[0], sp[1]) : null; };
  const state = (id) => (show?.activeId === id ? "active" : show?.failId === id ? "fail" : spanOf(id) ? "hit" : "");
  const pos = {};
  for (const p of parts) if (p.n && (p.kind === "wagon" || p.kind === "station" || p.kind === "frame")) pos[p.n.id] ??= p;
  const failAt = show?.failId != null ? (show.failPos >= s.length ? "einde" : visible(s[show.failPos])) : null;

  // De locomotief rijdt over het spoor: in het depot, vóór de wagon die nu aan de beurt is,
  // vóór de wagon waar hij ontspoorde, of aan het eind bij de stootblok.
  const stopBefore = (id) => pos[id] ? pos[id].x - LOCO_W - 4 : null;
  const xEnd = W - PAD - 14 - LOCO_W;
  let lx = PAD + 10, moving = false;
  if (show?.activeId != null) { lx = stopBefore(show.activeId) ?? lx; moving = true; }
  else if (show?.done && show.ok) lx = xEnd;
  else if (show?.done && show.failId != null) lx = stopBefore(show.failId) ?? lx;
  lx = Math.max(PAD + 10, Math.min(lx, xEnd));

  const main = [`M${PAD + 4} ${y}H${PAD + S}`, `M${PAD + S + L.w} ${y}H${W - PAD - 6}`,
    ...parts.filter((p) => p.kind === "track").map((p) => p.d),
    ...parts.filter((p) => p.kind === "station").map((p) => `M${p.x} ${y}H${p.x + p.w}`)].join("");

  return (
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
      <Rail d={main} />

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
          case "wagon": {
            const st = state(p.n.id), got = taken(p.n.id);
            return (
              <WagonShape key={i} x={p.x} y={p.y} w={p.w} t={p.t} cls={`${p.n.type} ${st}`} title={describe(p.n)}>
                {got != null && <text x={p.x + p.w / 2} y={p.y + 26} className="got">{fit(visible(got), p.w) || "∅"}<title>{got}</title></text>}
                {st === "fail" && <text x={p.x + p.w / 2} y={p.y + 26} className="miss">✗ {failAt}</text>}
              </WagonShape>
            );
          }
          case "station": {
            const st = state(p.n.id);
            return (
              <StationShape key={i} x={p.x} y={p.y} w={p.w} t={p.t} cls={st} title={describe(p.n)}>
                {st === "hit" && <text x={p.x + p.w / 2} y={p.y + 26} className="got">✓</text>}
                {st === "fail" && <text x={p.x + p.w / 2} y={p.y + 26} className="miss">✗</text>}
              </StationShape>
            );
          }
        }
        return null;
      })}

      <g className={`train ${moving ? "moving" : ""}`} style={{ transform: `translate(${lx}px, ${y - LOCO_H - 1.5}px)` }}>
        <ellipse className="shadow" cx={LOCO_W / 2} cy={LOCO_H + 1} rx={LOCO_W / 2 - 2} ry="2.4" />
        <svg width={LOCO_W} height={LOCO_H} viewBox="0 0 36 28" fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinejoin="round">{LOCO_PARTS}</svg>
      </g>
    </svg>
  );
}
