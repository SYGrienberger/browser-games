// Het podium: een 640×360 "scherm" in podiumpixels met de achtergrond en de figuren, en daarover
// de UI in gewone pixels (zones: ui/onderdelen.js). Op een computer kan er een balk onder voor de
// knoppen (podium(bg, { onder: true })). Op een telefoon draait het als app op het hele scherm
// (kern/app.js) en staat alles in beeld. Rechtsboven staat altijd het menu (kern/menu.js); geef
// extra acties mee met { menu }.
import { LENGTE, HAIRCOLORS, POSES, blendPose, walkPose, makeRenderer, pakAfstand, zetMunitie } from "../spel/figuur.js";
import { maakZwaai, stapZwaai } from "../spel/figuur/zwaai.js";
import { zetMimiek } from "../spel/figuur/mimiek.js";
import { instelling } from "./instellingen.js";
import { stilBeeld } from "../ui/telop.js";
import { PX_PER_M, zetLicht } from "../spel/pixel.js";
import { lichtPlat } from "./ruimte/zon.js";
import { bouwModel, zetPose, zetVal } from "../spel/modellen.js";
import { uiterlijkGeldig } from "../spel/uiterlijk.js";
import { lookUitrusting, heelAan } from "../spel/winkel.js";
import { el, tween, ease, tempo, klok } from "./dom.js";
import { bijVertrek } from "./schermen.js";
import { podiumMenu } from "./menu.js";
import { isApp, isStaand, veiligBoven } from "./app.js";
import { indeling, titelbord, menuKnop } from "../ui/onderdelen.js";
import { save } from "./opslag.js";

export const BREED = 640, HOOG = 360, ONDER = 64;
export const GROND = 318;                              // y van de voeten
// Een figuur-canvas is 360×300: ruim genoeg voor een lange strijder met een helmkam en een
// opgeheven wapen (1 meter = 87 px). Pas FIG_H aan en de rest schuift mee.
export const FIG_W = 360, FIG_H = 300;
export { PX_PER_M };
const VOET = FIG_H - 13;                                // y van de voeten binnen een figuur-canvas
const R = makeRenderer(FIG_H, FIG_W, FIG_H / PX_PER_M, 1.02 + (FIG_H - 200) / 2 / PX_PER_M);

// Een computer met muis krijgt de knoppen onder het beeld.
export const knoppenOnder = () => matchMedia("(hover: hover) and (pointer: fine)").matches;

