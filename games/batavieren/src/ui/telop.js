// Een getal dat oploopt (of terug). Alleen voor het oog: bij "minder beweging" staat het er meteen.

export const stilBeeld = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// Laat een getal in e lopen van van naar tot. tekst(n): hoe het er staat. Loopt er al een, dan wint de laatste.
const bezig = new WeakMap();
export function telOp(e, van, tot, { ms = 900, wacht = 0, tekst = String } = {}) {
  const ik = {}; bezig.set(e, ik);
  if (stilBeeld() || Math.abs(tot - van) < 2) { e.textContent = tekst(tot); return; }
  let begin = null;
  const stap = (nu) => {
    if (bezig.get(e) !== ik) return;
    begin ??= nu;
    const t = Math.min(1, Math.max(0, nu - begin - wacht) / ms);
    e.textContent = tekst(Math.round(van + (tot - van) * (1 - (1 - t) ** 3)));
    if (t < 1) requestAnimationFrame(stap);
  };
  e.textContent = tekst(van); requestAnimationFrame(stap);
}
