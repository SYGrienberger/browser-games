// Rekent de items van hoofdstuk 6 op alle processorkernen tegelijk. De volgorde en de uitkomst blijven gelijk.
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { availableParallelism } from "node:os";

export async function verdeel(aantal, n) {
  const uit = new Array(aantal); let volgende = 0;
  await Promise.all(Array.from({ length: Math.min(4, availableParallelism()) }, () => new Promise((klaar, stuk) => {
    const w = new Worker(new URL(import.meta.url), { workerData: { n } });
    const geef = () => { if (volgende < aantal) w.postMessage(volgende++); else { w.terminate(); klaar(); } };
    w.on("message", ({ i, r }) => { uit[i] = r; geef(); }); w.on("error", stuk); geef();
  })));
  return uit;
}
if (!isMainThread) {
  const klaar = import("./spel.js");
  parentPort.on("message", async (i) => parentPort.postMessage({ i, r: (await klaar).meetItem(i, workerData.n) }));
}
