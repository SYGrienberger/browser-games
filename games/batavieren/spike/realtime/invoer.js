// Toetsen, slepen en duimen, samengevoegd tot wat regels.js wil weten.
const TOETS = { KeyW: "voor", ArrowUp: "voor", KeyS: "achter", ArrowDown: "achter", KeyA: "links", KeyD: "rechts", KeyQ: "draailinks", ArrowLeft: "draailinks", KeyE: "draairechts", ArrowRight: "draairechts", KeyJ: "snel", KeyK: "zwaar", KeyL: "blok", Space: "duik" };
export function maakInvoer(canvas, stok, knoppen) {
  const vast = new Set(), tik = {}, duim = { x: 0, y: 0 }; let sleep = 0, vinger = null, x0 = 0, stokVinger = null;
  const druk = (k) => { vast.add(k); tik[k] = 0.16; };           // een tik blijft even staan, zodat net te vroeg ook telt
  addEventListener("keydown", (e) => { const k = TOETS[e.code]; if (!k || e.ctrlKey || e.metaKey || e.target.closest?.("#blad")) return; e.preventDefault(); if (!e.repeat) druk(k); });
  addEventListener("keyup", (e) => vast.delete(TOETS[e.code]));
  const los = () => { vast.clear(); for (const k in tik) tik[k] = 0; duim.x = duim.y = sleep = 0; vinger = stokVinger = null; stok.firstElementChild.style.transform = ""; for (const b of knoppen.children) b.classList.remove("in"); };
  addEventListener("blur", los);
  addEventListener("pointerdown", (e) => { if (e.pointerType === "touch") document.body.classList.add("duim"); }, true);
  if (matchMedia("(pointer: coarse)").matches) document.body.classList.add("duim");
  canvas.addEventListener("pointerdown", (e) => { if (vinger !== null) return; vinger = e.pointerId; x0 = e.clientX; canvas.setPointerCapture(vinger); });
  canvas.addEventListener("pointermove", (e) => { if (e.pointerId === vinger) { sleep += e.clientX - x0; x0 = e.clientX; } });
  for (const t of ["pointerup", "pointercancel"]) canvas.addEventListener(t, (e) => { if (e.pointerId === vinger) vinger = null; });
  const stuur = (e) => { if (e.pointerId !== stokVinger) return; const r = stok.getBoundingClientRect(); let x = (e.clientX - r.x - r.width / 2) / 46, y = (e.clientY - r.y - r.height / 2) / 46; const l = Math.max(1, Math.hypot(x, y)); duim.x = x / l; duim.y = y / l; stok.firstElementChild.style.transform = `translate(${duim.x * 40}px,${duim.y * 40}px)`; };
  stok.addEventListener("pointerdown", (e) => { stokVinger = e.pointerId; stok.setPointerCapture(e.pointerId); stuur(e); }); stok.addEventListener("pointermove", stuur);
  for (const t of ["pointerup", "pointercancel"]) stok.addEventListener(t, (e) => { if (e.pointerId === stokVinger) { stokVinger = null; duim.x = duim.y = 0; stok.firstElementChild.style.transform = ""; } });
  for (const b of knoppen.children) { b.addEventListener("pointerdown", (e) => { b.setPointerCapture(e.pointerId); b.classList.add("in"); druk(b.dataset.k); }); for (const t of ["pointerup", "pointercancel"]) b.addEventListener(t, () => { b.classList.remove("in"); vast.delete(b.dataset.k); }); }
  addEventListener("contextmenu", (e) => e.preventDefault());
  const dood = (v) => (Math.abs(v) < 0.18 ? 0 : v), as = (a, b) => (vast.has(a) ? 1 : 0) - (vast.has(b) ? 1 : 0);
  return {
    los,
    // wat er deze stap gebeurt; het scherm draait om, dus naar rechts slepen is een kleinere hoek
    lees(dt) {
      const uit = { voor: dood(-duim.y) || as("voor", "achter"), opzij: dood(duim.x) || as("rechts", "links"), draai: as("draailinks", "draairechts") * 190 * dt - sleep * 0.34, blok: vast.has("blok") }; sleep = 0;
      for (const k of ["snel", "zwaar", "duik"]) { uit[k] = tik[k] > 0; tik[k] -= dt; }
      return uit;
    },
    gebruikt(k) { tik[k] = 0; },
  };
}
