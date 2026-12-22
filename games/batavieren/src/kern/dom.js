// Kleine hulpjes voor de DOM en animaties, gedeeld door alle schermen.

// Wat er niet is (null, undefined, false) komt nooit in beeld, ook niet als het woord "null"; lijstjes
// mogen genest. Gebruik daarom el() en vulMet(), nooit zelf append() of replaceChildren() met een "misschien".
const echt = (kids) => kids.flat(Infinity).filter((k) => k != null && k !== false && k !== true);
export const el = (tag, attrs = {}, ...kids) => {
  const e = Object.assign(document.createElement(tag), attrs);
  e.append(...echt(kids));
  return e;
};
// Tekst met opmaak (<b>, plaatjes van px()) als kinderen voor el() en vulMet(). Dit is de enige plek met
// innerHTML: alles wat een speler intypte (namen) gaat er eerst met esc() in.
export const opmaak = (html) => { const t = document.createElement("template"); t.innerHTML = html; return [...t.content.childNodes]; };
// Vervang alles wat er in e staat.
export const vulMet = (e, ...kids) => { e.replaceChildren(...echt(kids)); return e; };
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

// Klassen aan elkaar; wat er niet is, valt weg: klassen("knop", aan && "on").
export const klassen = (...k) => k.filter(Boolean).join(" ");
export const app = () => document.getElementById("app");
