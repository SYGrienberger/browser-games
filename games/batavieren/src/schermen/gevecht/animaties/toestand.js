// Grote momenten: een baas verandert, pantser deukt of valt eraf, iemand gaat neer.
import { esc, wait, tween, tempo } from "../../../kern/dom.js";
import { tril } from "../../../kern/instellingen.js";
import { naarPose, wisselLook, GROND } from "../../../kern/podium.js";
import { auw } from "../effecten.js";
import * as S from "../../../kern/geluid.js";

// een baas verandert: grote tekst, en hij laat zien wie hij is
export async function fase(B, e) {
  const f = B.F[e.wie];
  B.schud(); S.speel(B.luid ? "ooh" : "grom", { vol: 1, toon: 0.7 });
  B.vonken(f.x, GROND - 120, ["#c8323c", "#ffd84a", "#fff"], 24, 1.5);
  naarPose(f, "juich", 300);
  B.roep(e.tekst ?? "");
  await B.ctx.aankondiging(esc(e.naam), "", 1300 * tempo(), 0, "14px");
  await naarPose(f, B.rustPose(e.wie), 300);
}

// zijn balk bezieling is vol: hij kan een move doen
export async function bezield(B, e) {
  const f = B.F[e.wie];
  S.speel("winst", { vol: B.benIk(e.wie) ? 0.5 : 0.2, toon: 1.3 });
  B.vonken(f.x, GROND - 120, ["#b86ae8", "#ffd84a", "#fff"], 18, 1.2);
  B.fx(f.x, GROND - 215, "BEZIELD!", "geel");
  await wait(300);
}

// een stuk pantser valt eraf: van het figuur af, met wat vonken en een klap op de grond
export async function pantserWeg(B, e) {
  const f = B.F[e.wie];
  B.weg[e.wie].push(e.plek);
  wisselLook(f, B.lookNu(e.wie));
  S.speel("blok", { vol: 1, toon: 0.7 }); B.schud();
  B.vonken(f.x, GROND - (e.plek === "helm" ? 170 : 110), ["#c3cbd4", "#7d8794", "#fff"], 18, 1.2);
  B.fx(f.x, GROND - 230, `${e.naam.toUpperCase()} KAPOT!`, "rood");
  await wait(350);
}

// een stuk pantser zakt onder de helft of een kwart van zijn stevigheid: je ziet het deuken
export function deuk(B, id, e) {
  const f = B.F[id];
  wisselLook(f, B.lookNu(id));
  S.speel("blok", { vol: 0.7, toon: 0.8 });
  B.vonken(f.x, GROND - ({ helm: 170, benen: 40, armen: 110 }[e.deuk.plek] ?? 110), ["#c3cbd4", "#7d8794"], 8, 0.8);
  B.fx(f.x, GROND - 240, `${e.deuk.naam.toUpperCase()} DEUKT!`, "grijs");
}

export async function ko(B, e) {
  const f = B.F[e.wie], w = B.F[e.door];
  f.adem = false;
  await naarPose(f, "raak", 120);
  if (B.benIk(e.wie)) { S.speel(auw(), { toon: 0.85 }); tril([80, 60, 160]); }
  if (e.winnaar) B.nadruk.valt();
  await tween(700, (t) => { const b = t < 0.75 ? (t / 0.75) ** 2 : 1 - Math.sin(((t - 0.75) / 0.25) * Math.PI) * 0.06; f.val = b; });
  S.speel("ko"); if (e.winnaar) B.nadruk.los();
  if (e.winnaar) B.tribune.slot(e.winnaar);
  B.stof(f.x - Math.sign(f.yaw) * 45, 26, 1.5, 50);
  await wait(300);
  if (!e.winnaar) return;                 // er staan er nog: door
  await naarPose(w, "juich", 300);
  for (let i = 0; i < 3; i++) await tween(260, (t) => { w.dy = Math.sin(t * Math.PI) * 0.1; });
}
