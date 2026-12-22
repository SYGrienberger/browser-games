import { el } from "../../../kern/dom.js";

// Dingen in twee kolommen: grote kaarten (stats) of, met smal, knoppen dichter bij elkaar (moves).
export const raster = ({ smal = false } = {}, ...k) => el("div", { className: smal ? "movegrid" : "skillgrid" }, ...k);
