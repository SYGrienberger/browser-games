// De reiskaart van Germania Inferior. Je portretje loopt over de stippelpaden; tik op een plek
// om erheen te reizen. Wat er per plek te doen is, komt uit data/gebieden.js.
import { el, tween, app } from "../kern/dom.js";
import { registreer, hier, ga } from "../kern/schermen.js";
import { save, bewaar } from "../kern/opslag.js";
import { podium, portret, lookSpeler } from "../kern/podium.js";
import { PLEKKEN, paden, route } from "../data/kaart.js";
import { GEBIED } from "../data/gebieden.js";
import { zijpaneel, knop, terugKnop, titelbord, geld, zet as zetZone } from "../ui/onderdelen.js";
import * as S from "../kern/geluid.js";

registreer("reis", (doel = null) => {
  const actief = hier();
  S.sfeer("bos");
  const { wrap, stage, scherm, ui } = podium("/bg/kaart.webp");
  stage.classList.add("reis");
  const plek = () => (PLEKKEN[save.plek] ? save.plek : "woud");
  const open = (id) => !!GEBIED[id] && !GEBIED[id].later && GEBIED[id].open(save);
  const klaar = (id) => open(id) && GEBIED[id]?.klaar(save);

  // stippelpaden
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("class", "paden"); svg.setAttribute("viewBox", "0 0 640 360");
  for (const p of paden()) {
    const l = document.createElementNS(NS, "polyline");
    l.setAttribute("points", p.punten.map((q) => q.join(",")).join(" "));
    l.setAttribute("class", open(p.a) && open(p.b) ? "pad" : "pad dicht");
    svg.append(l);
  }
  stage.append(svg);

  // spelden met naambordjes
  for (const [id, P] of Object.entries(PLEKKEN)) {
    const s = el("button", { className: `speld ${open(id) ? (klaar(id) ? "klaar" : "open") : "dicht"}`, title: P.naam, onclick: (e) => { e.stopPropagation(); reis(id); } },
      el("span", { className: "kop", textContent: open(id) ? (klaar(id) ? "✓" : P.gebied) : "🔒" }));
    s.style.left = `${P.x}px`; s.style.top = `${P.y}px`;
    const n = el("div", { className: `plaats ${P.label}`, textContent: P.gebied ? `${P.gebied} · ${P.naam}` : P.naam });
    n.style.left = `${P.x}px`; n.style.top = `${P.y}px`;
    stage.append(n, s);
  }

  // jij: een rond portretje dat over de paden loopt
  const ik = el("div", { className: "ik" }), gezicht = el("canvas");
  ik.append(gezicht);
  portret(gezicht, lookSpeler(), 20);
  const zet = (x, y) => { ik.style.left = `${x}px`; ik.style.top = `${y}px`; };
  zet(PLEKKEN[plek()].x, PLEKKEN[plek()].y);
  stage.append(ik);

  // vaste indeling: terug naar het kamp, de titel en je geld linksboven; een plek opent een paneel
  zetZone(ui.links, terugKnop(() => ga("kamp", plek()), "Naar het kamp"), titelbord("GERMANIA INFERIOR", "het jaar 70"), geld(save));
  let paneel = null;
  const sluitPaneel = () => { paneel?.weg(); paneel = null; };
  stage.addEventListener("click", sluitPaneel);
  app().replaceChildren(wrap);

  let bezig = false;
  async function reis(id) {
    if (bezig || !actief()) return;
    if (!open(id) || id === plek()) return toon(id);
    bezig = true; sluitPaneel();
    const pts = route(plek(), id);
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], ms = Math.hypot(x1 - x0, y1 - y0) * 9;
      ik.classList.toggle("links", x1 < x0);
      await tween(ms, (t) => zet(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t));
      if (!actief()) return;
    }
    save.plek = id; bewaar(); bezig = false;
    toon(id);
  }

  function toon(id) {
    const P = PLEKKEN[id], G = GEBIED[id];
    const plaatje = el("div", { className: "plekplaatje" });
    plaatje.style.backgroundPosition = `${-(P.x * 2 - 40)}px ${-(P.y * 2 - 40)}px`;
    const inhoud = [el("div", { className: "plekkop" }, plaatje, el("p", { textContent: P.tekst }))];
    if (!open(id)) inhoud.push(el("p", { className: "slot", textContent: `🔒 ${G?.slot ?? "Nog niet ontdekt."}` }));
    else {
      inhoud.push(knop("Naar het kamp", () => ga("kamp", id), { icoon: "kook", klas: "vol", toets: "h" }));
      const vecht = (n) => () => ga("gevecht", id, n);
      // sneltoetsen: het volgende gevecht ook met Enter, vrij spel met V, de rest 1, 2, 3 …
      let enter = false;
      const toets = (s) => (s.vrij ? "v" : `${s.status === "nu" && !enter && (enter = true) ? "enter " : ""}${s.n + 1}`);
      for (const s of G.ladder(save)) {
        if (s.groot) { inhoud.push(knop(s.knop, vecht(s.n), { hoofd: true, icoon: "zwaard", sub: s.naam, klas: "vol", toets: toets(s) })); continue; }
        inhoud.push(el("div", { className: `stap${s.status === "gehad" ? " gehad" : ""}${s.status === "nu" ? " nu" : ""}${s.baas ? " baas" : ""}${s.vrij ? " vrij" : ""}` },
          el("span", { className: "nr", textContent: s.vrij ? "♾" : s.status === "gehad" ? "✓" : s.baas ? "☠" : String(s.n + 1) }),
          el("span", { className: "inaam", textContent: s.naam }),
          s.knop ? knop(s.knop, vecht(s.n), { hoofd: s.status === "nu", toets: toets(s) }) : null));
      }
    }
    sluitPaneel();
    paneel = zijpaneel(scherm, { kant: P.x < 320 ? "rechts" : "links", titel: P.gebied ? `GEBIED ${P.gebied} · ${P.naam.toUpperCase()}` : P.naam.toUpperCase(), sluit: sluitPaneel });
    paneel.vul(...inhoud);
  }
  if (doel) reis(doel); else toon(plek());
});
