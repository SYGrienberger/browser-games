// Alle ingesproken regels uit het verhaal van een gebied dat als lijsten is geschreven (data/gebied/scene.js), met de
// stem die erbij hoort. Voor de lijst van wat nog ingesproken moet worden (scripts/stemmen.js, scripts/check/verhaal.js).
import { MENSEN } from "../mensen.js";
import { MAKKERS } from "../makkers.js";
import { alleTegen } from "../gebied/sjabloon.regels.js";

export const VERTELLER = "Eric";
export const ZEGT = /^([a-z][a-zA-Z]*)(?:\/([a-z]+))?: (.*)$/s;        // "wiske/borst: Kom maar mee."
const stemVan = (id, T) => (id === "b" ? T?.stem : (MAKKERS[id] ?? MENSEN[id])?.stem);

export function uitScene(stappen, T = null) {
  return (stappen ?? []).flatMap((s) => {
    if (typeof s === "string") { const z = ZEGT.exec(s); return [z ? { stem: stemVan(z[1], T), tekst: `"${z[3]}"`, wie: z[1] } : { stem: VERTELLER, tekst: s }]; }
    return [s.dan, s.anders, s.samen, ...Object.values(s.bij ?? {})].flatMap((l) => uitScene(l, T));
  });
}
const uitLijst = (l, stem) => (l ?? []).map((tekst) => ({ stem: tekst.startsWith('"') ? stem : VERTELLER, tekst }));
// V: { lijst, aankomst, na, eind } uit data/verhaal/<gebied>.js
export function verhaalRegels(V) {
  return [
    ...uitScene(V.aankomst),
    ...alleTegen(V.lijst).flatMap((T) => [...uitLijst(T.intro, T.stem), ...uitLijst(T.anderIntro, T.stem), ...uitLijst(T.na, T.stem)]),
    ...Object.entries(V.na ?? {}).flatMap(([n, s]) => alleTegen([V.lijst[n]]).slice(0, 1).flatMap((T) => uitScene(s, T))),
    ...uitScene(V.eind, alleTegen(V.lijst.slice(-1))[0]),
  ];
}
