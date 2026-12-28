// De kaart schuiven: slepen, vegen (laat je los in de beweging, dan glijdt hij door) en scrollen met een trackpad of
// muiswiel. Een tik op een speld blijft een tik.
//
//   schuiven(raam, { nu, zet, schaal, neem, vanMij })
//     nu() → [x, y]   waar de camera is, in kaartpixels;  zet(x, y): zet hem daar (die houdt hem binnen de kaart)
//     schaal()        schermpixels per kaartpixel
//     neem() → nr     ik stuur nu de camera;  vanMij(nr): nog steeds?
const DREMPEL = 8;             // zoveel schermpixels bewegen is geen tik meer
const REM = 325;               // ms: zo snel dooft het uitglijden
const STIL = 80;               // ms: hield je zo lang stil voor je losliet, dan glijdt hij niet door

export function schuiven(raam, { nu, zet, schaal, neem, vanMij }) {
  let s = null, versleept = false;
  // zonder dit gaat de browser het plaatje zelf verslepen, en is de kaart je muis kwijt
  raam.addEventListener("dragstart", (e) => e.preventDefault());

  raam.addEventListener("pointerdown", (e) => {
    if (s || e.button) return;
    versleept = false; neem();                                   // je vinger erop: uitglijden stopt
    s = { id: e.pointerId, x: e.clientX, y: e.clientY, van: null, spoor: [] };
  });
  raam.addEventListener("pointermove", (e) => {
    if (e.pointerId !== s?.id) return;
    if (e.pointerType === "mouse" && !e.buttons) { s = null; return; }      // buiten het beeld losgelaten
    if (!s.van) {
      if (Math.hypot(e.clientX - s.x, e.clientY - s.y) < DREMPEL) return;
      Object.assign(s, { van: nu(), x: e.clientX, y: e.clientY }); versleept = true; neem();
      raam.setPointerCapture(e.pointerId);                       // ook over het paneel heen blijft hij van de kaart
    }
    const k = schaal();
    zet(s.van[0] - (e.clientX - s.x) / k, s.van[1] - (e.clientY - s.y) / k);
    s.spoor.push([e.timeStamp, e.clientX, e.clientY]);
    while (e.timeStamp - s.spoor[0][0] > 100) s.spoor.shift();
  });
  const los = (e) => {
    if (e.pointerId !== s?.id) return;
    const { spoor } = s, [a, b] = [spoor[0], spoor.at(-1)]; s = null;
    if (e.type === "pointerup" && a && b[0] > a[0] && e.timeStamp - b[0] < STIL) glij((a[1] - b[1]) / (b[0] - a[0]) / schaal(), (a[2] - b[2]) / (b[0] - a[0]) / schaal());
  };
  raam.addEventListener("pointerup", los); raam.addEventListener("pointercancel", los);
  raam.addEventListener("click", (e) => { if (versleept) { e.stopPropagation(); e.preventDefault(); } versleept = false; }, true);

  function glij(vx, vy) {                                        // kaartpixels per ms
    const mijn = neem(), [x0, y0] = nu(), begin = performance.now();
    const stap = (t) => {
      if (!vanMij(mijn) || !raam.isConnected) return;
      const deel = 1 - Math.exp(-Math.max(0, t - begin) / REM);
      zet(x0 + vx * REM * deel, y0 + vy * REM * deel);
      if (deel < 0.99) requestAnimationFrame(stap);
    };
    requestAnimationFrame(stap);
  }

  raam.addEventListener("wheel", (e) => {
    if (e.ctrlKey) return;                                       // knijpen: dat is zoomen van de browser
    e.preventDefault(); neem();
    const k = e.deltaMode ? 16 : 1 / schaal(), [x, y] = nu();
    zet(x + (e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX) * k, y + (e.shiftKey ? 0 : e.deltaY) * k);
  }, { passive: false });
}
