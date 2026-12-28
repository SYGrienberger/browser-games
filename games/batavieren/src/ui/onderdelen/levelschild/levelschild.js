import { el, klassen } from "../../../kern/dom.js";

// Een gouden schildje met een level erop. klein: in een rij (een move); anders voor je eigen level.
export const levelschild = (level, { klein = false } = {}) => el("span", { className: klassen("lvschild", klein && "klein"), title: `Level ${level}`, textContent: level });
