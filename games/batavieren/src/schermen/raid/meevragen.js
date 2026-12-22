// In de lobby van een raid: je vrienden die nu online zijn, met een knop om ze mee te vragen. Ze krijgen een balkje.
//   const M = meevragen(lobby); M.kaart(T) (null als er niemand te vragen is); M.stop()
import { vulMet } from "../../kern/dom.js";
import { haalVrienden } from "../../kern/vrienden.js";
import { vraagMee } from "../../kern/oproepen.js";
import { knop, kaartje, kaartjes, lijstrij, uitlegregel } from "../../ui/onderdelen.js";

const VERS = 10_000;

export function meevragen(lobby) {
  const vak = kaartjes(), stand = new Map();     // pid → wat er op zijn rij staat
  let vrienden = null, T = null;
  const teken = () => {
    if (!T) return;
    const hier = (vrienden ?? []).filter((s) => s.online && !T.spelers.some((x) => x.pid === s.pid));
    vulMet(vak, vrienden === null ? null : kaartje({ naam: "Vraag een vriend mee", inhoud: hier.length
      ? hier.map((s) => lijstrij({ tekst: s.naam, sub: stand.get(s.pid) ?? `level ${s.lv}`, na: knop("Vraag mee", (e) => vraag(s, e.currentTarget), { icoon: "vrienden", titel: `Vraag ${s.naam} mee`, uit: stand.has(s.pid) }) }))
      : uitlegregel(vrienden.length ? "Er is nu geen andere vriend online." : "Je hebt nog geen vrienden. In het kamp voeg je ze toe bij Vrienden.") }));
  };
  async function vraag(s, k) {
    k.disabled = true;
    try { await vraagMee(s.pid, lobby); stand.set(s.pid, "gevraagd, wacht op antwoord"); setTimeout(() => { stand.delete(s.pid); teken(); }, 120_000); }
    catch (e) { stand.set(s.pid, e.message); setTimeout(() => { stand.delete(s.pid); teken(); }, 5000); }
    teken();
  }
  const laad = () => haalVrienden().then((d) => { vrienden = d.vrienden; teken(); }).catch(() => {});
  laad();
  const klok = setInterval(laad, VERS);
  return { kaart(tafel) { T = tafel; teken(); return vak; }, stop: () => clearInterval(klok) };
}
