// Laat het spel sneller lopen tijdens `npm run ui`, en minder vaak tekenen. Zonder videokaart kost elk beeld veel
// rekenwerk; wie op een animatie wacht, hoeft niet elk tussenbeeld te zien. Draait in de pagina, vóór de code van het spel.
// Alles wat de tijd vraagt gaat mee (timers, performance.now, Date, frames), dus alles loopt nog in dezelfde volgorde af.
// De animaties in css versnelt ui.js zelf (Animation.setPlaybackRate).
export const KEER = 10, FPS = 6;

export function klok([keer, fps]) {
  const echt = performance.now.bind(performance), datum = Date.now.bind(Date), later = setTimeout.bind(window), telkens = setInterval.bind(window), frame = requestAnimationFrame.bind(window);
  const p0 = echt(), d0 = datum();
  performance.now = () => p0 + (echt() - p0) * keer;
  Date.now = () => Math.round(d0 + (datum() - d0) * keer);
  window.setTimeout = (f, ms = 0, ...a) => later(f, ms / keer, ...a);
  window.setInterval = (f, ms = 0, ...a) => telkens(f, ms / keer, ...a);
  let rij = new Map(), nr = 0, loopt = false, vorig = 0, beelden = 0;
  const beeld = () => {
    if (echt() - vorig < 1000 / fps - 4) { frame(beeld); return; }
    vorig = echt(); loopt = false; beelden++;
    const nu = performance.now(), klaar = rij; rij = new Map();
    // een fout in het ene beeld houdt de andere niet tegen, net als in de browser zelf
    for (const [i, f] of klaar) { if (!weg.delete(i)) try { f(nu); } catch (e) { later(() => { throw e; }); } }
    weg.clear();
  };
  const weg = new Set();
  window.requestAnimationFrame = (f) => { rij.set(++nr, f); if (!loopt) { loopt = true; frame(beeld); } return nr; };
  window.cancelAnimationFrame = (i) => { if (!rij.delete(i)) weg.add(i); };
  // op een telefoon gaat het spel bij de eerste tik naar volledig scherm; dan kan het beeld geen andere maat meer krijgen
  Element.prototype.requestFullscreen = () => Promise.resolve();
  // wacht ms (in de tijd van het spel), en tot er daarna nog twee keer getekend is: dan staat in beeld wat er hoort te staan
  window.uiRust = (ms) => new Promise((r) => later(() => {
    const tot = beelden + 2, eind = echt() + 1000, kijk = () => (beelden >= tot || !loopt || echt() > eind ? r() : later(kijk, 10)); kijk();
  }, ms / keer));
}
