import { el, klassen } from "../../../kern/dom.js";
import { uitlegregel, naamregel } from "../tekst/tekst.js";

// Een kaartje in een paneel (missie, raid, lobby): naam, uitleg en onderaan een rij met chips en knoppen.
// beeld: een icoon voor de naam. inhoud: iets tussen de naam en de uitleg.
export const kaartje = ({ naam, tekst = null, beeld = null, inhoud = null, voet = null, klas = "" }) => el("div", { className: klassen("missie", klas) },
  beeld ? el("div", { className: "mkop" }, beeld, naamregel(naam)) : naamregel(naam), inhoud, tekst ? uitlegregel(tekst) : null, voet ? kaartvoet(voet) : null);
export const kaartvoet = (...k) => el("div", { className: "mvoet" }, ...k);
export const kaartjes = (...k) => el("div", { className: "missies" }, ...k);
// Een code om door te geven, groot en in één keer te kiezen (inhoud van een kaartje).
export const deelcode = (code) => el("div", { className: "lobbycode", textContent: code });
