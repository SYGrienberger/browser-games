import { el } from "../../../kern/dom.js";
import { icoon } from "../../pixel.js";

const LEEG = { Y: "#5a4030", W: "#6a4e3c" };
// Hoeveel sterren iets kreeg: sterren(2) geeft twee gouden en één lege.
export const sterren = (n, { van = 3, titel = "" } = {}) => el("span", { className: "sterren", role: "img", title: titel, ariaLabel: `${n} van ${van} sterren` },
  ...Array.from({ length: van }, (_, i) => icoon("ster", 2, i < n ? {} : { map: LEEG })));
