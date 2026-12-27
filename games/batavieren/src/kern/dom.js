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
// Het tempo van een gevecht (schermen/gevecht/tempo.js): 1 = gewoon, 2 = dubbel zo snel. Alleen terwijl een zet in
// beeld komt; de verteller, menu's en uitslagen gaan altijd gewoon.
// Daarbovenop een nadruk (schermen/gevecht/nadruk.js): zetTraag(0.4) is slow motion, houdStil(100) laat alles heel even
// stilstaan. Allebei werken ze ook op wat al bezig is.
let snelheid = 1, traag = 1, stilTot = 0;
export const tempo = () => snelheid * traag;
export const zetTraag = (n) => { traag = n; };
export const houdStil = (ms) => { stilTot = Math.max(stilTot, performance.now() + ms / snelheid); };
// hoe hard de klok van de animaties nu loopt: 1 = gewoon, minder in slow motion, bijna 0 als alles stilstaat
export const klok = (nu = performance.now()) => (nu < stilTot ? 0.03 : traag);
export const zetTempo = (n) => { snelheid = n; };
export const wait = (ms) => new Promise((r) => setTimeout(r, ms / tempo()));
export const rnd = (n) => Math.floor(Math.random() * n);
export const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

// Roept f(t) aan met t van 0 naar 1 in ms milliseconden, één keer per frame. echt: ook als de rest stilstaat of traag gaat.
export function tween(ms, f, { echt = false } = {}) {
  return new Promise((res) => {
    let vorig = performance.now(), op = 0; ms /= snelheid;
    const step = (now) => { op += Math.max(0, now - vorig) * (echt ? 1 : klok(now)); vorig = Math.max(vorig, now); const t = ms > 0 ? Math.min(1, op / ms) : 1; f(t); t < 1 ? requestAnimationFrame(step) : res(); };
    requestAnimationFrame(step);
  });
}

// Klassen aan elkaar; wat er niet is, valt weg: klassen("knop", aan && "on").
export const klassen = (...k) => k.filter(Boolean).join(" ");
export const app = () => document.getElementById("app");
