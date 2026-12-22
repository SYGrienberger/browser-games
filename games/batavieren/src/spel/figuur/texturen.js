// Getekende stofjes voor kleding en pantser, en de voorkant van een schild.
import { tex, shade, C } from "./bouw.js";

export const plaid = (a) => tex("plaid" + a, 8, 8, (x) => { x.fillStyle = a; x.fillRect(0, 0, 8, 8); x.fillStyle = shade(a, 0.72); x.fillRect(0, 0, 8, 2); x.fillRect(0, 0, 2, 8); x.fillStyle = shade(a, 0.5); x.fillRect(0, 0, 2, 2); }, [4, 3]);
export const stripes = (a) => tex("strp" + a, 4, 8, (x) => { x.fillStyle = a; x.fillRect(0, 0, 4, 8); x.fillStyle = shade(a, 0.7); x.fillRect(0, 0, 1, 8); }, [8, 1]);
export const mail = () => tex("mail", 4, 4, (x) => { x.fillStyle = C.metal; x.fillRect(0, 0, 4, 4); x.fillStyle = C.metalD; x.fillRect(0, 1, 2, 1); x.fillRect(2, 3, 2, 1); x.fillStyle = shade(C.metal, 1.12); x.fillRect(0, 0, 1, 1); x.fillRect(2, 2, 1, 1); }, [9, 7]);
export const bands = () => tex("bands", 4, 6, (x) => { x.fillStyle = C.metal; x.fillRect(0, 0, 4, 6); x.fillStyle = C.metalD; x.fillRect(0, 4, 4, 2); x.fillStyle = shade(C.metal, 1.28); x.fillRect(0, 0, 4, 1); }, [1, 5]);
export const studs = () => tex("studs", 6, 6, (x) => { x.fillStyle = "#6a3a2a"; x.fillRect(0, 0, 6, 6); x.fillStyle = "#3e2016"; x.fillRect(0, 5, 6, 1); x.fillStyle = C.metal; x.fillRect(2, 2, 1, 1); }, [6, 4]);
export const quilt = () => tex("quilt", 6, 6, (x) => { x.fillStyle = "#d6c8a2"; x.fillRect(0, 0, 6, 6); x.fillStyle = "#a8986e"; x.fillRect(0, 0, 6, 1); x.fillRect(0, 0, 1, 6); x.fillStyle = "#e8dcbc"; x.fillRect(2, 2, 2, 2); }, [8, 6]);
export const scales = () => tex("scales", 6, 6, (x) => { x.fillStyle = C.goldD; x.fillRect(0, 0, 6, 6); x.fillStyle = C.gold; x.fillRect(0, 0, 3, 4); x.fillRect(3, 3, 3, 3); x.fillStyle = "#f4d878"; x.fillRect(1, 0, 1, 1); x.fillRect(4, 3, 1, 1); }, [10, 8]);
export const furT = () => tex("fur", 6, 6, (x) => { x.fillStyle = C.fur; x.fillRect(0, 0, 6, 6); x.fillStyle = C.furD; for (const [a, b] of [[0, 1], [3, 0], [1, 4], [4, 3], [2, 2], [5, 5]]) x.fillRect(a, b, 1, 2); }, [4, 3]);
export function shieldFace(p, A, B) {
  return tex(`sh${p}${A}${B}`, 32, 32, (x) => {
    for (let y = 0; y < 32; y++) for (let xx = 0; xx < 32; xx++) {
      const dx = xx + 0.5 - 16, dy = y + 0.5 - 16, d = Math.hypot(dx, dy);
      let col = A;
      if (p === "half") col = dx + dy > 0 ? A : B;
      else if (p === "kruis") col = Math.abs(dx) < 2.5 || Math.abs(dy) < 2.5 ? B : A;
      else if (p === "ring") col = d > 9 && d < 12 ? B : A;
      else if (p === "zon") col = Math.floor(((Math.atan2(dy, dx) + Math.PI) / (2 * Math.PI)) * 12) % 2 ? B : A;
      if (d > 14.6) col = C.woodD;
      x.fillStyle = col; x.fillRect(xx, y, 1, 1);
    }
  });
}
export const scutumFace = (A, B) => tex(`sc${A}${B}`, 24, 40, (x) => {
  x.fillStyle = A; x.fillRect(0, 0, 24, 40);
  x.fillStyle = B; x.fillRect(2, 2, 20, 1); x.fillRect(2, 37, 20, 1); x.fillRect(2, 2, 1, 36); x.fillRect(21, 2, 1, 36);
  for (let i = 0; i < 9; i++) { x.fillRect(4 + i, 5 + i, 1, 1); x.fillRect(19 - i, 5 + i, 1, 1); x.fillRect(4 + i, 34 - i, 1, 1); x.fillRect(19 - i, 34 - i, 1, 1); }
});
