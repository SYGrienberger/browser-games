// Ontmoetingen onderweg: soms staat er iemand langs de weg die geen ruzie zoekt, maar wel iets van je wil. Welke je
// krijgt en wat er dan gebeurt, regelt spel/onderweg.js (ook op de server); hier wat er te kiezen valt. Puur.
//
//   id: {
//     in         de gebieden waar je hem kunt tegenkomen (niks = overal)
//     als        (save, koos) → alleen dan; koos(id) = wat je bij een eerdere ontmoeting koos. Zo komt een keuze terug.
//     vaker      mag steeds opnieuw (de rest komt één keer en telt mee voor de meter Germaan ↔ Romein)
//     wie        zijn gezicht: een id uit GEZICHTEN (data/onderweg/gezichten.js)
//     titel, tekst: [regels]
//     opties: { id: { tekst, …gevolg, kans?, mis? } }     met kans (0..1): lukt het niet, dan geldt mis
//   }
// Een gevolg: { na: [regels], schuif (− Germaan, + Romein), goud, wond, drank, kist, val }
//   goud    keer de maat van dit gebied (prijzen.maat; een geneesdrank kost er vier); min = het kost je geld (en dan moet je het hebben)
//   wond    deel van je leven eraf; min = je geneest zoveel
//   drank   drankjes erbij of (min) eraf; kist: true = een dichte kist van dit gebied; val: true = hij valt je aan
import { EENMALIG } from "./onderweg/eenmalig.js";
import { VERVOLG } from "./onderweg/vervolg.js";
import { VAKER } from "./onderweg/vaker.js";

export const ONDERWEG = { ...EENMALIG, ...VERVOLG, ...VAKER };
