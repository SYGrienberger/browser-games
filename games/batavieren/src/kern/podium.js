// Het podium: een 640×360 "scherm" in podiumpixels dat naar de breedte geschaald wordt, met
// figuren erop. Op een computer kan er een balk onder voor de knoppen (podium(bg, { onder: true })),
// zodat die niet over het plaatje heen vallen. Op een telefoon staan ze in beeld.
// Bovenin staat altijd een menuknop (kern/menu.js); geef extra acties mee met { menu }.
import { LENGTE, HAIRCOLORS, POSES, buildFigure, applyPose, blendPose, walkPose, makeRenderer } from "../spel/figuur.js";
import { uitrustingLook, heelAan, schadeVan } from "../spel/winkel.js";
import { el, tween, ease } from "./dom.js";
import { bijVertrek } from "./schermen.js";
import { podiumMenu } from "./menu.js";
import { save } from "./opslag.js";

export const BREED = 640, HOOG = 360, ONDER = 64;
export const GROND = 318;                              // y van de voeten
// Een figuur-canvas is 360×300: ruim genoeg voor een lange strijder met een helmkam en een
// opgeheven wapen (1 meter = 87 px). Pas FIG_H aan en de rest schuift mee.
export const FIG_W = 360, FIG_H = 300, PX_PER_M = 200 / 2.3;
const VOET = FIG_H - 13;                                // y van de voeten binnen een figuur-canvas
const R = makeRenderer(FIG_H, FIG_W, FIG_H / PX_PER_M, 1.02 + (FIG_H - 200) / 2 / PX_PER_M);

// Een computer met muis krijgt de knoppen onder het beeld.
export const knoppenOnder = () => matchMedia("(hover: hover) and (pointer: fine)").matches;

export function podium(bg, { onder = false, menu = [] } = {}) {
  const wrap = el("div", { className: "wrap" }), stage = el("div", { className: "stage" });
  stage.append(el("img", { className: "bg", src: bg, alt: "" }));
  wrap.append(stage);
  const pm = podiumMenu(stage, menu);
  const blok = el("div", { className: `podium${onder ? " met-onder" : ""}` }, wrap);
  let balk = null, rand = null;
  if (onder) { balk = el("div", { className: "onderstage" }); rand = el("div", { className: "onder" }, balk); blok.append(rand); }
  const fit = () => {
    stage.style.transform = `scale(${wrap.clientWidth / BREED})`;
    if (balk) { const k = rand.clientWidth / BREED; balk.style.transform = `scale(${k})`; rand.style.height = `${ONDER * k + rand.offsetHeight - rand.clientHeight}px`; }
  };
  const ro = new ResizeObserver(fit); ro.observe(wrap);
  bijVertrek(() => ro.disconnect());
  return { wrap: blok, stage, onder: balk, scherm: wrap, menu: pm };
}

// ------------------------------------------------------------------ uiterlijk

export const lookVan = (ch, uitrusting) => ({ ...uitrusting, ch, haar: { id: ch.kapsel, kleur: HAIRCOLORS[ch.haarkleur] }, baard: { id: ch.baard } });
// schade: per item-id hoe gehavend (standaard uit de opslag; in een gevecht uit de strijder)
export const lookSpeler = (s = save, aan = heelAan(s), schade = (id) => schadeVan(s, id)) => lookVan(s.ch, uitrustingLook(aan, s.verf, schade));
export const lookTegen = (t) => ({ ...t.uitrusting, ch: t.ch, haar: t.haar, baard: t.baard });

// ------------------------------------------------------------------ figuren

// grond: y van de voeten (standaard GROND); schaal: kleiner tekenen (verder weg, achter een toonbank)
export function figuur(stage, look, x, yaw, { grond = GROND, schaal = 1, schaduw = true } = {}) {
  const f = { rig: buildFigure(look), x, yaw, pose: structuredClone(POSES.staan), dy: 0, val: 0, flits: 0, adem: true, look, grond, schaal };
  f.schaduw = el("div", { className: "shadow" }); f.canvas = el("canvas", { className: "fig" });
  if (schaal !== 1) { f.canvas.style.transformOrigin = `180px ${VOET}px`; f.canvas.style.transform = `scale(${schaal})`; }
  if (!schaduw) f.schaduw.style.display = "none";
  stage.append(f.schaduw, f.canvas);
  return f;
}
export function wisselLook(f, look) { f.rig = buildFigure(look); f.look = look; }

function tekenFiguur(f, now) {
  let p = f.pose;
  if (f.adem) { p = structuredClone(p); const a = Math.sin(now / 420 + f.x); p.lean += a * 1.3; p.R[2] += a * 3; p.L[2] -= a * 2; }
  applyPose(f.rig, p, f.dy);
  f.rig.root.rotation.x = -f.val * 1.45;
  R.draw(f.rig.root, f.canvas, f.yaw, f.flits);
  const k = f.schaal ?? 1, gr = f.grond ?? GROND;
  f.canvas.style.left = `${Math.round(f.x - 180)}px`; f.canvas.style.top = `${gr - VOET}px`;
  f.schaduw.style.left = `${Math.round(f.x - (35 + f.val * 30 * Math.sign(-f.yaw)) * k)}px`; f.schaduw.style.top = `${gr - 7 * k}px`;
  f.schaduw.style.width = `${(70 + f.val * 70) * k}px`;
}

// Tekent de figuren elke frame tot je naar een ander scherm gaat. figs() geeft de lijst.
export function startLoop(figs, extra) {
  let id;
  const tick = (now) => { for (const f of figs()) tekenFiguur(f, now); extra?.(now); id = requestAnimationFrame(tick); };
  id = requestAnimationFrame(tick);
  bijVertrek(() => cancelAnimationFrame(id));
}

export const naarPose = (f, doel, ms) => { const van = f.pose, d = typeof doel === "string" ? POSES[doel] : doel; return tween(ms, (t) => { f.pose = blendPose(van, d, ease(t)); }); };
export async function loop_(f, naarX, ms) {
  const van = f.x, basis = structuredClone(POSES.staan), stappen = Math.max(1, Math.round(Math.abs(naarX - van) / 40));
  await tween(ms, (t) => { f.x = van + (naarX - van) * t; f.pose = walkPose(basis, t * Math.PI * 2 * stappen); f.dy = Math.abs(Math.sin(t * Math.PI * 2 * stappen)) * 0.025; });
  f.pose = basis; f.dy = 0;
}

// Portretje van het hoofd (HUD, reiskaart): een kleine renderer per lichaamslengte.
const PORTRET = {};
export function portret(canvas, look, yaw) {
  const rig = buildFigure(look), h = LENGTE[look.ch?.lengte ?? 1]?.height ?? 1;
  const r = (PORTRET[h] ??= makeRenderer(44, 44, 0.5, 1.6 * h));
  applyPose(rig, POSES.staan); r.draw(rig.root, canvas, yaw);
}

// Plaatje van een item in de winkel: het hele figuur (of alleen het hoofd voor een helm).
const PLAATJE = {};
export function plaatje(canvas, look, hoofd = false) {
  const rig = buildFigure(look), h = LENGTE[look.ch?.lengte ?? 1]?.height ?? 1;
  const r = hoofd ? (PLAATJE["h" + h] ??= makeRenderer(64, 64, 0.62, 1.58 * h)) : (PLAATJE[h] ??= makeRenderer(96, 64, 2.25 * h, 0.98 * h));
  applyPose(rig, POSES.staan); r.draw(rig.root, canvas, 34);
}
