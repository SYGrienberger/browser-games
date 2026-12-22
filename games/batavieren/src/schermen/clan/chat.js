// De clanchat: praten met iedereen in je clan. Bij "Melden" kies je om wie het gaat.
import { haalClanberichten, stuurClanbericht, meldInClan, blokkeer, wanneer } from "../../kern/berichten.js";
import { clanGelezen } from "../../kern/oproepen.js";
import { knop, kaartje, keuzes, tekstwolk, detailtekst } from "../../ui/onderdelen.js";
import { praatvak } from "../spelers/praatvak.js";

export function chat(P, D, hulp) {
  const V = praatvak(P, {
    haal: haalClanberichten, stuur: stuurClanbericht,
    wolk: (b, vorige) => tekstwolk({ tekst: b.tekst, tijd: wanneer(b.t), mijn: b.mijn, van: !b.mijn && vorige?.pid !== b.pid ? b.naam : null }),
    leeg: `Nog geen berichten. Iedereen in ${D.clan.naam} kan lezen wat je hier schrijft. Wie later bij de clan komt, leest dit niet terug.`,
    bijFout: (e) => { if (e.status === 409) hulp.opnieuw(() => {}); },        // je zit niet meer in deze clan
  });
  let open = false, over = null;
  const doe = (f, na) => async (e) => { const k = e.currentTarget; k.disabled = true; try { await f(); na(); } catch (err) { V.zeg(err.message, true); k.disabled = false; } };
  function toonOpties() {
    const wie = [...new Map(V.berichten().filter((b) => !b.mijn).map((b) => [b.pid, b.naam])).entries()], naam = new Map(wie).get(over);
    V.opties(!open ? null : kaartje({ naam: "Vervelende berichten?",
      inhoud: wie.length ? keuzes(wie, over, (pid) => { over = pid; toonOpties(); }) : null,
      tekst: !wie.length ? "Er heeft nog niemand anders iets geschreven." : !naam ? "Kies om wie het gaat." : `Melden: de beheerder leest dan de laatste 20 berichten. Blokkeren: je ziet niets meer van ${naam}, en jullie zijn geen vrienden meer.`,
      voet: naam ? [knop("Melden", doe(() => meldInClan(over), () => V.zeg("Gemeld. De beheerder kijkt ernaar.")), { hoofd: true }), knop("Blokkeren", doe(() => blokkeer(over, true), () => chat(P, D, hulp)))] : null }));
  }
  async function begin() {
    P.vul(detailtekst("Laden…"));
    try {
      await V.begin(); clanGelezen();
      P.kop("DE CLANCHAT", knop("Melden", () => { open = !open; over = null; toonOpties(); }, { titel: "Iemand melden of blokkeren" }));
    } catch (e) { P.vul(detailtekst(e.status ? e.message : "Geen verbinding met de server."), knop("Opnieuw", begin, { hoofd: true, toets: "r enter" })); }
  }
  begin();
}
