// De reiskaart van Germania Inferior. Je portretje loopt over de stippelpaden; tik op een plek
// om erheen te reizen. Wat er per plek te doen is, komt uit data/gebieden.js.
import { el, tween, app } from "../kern/dom.js";
import { registreer, hier, ga } from "../kern/schermen.js";
import { save, bewaar } from "../kern/opslag.js";
import { podium, portret, lookSpeler } from "../kern/podium.js";
import { PLEKKEN, paden, route } from "../data/kaart.js";
import { GEBIED } from "../data/gebieden.js";
import * as S from "../kern/geluid.js";

registreer("reis", (doel = null) => {
  const actief = hier();
  S.sfeer("bos");
  const { wrap, stage } = podium("/bg/kaart.webp");
  stage.classList.add("reis");
  const plek = () => (PLEKKEN[save.plek] ? save.plek : "kamp");
  const open = (id) => id === "kamp" || (!!GEBIED[id] && !GEBIED[id].later && GEBIED[id].open(save));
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
    const s = el("button", { className: `speld ${id === "kamp" ? "thuis" : open(id) ? (klaar(id) ? "klaar" : "open") : "dicht"}`, title: P.naam, onclick: (e) => { e.stopPropagation(); reis(id); } },
      el("span", { className: "kop", textContent: id === "kamp" ? "⛺" : open(id) ? (klaar(id) ? "✓" : P.gebied) : "🔒" }));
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

  stage.append(el("div", { className: "kaarttitel", innerHTML: "GERMANIA INFERIOR<small>het jaar 70</small>" }),
    el("div", { className: "kaartgeld", textContent: `${save.goud}` }),
    el("button", { className: "kaartkamp", textContent: "⛺ Kamp", onclick: (e) => { e.stopPropagation(); reis("kamp"); } }),
    el("button", { className: "kaartmeer", textContent: "☰", title: "Meer", onclick: (e) => { e.stopPropagation(); ga("meer", "reis"); } }));
  const paneel = el("div", { className: "reispaneel" });
  stage.append(paneel);
  stage.addEventListener("click", () => paneel.classList.remove("aan"));
  paneel.addEventListener("click", (e) => e.stopPropagation());
  app().replaceChildren(wrap);

  let bezig = false;
  async function reis(id) {
    if (bezig || !actief()) return;
    if (!open(id) || id === plek()) return toon(id);
    bezig = true; paneel.classList.remove("aan");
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

  const knop = (tekst, f, hoofd = true) => el("button", { className: hoofd ? "hoofd" : "", textContent: tekst, onclick: f });
  function toon(id) {
    const P = PLEKKEN[id], G = GEBIED[id];
    const plaatje = el("div", { className: "plaatje" });
    plaatje.style.backgroundPosition = `${-(P.x * 2 - 40)}px ${-(P.y * 2 - 40)}px`;
    const inhoud = [el("p", { textContent: P.tekst })];
    if (id === "kamp") inhoud.push(el("div", { className: "row" }, knop("⛺ Het kamp in", () => ga("kamp"))));
    else if (!open(id)) inhoud.push(el("p", { className: "slot", textContent: `🔒 ${G?.slot ?? "Nog niet ontdekt."}` }));
    else {
      const vecht = (n) => () => ga("gevecht", id, n);
      for (const s of G.ladder(save)) {
        if (s.groot) {
          inhoud.push(el("div", { className: "stap nu" }, el("span", { className: "nr", textContent: "⚔" }), el("span", { className: "inaam", textContent: s.naam })),
            el("div", { className: "row" }, knop(s.knop, vecht(s.n))));
          continue;
        }
        inhoud.push(el("div", { className: `stap${s.status === "gehad" ? " gehad" : ""}${s.status === "nu" ? " nu" : ""}${s.baas ? " baas" : ""}` },
          el("span", { className: "nr", textContent: s.status === "gehad" ? "✓" : s.baas ? "☠" : String(s.n + 1) }),
          el("span", { className: "inaam", textContent: s.naam }),
          s.knop ? knop(s.knop, vecht(s.n), s.status === "nu") : null));
      }
    }
    paneel.replaceChildren(el("button", { className: "sluit", textContent: "✕", onclick: () => paneel.classList.remove("aan") }),
      plaatje, el("div", { className: "info" }, el("b", { textContent: P.gebied ? `GEBIED ${P.gebied} · ${P.naam.toUpperCase()}` : P.naam.toUpperCase() }), ...inhoud));
    paneel.classList.toggle("rechts", P.x < 320);
    paneel.classList.add("aan");
  }
  if (doel) reis(doel); else toon(plek());
});
