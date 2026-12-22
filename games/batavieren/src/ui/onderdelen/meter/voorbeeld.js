import { meter, weegmeter } from "./meter.js";
import { el } from "../../../kern/dom.js";

const vol = (m, v) => { m.zet(v); return m.el; };
export default { toon: () => [
  el("div", { className: "pbalk2 hp" }, vol(meter({ getal: el("em", { className: "nr", textContent: "44/60" }) }), 0.7)),
  el("div", { className: "pbalk2 hp laag" }, vol(meter({ getal: el("em", { className: "nr", textContent: "6/60" }) }), 0.1)),
  el("div", { className: "pbalk2 sta" }, vol(meter(), 1)),
  vol(weegmeter({ klas: "pbalk" }), -60), vol(weegmeter({ klas: "pbalk" }), 60)] };
