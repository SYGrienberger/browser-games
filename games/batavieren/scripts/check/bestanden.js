// Geen grote bestanden: wat te lang wordt, splits je in een map met stukken (zie docs/architectuur.md).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { faal } from "./hulp.js";

const REGELS = 200, BYTES = 14_000;
const HIER = fileURLToPath(new URL("../../", import.meta.url));
for (const map of ["src", "worker", "scripts"]) for (const f of fs.readdirSync(path.join(HIER, map), { recursive: true })) {
  if (!/\.(js|css)$/.test(f)) continue;
  const s = fs.readFileSync(path.join(HIER, map, f), "utf8"), n = s.trimEnd().split("\n").length, b = Buffer.byteLength(s);
  if (n > REGELS || b > BYTES) faal(`${map}/${f} is te groot (${n} regels, ${(b / 1000).toFixed(1)} kB; hoogstens ${REGELS} regels en ${BYTES / 1000} kB): splits het`);
}
