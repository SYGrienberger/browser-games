// Hulpjes die de hele worker deelt (api.js, speler.js, raid.js).
const CODE_RE = /^([0-9a-f]{10})\.([0-9a-f]{32})$/;

export const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
export const randomHex = (n) => hex(crypto.getRandomValues(new Uint8Array(n)));
export const sha256 = async (s) => hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
export function gelijk(a, b) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
// Een exportcode: "<id 10 hex>.<token 32 hex>".
export function leesCode(tekst) {
  const m = CODE_RE.exec(String(tekst ?? "").trim().toLowerCase());
  return m ? { id: m[1], token: m[2] } : null;
}
// Het publieke id van een speler op de ranglijst en in raids (de code blijft geheim).
export const pidVan = async (id) => (await sha256(`batavier:${id}`)).slice(0, 12);

export class Fout extends Error { constructor(status, bericht) { super(bericht); this.status = status; } }

// Een methode van de Speler (Durable Object) aanroepen; een fout komt terug als Fout.
export async function roep(env, id, methode, ...args) {
  const r = await env.SPELERS.get(env.SPELERS.idFromName(`speler:${id}`)).call(methode, ...args);
  if (r.err) throw new Fout(r.err.status, r.err.bericht);
  return r.ok;
}

// De andere Durable Objects.
export const ranglijst = (env) => env.RANGLIJST.get(env.RANGLIJST.idFromName("ranglijst"));
export const raidVan = (env, lobby) => env.RAIDS.get(env.RAIDS.idFromName(`raid:${lobby}`));
// een lobbycode: 5 tekens zonder 0/O en 1/I, zodat je hem makkelijk kunt doorgeven
const LOBBY_TEKENS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const lobbyCode = () => [...crypto.getRandomValues(new Uint8Array(5))].map((b) => LOBBY_TEKENS[b % LOBBY_TEKENS.length]).join("");
