// Details van één ding, over het hele beeld: links alles van dit ding, rechts wat je nu op die plek draagt, en erboven
// alles wat er aan jou verandert als je het aantrekt.
import { el } from "../../kern/dom.js";
import { exemplaar, itemVan, isLeeg, zeldzaamVan, kanVerkopen, verkoopPrijs } from "../../spel/inventaris.js";
import { venster, detail, detailtekst, hint, kopje, chip } from "../../ui/onderdelen.js";
import { itemStats, historie, soortTekst, verschil } from "../../ui/stats.js";

export function toonDetails(scherm, save, x, plaatje) {
  const slot = itemVan(x).slot, nu = exemplaar(save, save.aan[slot]), aan = nu?.uid === x.uid;
  const blok = (y, kop) => { const it = itemVan(y); return el("div", {}, kopje(kop), isLeeg(it.id) ? hint("Je draagt hier nu niks.") :
    detail({ naam: it.naam, kleur: zeldzaamVan(y).kleur, sub: soortTekst(y), beeld: plaatje(y, { maat: "groot", snel: 0, yaw: 35 }), chips: [kanVerkopen(y) ? chip(`waard ${verkoopPrijs(y)}`) : null] },
      it.tekst ? detailtekst(it.tekst) : null, itemStats(y, save), historie(it))); };
  return venster(scherm, "DETAILS", el("div", { className: "naastelkaar" },
    aan ? null : el("div", { className: "heelbreed" }, kopje("WAT ER VERANDERT"), verschil(save, { ...save.aan, [slot]: x.uid })),
    blok(x, aan ? "DIT DRAAG JE" : "DIT DING"), aan ? null : blok(nu, "WAT JE NU DRAAGT")));
}
