// De kaart schuiven en zoomen: slepen, vegen (laat je los in de beweging, dan glijdt hij door), knijpen met twee vingers en
// scrollen (zoomt; met Shift of opzij schuift hij). Een tik op een speld blijft een tik.
//
//   schuiven(raam, { nu, zet, schaal, punt, zoom, neem, vanMij })
//     nu() → [x, y, z]   waar de camera is, in kaartpixels, en de zoom;  zet(x, y): zet hem daar (die houdt hem binnen de kaart)
//     schaal()        schermpixels per kaartpixel
//     punt(sx, sy)    welk punt van de kaart daar op het scherm staat;  zoom(z, sx, sy, punt): zoom, en houd dat punt daar
//     neem() → nr     ik stuur nu de camera;  vanMij(nr): nog steeds?
const DREMPEL = 8;             // zoveel schermpixels bewegen is geen tik meer
const REM = 325;               // ms: zo snel dooft het uitglijden
const STIL = 80;               // ms: hield je zo lang stil voor je losliet, dan glijdt hij niet door

export function schuiven(raam, { nu, zet, schaal, punt, zoom, neem, vanMij }) {
  let s = null, versleept = false, knijp = null;
  const vingers = new Map();      // wat er nu op de kaart staat: id → [x, y]
  const twee = () => { const [a, b] = [...vingers.values()]; return { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, ver: Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1])) }; };
  const begin = (id, x, y) => { s = { id, x, y, van: null, spoor: [] }; };
  // zonder dit gaat de browser het plaatje zelf verslepen, en is de kaart je muis kwijt
  raam.addEventListener("dragstart", (e) => e.preventDefault());

  raam.addEventListener("pointerdown", (e) => {
    if (e.button || vingers.size > 1) return;
    if (e.isPrimary) vingers.clear();                            // een nieuwe eerste vinger: wat er nog stond, is weg
    vingers.set(e.pointerId, [e.clientX, e.clientY]); neem();    // je vinger erop: uitglijden stopt
    if (vingers.size === 1) { versleept = false; return begin(e.pointerId, e.clientX, e.clientY); }
    const m = twee(); s = null; versleept = true;                // de tweede vinger: knijpen, en dat is geen tik
    knijp = { ver: m.ver, z: nu()[2], punt: punt(m.x, m.y) };
    for (const id of vingers.keys()) raam.setPointerCapture(id);
  });
  raam.addEventListener("pointermove", (e) => {
    if (vingers.has(e.pointerId)) vingers.set(e.pointerId, [e.clientX, e.clientY]);
    if (knijp) { if (vingers.size === 2) { const m = twee(); zoom((knijp.z * m.ver) / knijp.ver, m.x, m.y, knijp.punt); } return; }
    if (e.pointerId !== s?.id) return;
    if (e.pointerType === "mouse" && !e.buttons) { s = null; vingers.clear(); return; }      // buiten het beeld losgelaten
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
    if (vingers.delete(e.pointerId) && knijp) {                  // één vinger blijft staan: daarmee sleep je verder
      knijp = null; const [id, p] = [...vingers][0] ?? []; if (p) begin(id, ...p);
      return;
    }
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
    e.preventDefault(); neem();
    const lijn = e.deltaMode ? 33 : 1;
    // ctrlKey: knijpen op een trackpad, dat komt in kleine stapjes
    if (!e.shiftKey && Math.abs(e.deltaY) >= Math.abs(e.deltaX)) return zoom(nu()[2] * Math.exp(-Math.max(-150, Math.min(150, e.deltaY * lijn)) * (e.ctrlKey ? 0.01 : 0.0016)), e.clientX, e.clientY);
    const k = lijn / schaal(), [x, y] = nu();
    zet(x + (e.deltaX || e.deltaY) * k, y);
  }, { passive: false });
}
