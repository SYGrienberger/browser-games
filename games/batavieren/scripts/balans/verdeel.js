// Rekent hoofdstuk 6 (wat: "item"), 7 ("afstand"), 8 ("set"), 9 ("smid") 10 ("move") 11 ("combi") en 12 ("tover") op alle processorkernen tegelijk. De volgorde en de uitkomst blijven gelijk.
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { availableParallelism } from "node:os";

// aantal: hoeveel metingen, of een lijst met de nummers.
export async function verdeel(welke, n, wat = "item") {
  const nrs = Array.isArray(welke) ? welke : null, aantal = nrs?.length ?? welke, uit = new Array(aantal); let volgende = 0;
  await Promise.all(Array.from({ length: Math.min(4, availableParallelism()) }, () => new Promise((klaar, stuk) => {
    const w = new Worker(new URL(import.meta.url), { workerData: { n, wat } });
    const geef = () => { if (volgende < aantal) { const i = volgende++; w.postMessage({ i, nr: nrs ? nrs[i] : i }); } else { w.terminate(); klaar(); } };
    w.on("message", ({ i, r }) => { uit[i] = r; geef(); }); w.on("error", stuk); geef();
  })));
  return uit;
}
if (!isMainThread) {
  const MEET = { afstand: () => import("./afstand.js").then((m) => m.meetAfstand), tover: () => import("./tover.js").then((m) => m.meetTover), set: () => import("./sets.js").then((m) => m.meetSet), move: () => import("./moves.js").then((m) => m.meetMove), combi: () => import("./combis.js").then((m) => m.meetCombi), stel: () => import("./stel.js").then((m) => m.stelIn), smid: () => import("./smeden.js").then((m) => m.meetSmid), item: () => import("./spel.js").then((m) => m.meetItem) };
  const klaar = MEET[workerData.wat]();
  parentPort.on("message", async ({ i, nr }) => parentPort.postMessage({ i, r: (await klaar)(nr, workerData.n) }));
}
