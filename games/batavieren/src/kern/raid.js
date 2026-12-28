// De verbinding met een raid op de server (worker/raid.js): een WebSocket per lobby.
//
//   const v = await maakRaid(id)            -> lobbycode (en dan verbind(lobby))
//   const v = verbind(lobby, { bij })      bij(m): elk bericht (lobby, start, klaar, fout); v.bij = f vervangt hem
//   v.start()                              de host begint
//   v.zet(actie)                           jouw zet ({ type, doel, zone? })
//   await v.volgende()                     de volgende actie in het gevecht (van wie dan ook, in volgorde)
//   v.roep(i, doel)                        een kreet (KRETEN in data/raids.js); komt bij iedereen binnen via bij()
//   v.rest()                               seconden die wie aan zet is nog heeft (null: onbekend)
//   v.plannen                              wat de vijanden van plan lijken ({ id: { toon, doel, zone } })
//   v.kracht(id)                           samen overleven: je keuze tussen twee golven
//   v.tafel, v.begin, v.golf               de laatste stand van de tafel, het laatste "start"-bericht, en welke golf jij speelt
//   nieuwGevecht(v)                        begon er een gevecht dat jij nog niet zag? Dan daarheen (geeft true)
//   v.weg()                                de lobby verlaten / de verbinding sluiten (in een tweegevecht: opgeven)
//
// Geeft je tegenstander in een tweegevecht op, dan komt er in plaats van een actie
// { opgegeven: naam, winnaar } uit volgende(): het gevecht is dan voorbij.
//
// Valt de verbinding weg, dan verbinden we opnieuw; de server stuurt dan de hele log en we slaan
// over wat we al hadden (vanaf).
import { api, wolk } from "./opslag.js";
import { ga } from "./schermen.js";

export async function maakRaid(raid) {
  await wolk.upload().catch(() => {});          // de server bouwt je strijder uit je save daar
  const { lobby } = await api("raid", { methode: "POST", code: wolk.code(), data: { raid } });
  return lobby;
}

export function verbind(lobby, { bij = () => {} } = {}) {
  const V = { bij, plannen: {}, tafel: null, begin: null, golf: -1 };
  let tot = null;                     // wanneer de beurt om is, op onze eigen klok
  let ws = null, dicht = false, poging = 0;
  // per golf (0: een gewone raid) de acties die nog niet gespeeld zijn, en hoeveel van de log we al hebben: de volgende
  // golf kan al beginnen terwijl jij de laatste klappen van deze nog ziet
  const rijen = {}, rij = (golf) => (rijen[golf] ??= { acties: [], gehad: 0 }), wachters = [];
  const verder = () => { const { acties } = rij(Math.max(0, V.golf)); while (wachters.length && acties.length) wachters.shift()(acties.shift()); };

  function open() {
    const url = `${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/api/raid/${lobby}`;
    ws = new WebSocket(url);
    ws.onopen = () => { poging = 0; ws.send(JSON.stringify({ type: "hallo", code: wolk.code() })); };
    ws.onmessage = (e) => {
      let m; try { m = JSON.parse(e.data); } catch { return; }
      if (m.tafel) { V.tafel = m.tafel; tot = m.tafel.tot ? Date.now() + m.tafel.tot - m.tafel.nu : null; V.plannen = m.tafel.plannen ?? {}; }
      if (m.type === "start") V.begin = m;
      if (m.type === "acties") {
        const R = rij(m.tafel?.golf ?? 0);
        // alleen wat nieuw is (na terugkomen stuurt de server alles opnieuw)
        for (let i = Math.max(0, R.gehad - m.vanaf); i < m.acties.length; i++) R.acties.push(m.acties[i]);
        R.gehad = Math.max(R.gehad, m.vanaf + m.acties.length);
        verder();
      }
      // de server sluit de tafel (afgewezen, opgeruimd): niet opnieuw verbinden
      if (m.type === "fout" && m.einde) dicht = true;
      if (m.type === "klaar" && m.opgegeven) { rij(0).acties.push({ opgegeven: m.opgegeven, winnaar: m.winnaar }); verder(); }
      V.bij(m);
    };
    ws.onclose = () => {
      if (dicht) return;
      if (poging > 6) return V.bij({ type: "fout", tekst: "Geen verbinding met de raid.", einde: true });
      V.bij({ type: "verbinding", weg: true });
      setTimeout(open, Math.min(8000, 500 * 2 ** poging++));
    };
  }
  open();

  const stuur = (m) => { if (ws?.readyState === 1) ws.send(JSON.stringify(m)); };
  return Object.assign(V, {
    lobby,
    start: () => stuur({ type: "start" }),
    roep: (i, doel) => stuur({ type: "roep", i, doel }),
    // zijn er nog zetten die je niet zag, dan loopt het beeld achter en zegt de klok niets
    rest: () => (tot && !rij(Math.max(0, V.golf)).acties.length ? Math.max(0, Math.ceil((tot - Date.now()) / 1000)) : null),
    kracht: (id) => stuur({ type: "kracht", id }),
    zet: (actie) => stuur({ type: "zet", actie }),
    volgende: () => new Promise((res) => { wachters.push(res); verder(); }),
    weg() { dicht = true; stuur({ type: "weg" }); ws?.close(); },
  });
}

// Het gevecht neemt de verbinding over (en de berichten).
export function nieuwGevecht(V) {
  const m = V.begin, golf = m?.tafel.golf ?? 0; if (!m || golf <= V.golf) return false;
  V.golf = golf;
  ga("gevecht", m.tafel.gebied, { modus: "raid", id: m.tafel.raid, ...(golf ? { golf } : {}) }, { opzet: m.opzet, bron: m.bron, ik: m.ik, verbinding: V });
  return true;
}
