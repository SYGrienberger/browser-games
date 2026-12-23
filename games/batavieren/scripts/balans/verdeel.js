// Rekent hoofdstuk 6 (wat: "item"), 7 ("afstand") , 8 ("set") en 9 ("smid") op alle processorkernen tegelijk. De volgorde en de uitkomst blijven gelijk.
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { availableParallelism } from "node:os";

export async function verdeel(aantal, n, wat = "item") {
  const uit = new Array(aantal); let volgende = 0;
  await Promise.all(Array.from({ length: Math.min(4, availableParallelism()) }, () => new Promise((klaar, stuk) => {
    const w = new Worker(new URL(import.meta.url), { workerData: { n, wat } });
    const geef = () => { if (volgende < aantal) w.postMessage(volgende++); else { w.terminate(); klaar(); } };
    w.on("message", ({ i, r }) => { uit[i] = r; geef(); }); w.on("error", stuk); geef();
  })));
  return uit;
}
if (!isMainThread) {
  const MEET = { afstand: () => import("./afstand.js").then((m) => m.meetAfstand), set: () => import("./sets.js").then((m) => m.meetSet), smid: () => import("./smeden.js").then((m) => m.meetSmid), item: () => import("./spel.js").then((m) => m.meetItem) };
  const klaar = MEET[workerData.wat]();
  parentPort.on("message", async (i) => parentPort.postMessage({ i, r: (await klaar)(i, workerData.n) }));
}
