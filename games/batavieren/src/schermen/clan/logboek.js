// Het logboek: wie wat gaf, wat er gebouwd is en wie er kwam of ging.
import { wanneer } from "../../kern/berichten.js";
import { lijstrij } from "../../ui/onderdelen.js";

export function logboek(P, D) {
  P.vul(...D.clan.log.map((r) => lijstrij({ tekst: r.tekst, sub: wanneer(r.t) })));
}
