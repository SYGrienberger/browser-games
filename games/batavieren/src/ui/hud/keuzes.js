// Wat er behalve lopen en aanvallen te kiezen is, voor de HUD en het pult.
import { px } from "../pixel.js";
import { UITDAGEN } from "../../spel/strijd/getallen.js";

// de toetsen van het gevecht (schermen/gevecht/besturing.js: TOETSEN), klein op de knoppen (alleen te zien op een computer)
export const TOETS = { renterug: "Q", terug: "A", vooruit: "D", renvooruit: "E", snel: "1", normaal: "2", zwaar: "3", schop: "F", verdedig: "S", uitdagen: "W", rust: "R", drink: "P", buidel: "I", dek: "G", hulp: "B", help: "H", schiet: "T" };
// Wat een loopknop doet volgt uit de kant waar je staat: sta je rechts (je werd uitgedaagd), dan is links vooruit.
const ANDERSOM = { terug: "vooruit", vooruit: "terug", renterug: "renvooruit", renvooruit: "renterug" };
export const loopZet = (plek, rechts) => (rechts ? ANDERSOM[plek] ?? plek : plek);
export const LOOPTITEL = { terug: "Een stap terug", vooruit: "Een stap vooruit", renterug: "Rennen: tot 3 vakken terug", renvooruit: "Rennen: tot 3 vakken vooruit" };
export const OVERIG = [["schop", "SCHOP", "voet", "duw 2 vakken"], ["verdedig", "VERDEDIG", "schild", `+10${px("bliksem", 0.8)} als niemand je raakt`], ["uitdagen", "UITDAGEN", "roep", `${px("duim", 0.8)} tot +${UITDAGEN.juich}${px("bliksem", 0.8)}`], ["rust", "RUST", "rust", `+25${px("bliksem", 0.8)}`], ["drink", "DRANKJE", "fles", ""], ["buidel", "BUIDEL", "rune", ""]];
// OVERIG, zonder wat jij niet hebt (een drankje en je buidel kunnen alleen op je tocht). Rechts van een drankje: hoeveel leven, en hoeveel je er hebt.
export const overigIn = (o) => OVERIG.filter(([id]) => o?.[id]).map((r) => (r[0] === "drink" ? [...r.slice(0, 3), `+${o.drink.hp}${px("hart", 0.8)} · ${o.drink.heeft}×`] : r));
// Schieten met je afstandswapen (o.schiet in spel/strijd/opties.js): het icoon, en wat eronder staat: "62%" en "7/10".
export const schietIcoon = (o) => (o.cat === "slinger" || o.cat === "stokslinger" ? "slinger" : o.cat === "werp" ? "speer" : "afstand");
export const schietKans = (o) => (o.mag ? `${Math.round(o.kans * 100)}%` : o.over ? "spannen" : o.heeft <= 0 ? "op" : o.waarom.toLowerCase());
export const schietTitel = (o) => `${o.naam}: schieten op waar je op mikt, nog ${o.heeft} van de ${o.max}${o.mag ? (o.dicht ? ". Hij staat naast je: je mikt slechter" : "") : `. ${o.waarom}`}`;
// Alleen als je met bondgenoten vecht (SAMEN in spel/strijd.js), of als er een makker met je meeloopt (strijd/hulp.js): [id, tekst, icoon]; de naam komt erachter.
export const SAMENDOEN = [["help", "HELP", "hart"], ["dek", "DEK", "schild"], ["hulp", "ROEP", "vrienden"]];
// helpen staat er alleen als er iemand te helpen valt
export const samenDoen = (o) => SAMENDOEN.filter(([id]) => o[id] && (id !== "help" || o.help.doel));
export const samenTekst = (id, tekst, o) => (o?.naam ? `${tekst} ${o.naam.split(" ")[0].toUpperCase()}` : tekst);
export const samenWat = (id, o) => (id === "help" ? "staat weer op" : id === "dek" ? "vangt zijn klap" : o.doet.toLowerCase());
// Steeds dezelfde aanval: hij ziet hem aankomen (voorspelbaar in spel/strijd/kansen.js).
export const doorzienTitel = (o) => `Doorzien: hij kent deze klap nu. ${Math.round(o.straf * 100)}% minder kans op raak; doe eerst een andere aanval.`;
export const SNELHEID = { snel: 1, normaal: 2, zwaar: 3 };
// De vaardigheden in de opties van de motor, in volgorde: [[id, o], …]
export const vaardigheden = (o) => Object.entries(o ?? {}).filter(([, x]) => x.vaardigheid);
