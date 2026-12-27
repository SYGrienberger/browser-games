import { el, klassen } from "../../../kern/dom.js";

const vaandel = (kant, { naam, sub }) => el("div", { className: klassen("slagdoek", kant, naam.length > 13 && "lang") }, el("b", { textContent: naam }), sub ? el("small", { textContent: sub }) : null);

// Het begin van een gevecht: twee vaandels slaan vanaf de zijkanten dicht, met de namen erop.
// links, rechts: { naam, sub? }. Geeft { el, open() }: open laat ze weer uit elkaar schuiven en ruimt ze op.
export function vaandels(stage, { links, rechts }) {
  const e = el("div", { className: "vaandels" }, vaandel("links", links), vaandel("rechts", rechts), el("i", { textContent: "TEGEN" }));
  stage.append(e);
  return { el: e, open() { e.classList.add("open"); setTimeout(() => e.remove(), 450); } };
}