// Geeft { wrap (het blok voor app()), stage (640×360 podiumpixels), scherm (de laag erboven in
// gewone pixels), ui (de vaste zones, zie ui/onderdelen.js), onder (balk op een computer), menu,
// zicht() (hoeveel podiumpixels breed je nu ziet), pultRuimte(tekort) (het pult past niet: het beeld wordt zoveel lager) }.
// ui: false voor een scherm met een eigen HUD (het gevecht): dan geen zones en blijft de
// menuknop op het podium.
// smal: op een staande telefoon maar zoveel podiumpixels breed tonen (het gevecht: 420, dan zie
// je de strijders groter; de camera volgt ze). Anders zie je staand de hele breedte.
export const STAAND_HOOG = 0.5;                         // staand: het beeld neemt hoogstens de helft (onder de balk)
const PULT_MIN = 345;                                   // staand gevecht: zoveel ruimte houden de knoppen eronder minstens
// balk: { titel, sub } voor een scherm zonder zones (het gevecht): staand staat dan toch een balk
// bovenin met die titel en het menu, en het beeld eronder.
export function podium(bg, { onder = false, menu = [], ui: metUi = true, smal = BREED, balk: balkTekst = null } = {}) {
  const wrap = el("div", { className: "wrap" }), stage = el("div", { className: "stage" });
  stage.append(el("img", { className: "bg", src: bg, alt: "" }));
  wrap.style.setProperty("--bg", `url(${bg})`);        // vage achtergrond naast het beeld (app op een breed scherm)
  wrap.append(stage);
  const ui = metUi ? indeling(wrap) : null;
  const pm = podiumMenu(stage, menu, ui?.rechts);
  let staandbalk = null;
  if (!ui && balkTekst) {
    const mk = menuKnop(() => (pm.isOpen() ? pm.dicht() : pm.open()), { klas: "knop stapel" });
    for (const t of ["click", "pointerdown"]) mk.addEventListener(t, (e) => e.stopPropagation());
    staandbalk = el("div", { className: "staandbalk" }, titelbord(balkTekst.titel, balkTekst.sub), mk);
    wrap.append(staandbalk); wrap.classList.add("met-staandbalk");
  }
  const blok = el("div", { className: `podium${onder ? " met-onder" : ""}` }, wrap);
  let balk = null, rand = null;
  if (onder) { balk = el("div", { className: "onderstage" }); rand = el("div", { className: "onderbalk" }, balk); blok.append(rand); }
  // Op een computer vult het podium de breedte (16:9). Als app (telefoon) vult het het hele
  // scherm: liggend past het beeld er precies in en is de rest vage achtergrond waar de knoppen
  // staan; staand staat het beeld bovenin over de hele breedte en komt de rest eronder.
  let zicht = BREED, pultMin = PULT_MIN;
  const fit = () => {
    const W = wrap.clientWidth, H = wrap.clientHeight, staand = isStaand();
    zicht = staand ? smal : BREED;
    wrap.classList.toggle("met-balk", staand && !!ui);
    stage.style.width = `${zicht}px`; stage.classList.toggle("smal", zicht < BREED);
    const top = staand ? veiligBoven() : 0;
    // staand komt het beeld onder de balk bovenin (gevecht: staandbalk; anders de zones links en
    // rechts, gemeten via de zone "beeld" hieronder) en neemt het hoogstens STAAND_HOOG van de rest
    const balkH = staand && staandbalk ? staandbalk.getBoundingClientRect().height : staand && ui ? Math.max(ui.links.offsetHeight, ui.rechts.offsetHeight) + top : 0;
    // (in een gevecht ook genoeg ruimte voor de knoppen: in een browsertab met adresbalk is het scherm lager)
    const s = staand ? Math.min(W / zicht, ((H - balkH) * STAAND_HOOG) / HOOG, staandbalk ? Math.max(0.3, (H - balkH - pultMin) / HOOG) : Infinity) : isApp ? Math.min(W / BREED, H / HOOG) : W / BREED;
    let y = staand ? top : isApp ? (H - HOOG * s) / 2 : 0;
    if (staand && staandbalk) y = balkH;
    if (staand && ui) {
      wrap.style.setProperty("--beeld-h", `${HOOG * s}px`);
      y = ui.beeld.getBoundingClientRect().top - wrap.getBoundingClientRect().top;
      wrap.style.setProperty("--balk-h", `${y}px`);
    }
    const x = isApp ? (W - zicht * s) / 2 : 0;
    stage.style.transform = `translate(${x}px, ${y}px) scale(${s})`;
    wrap.style.setProperty("--podium-l", `${x}px`); wrap.style.setProperty("--podium-b", `${zicht * s}px`); wrap.style.setProperty("--podium-h", `${y + HOOG * s}px`);
    if (balk) { const k = rand.clientWidth / BREED; balk.style.transform = `scale(${k})`; rand.style.height = `${ONDER * k + rand.offsetHeight - rand.clientHeight}px`; }
  };
  const ro = new ResizeObserver(fit); ro.observe(wrap);
  if (ui) { ro.observe(ui.links); ro.observe(ui.rechts); }
  if (staandbalk) ro.observe(staandbalk);     // de balk wordt hoger of lager
  bijVertrek(() => ro.disconnect());
  return { wrap: blok, stage, onder: balk, scherm: wrap, ui, menu: pm, zicht: () => zicht, pultRuimte: (tekort) => { pultMin = Math.max(pultMin, wrap.clientHeight - parseFloat(wrap.style.getPropertyValue("--podium-h")) + tekort); fit(); } };
}

// ------------------------------------------------------------------ uiterlijk

export const lookVan = (ch, uitrusting) => ({ ...uitrusting, ch, haar: { id: ch.kapsel, kleur: HAIRCOLORS[ch.haarkleur] }, baard: { id: ch.baard } });
// schade: per item-id hoe gehavend (standaard uit de opslag; in een gevecht uit de strijder)
// aan: per slot een ref (uid van een exemplaar); schade(ref): hoe gehavend (standaard uit de opslag)
export const lookSpeler = (s = save, aan = heelAan(s), schade) => lookVan(s.ch, lookUitrusting(s, aan, schade));
// (een andere speler met een kapsel dat we niet kennen: een gewone Batavier in plaats van niets)
const GEWOON = { ch: {}, haar: { id: "knot", kleur: "#8a5a2a" }, baard: { id: "kort" } };
export const lookTegen = (t) => (t.speler && !uiterlijkGeldig(t.ch) ? { ...t.uitrusting, ...GEWOON } : t.monster ? { monster: t.monster, kleur: t.kleur, ...(t.draagt ? { draagt: t.draagt } : {}) } : { ...t.uitrusting, ...(t.streek ? { streek: t.streek } : {}), ch: t.ch, haar: t.haar, baard: t.baard });

