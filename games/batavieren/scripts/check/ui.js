// De vaste regels van de UI, en of elk scherm nog bekeken is.
import { faal, oudeStempel } from "./hulp.js";

// de UI: vaste regels (geen eigen knoppen, geen botsende klassen), en is elk scherm nog bekeken?
{
  const { uiRegels, uiAfdruk, leesUiStempel } = await import("../ui/regels.js");
  for (const r of uiRegels()) faal(`ui: ${r}`);
  if (leesUiStempel() !== uiAfdruk()) oudeStempel("ui: de schermen zijn veranderd sinds de laatste keuring. Draai `npm run ui` (docs/ui.md) en commit scripts/ui/stempel.json");
}
