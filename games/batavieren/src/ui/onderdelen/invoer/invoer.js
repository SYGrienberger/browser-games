import { el } from "../../../kern/dom.js";

// Een tekstveld. klas: "codeinvoer" (een code), "naam" (je naam in de maker), "berichtinvoer" (een zin); opties: alles wat een
// <input> kent (maxLength, value, oninput …).
export const invoer = (hint, klas = "codeinvoer", opties = {}) => el("input", { className: klas, placeholder: hint, spellcheck: false, autocomplete: "off", ...opties });