// ------------------------------------------------------------------ figuren

// stage.plaatlicht = plaatNaam(bg): iedereen op dit podium krijgt het licht van de plaat (data/licht.js), zoals in het kamp
// grond: y van de voeten (standaard GROND); schaal: kleiner tekenen (verder weg, achter een toonbank)
export function figuur(stage, look, x, yaw, { grond = GROND, schaal = 1, schaduw = true } = {}) {
  const f = { rig: bouwModel(look), x, yaw, pose: structuredClone(POSES.staan), dy: 0, val: 0, flits: 0, zicht: 1, helder: 1, adem: true, look, grond, schaal, plaat: stage?.plaatlicht };
  f.schaduw = el("div", { className: "shadow" }); f.canvas = el("canvas", { className: "fig" });
  if (schaal !== 1) { f.canvas.style.transformOrigin = `180px ${VOET}px`; f.canvas.style.transform = `scale(${schaal})`; }
  if (!schaduw) f.schaduw.style.display = "none";
  stage?.append(f.schaduw, f.canvas);                     // zonder podium: in een 3D-ruimte (kern/ruimte/), die tekent hem zelf
  return f;
}
export function wisselLook(f, look) {
  const inHand = f.rig.schiet?.inHand;
  f.rig = bouwModel(look); f.look = look;
  if (inHand) pakAfstand(f.rig, true);
  if (f.munitie) zetMunitie(f.rig, ...f.munitie);
  for (const { deel, o } of f.vast ?? []) deel(f.rig)?.add(o);        // pijlen die in hem steken
}

// Kleding en haar die nazwaaien, en ogen die knipperen. Het nazwaaien hoort bij de filmeffecten.
const rustig = stilBeeld();
function leef(f, p, now) {
  const Z = (f.zwaai ??= maakZwaai()), dt = Math.min(0.1, Math.max(0, now - (f.vorig ?? now)) / 1000); f.vorig = now;
  const mee = !rustig && !f.rig.monster && f.rig.M && instelling("mooi"); f.rig.zwaai = mee ? Z : null;
  if (mee) stapZwaai(Z, f.rig, p, { x: f.x / PX_PER_M, yaw: f.yaw, dy: f.dy, val: f.val, dt: dt * tempo() * (klok(now) < 0.1 ? 0.05 : 1) });
  zetMimiek(f.rig, f.stemming, !rustig && (now + Z.wind * 1000) % (3400 + Z.wind * 90) < 130);
}
// Zijn houding van nu, met de adem erbij.
export function poseer(f, now) {
  let p = f.pose;
  if (f.adem) { p = structuredClone(p); const a = Math.sin(now / 420 + f.x); p.lean += a * 1.3; p.R[2] += a * 3; p.L[2] -= a * 2; }
  leef(f, p, now); zetPose(f.rig, p, f.dy);
  zetVal(f.rig, f.val);
}
function tekenFiguur(f, now) {
  poseer(f, now);
  const licht = f.plaat && lichtPlat(f.plaat, f.x, FIG_W, now);
  if (licht) zetLicht(licht); R.draw(f.rig.root, f.canvas, f.yaw, f.flits); if (licht) zetLicht();
  const k = f.schaal ?? 1, gr = f.grond ?? GROND;
  f.canvas.style.left = `${Math.round(f.x - 180)}px`; f.canvas.style.top = `${gr - VOET}px`;
  f.schaduw.style.left = `${Math.round(f.x - ((f.rig.schaduw ?? 70) / 2 + f.val * 30 * Math.sign(-f.yaw)) * k)}px`; f.schaduw.style.top = `${gr - 7 * k}px`;
  f.schaduw.style.width = `${((f.rig.schaduw ?? 70) * (1 + f.val)) * k}px`;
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
  const rig = bouwModel(look), h = LENGTE[look.ch?.lengte ?? 1]?.height ?? 1;
  // een monster past niet met zijn kop in beeld: dan het hele beest, klein
  const r = rig.monster ? (PORTRET.monster ??= makeRenderer(44, 44, 3.4, 1.3)) : (PORTRET[h] ??= makeRenderer(44, 44, 0.5, 1.6 * h));
  zetPose(rig, POSES.staan); r.draw(rig.root, canvas, yaw);
}
