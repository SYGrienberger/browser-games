// Kleine hulpjes voor de DOM en animaties, gedeeld door alle schermen.

export const el = (tag, attrs = {}, ...kids) => {
  const e = Object.assign(document.createElement(tag), attrs);
  e.append(...kids.filter((k) => k != null && k !== false));
  return e;
};
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export const rnd = (n) => Math.floor(Math.random() * n);
export const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

// Roept f(t) aan met t van 0 naar 1 in ms milliseconden, één keer per frame.
export function tween(ms, f) {
  return new Promise((res) => {
    const t0 = performance.now();
    const step = (now) => { const t = Math.min(1, (now - t0) / ms); f(t); t < 1 ? requestAnimationFrame(step) : res(); };
    requestAnimationFrame(step);
  });
}

export const app = () => document.getElementById("app");
