// Wat er nieuw is (data/nieuws.js): van nieuw naar oud, elke regel één korte zin met een icoon, en je ziet elke ronde één keer.
import { NIEUWS, ongelezen } from "../../src/data/nieuws.js";
import { ICON } from "../../src/ui/pixel.js";
import { faal } from "./hulp.js";

const MAAND = ["januari", "februari", "maart", "april", "mei", "juni", "juli", "augustus", "september", "oktober", "november", "december"];
NIEUWS.forEach((N, i) => {
  const [, j, m, d] = /^(\d{4})-(\d\d)-(\d\d)(-\d)?$/.exec(N.id) ?? [];
  if (!j || N.datum !== `${+d} ${MAAND[m - 1]} ${j}`) faal(`nieuws ${N.id}: id en datum horen bij elkaar (2026-12-28, "28 december 2026")`);
  if (i && !(N.id < NIEUWS[i - 1].id)) faal(`nieuws ${N.id}: de nieuwste staat bovenaan, en elk id is anders`);
  if (!N.titel || !N.regels.length) faal(`nieuws ${N.id}: geen titel of regels`);
  for (const [ic, wat] of N.regels) {
    if (!ICON[ic]) faal(`nieuws ${N.id}: het icoon ${ic} bestaat niet`);
    if (!/^[A-Z].*[.!?]$/.test(wat) || wat.length > 110) faal(`nieuws ${N.id}: maak hier een korte zin van (hooguit 110 tekens): ${wat}`);
  }
});
if (ongelezen(null).length !== 1 || ongelezen(NIEUWS[0].id).length || ongelezen(NIEUWS[2].id).length !== 2) faal("nieuws: je ziet een ronde niet precies één keer");
console.log(`nieuws: ${NIEUWS.length} rondes, de nieuwste van ${NIEUWS[0].datum}`);
