// Vier getekende achtergronden voor de raidbazen (320 × 180 pixels): het veen, het wad, Veleda's toren en de tempel van Magusanus.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const B = 320, H = 180, GR = 124;                                   // getekend op halve maat, dus grovere pixels
export function decor(soort) {
  const c = document.createElement("canvas"); c.width = B; c.height = H; const x = c.getContext("2d", { willReadFrequently: true });
  let zaad = 7; const r = () => ((zaad = (zaad * 16807) % 2147483647) / 2147483647), tussen = (a, b) => a + r() * (b - a);
  const vlek = (k, a, b, w = 1, h = 1) => { x.fillStyle = k; x.fillRect(Math.round(a), Math.round(b), Math.round(w), Math.round(h)); };
  const verloop = (kl, y0, y1) => { const k = kl.map(rgb), im = x.getImageData(0, y0, B, y1 - y0); for (let y = 0; y < y1 - y0; y++) for (let i = 0; i < B; i++) { const t = (y / (y1 - y0)) * (k.length - 1), n = Math.min(k.length - 1, Math.floor(t + BAYER[(y % 4) * 4 + (i % 4)])); im.data.set([...k[n], 255], (y * B + i) * 4); } x.putImageData(im, 0, y0); };
  const kam = (k, y, ruw, stap, spits = 0) => { const p = Array.from({ length: Math.ceil(B / stap) + 2 }, () => r()); x.fillStyle = k; for (let i = 0; i < B; i++) { const f = i / stap, n = Math.floor(f), t = f - n, s = spits ? t : t * t * (3 - 2 * t); const h = p[n] + (p[n + 1] - p[n]) * s; x.fillRect(i, Math.round(y - h * ruw), 1, H); } };
  const den = (k, a, y, h) => { for (let i = 0; i < h; i++) { const w = Math.max(1, ((i % 7) * 0.45 + i * 0.26)); vlek(k, a - w / 2, y - h + i, w, 1); } };
  const wolk = (k, a, y, w, h) => { for (let i = 0; i < w / 4; i++) { const u = r(), b = tussen(5, 13); vlek(k, a + u * w - b / 2, y + (r() - 0.5) * h * Math.sin(u * 3.14), b, 2); } };
  const bodem = (kl, spik) => { verloop(kl, GR, H); for (let i = 0; i < 520; i++) { const y = GR + r() * r() * (H - GR), w = 1 + ((y - GR) / 14) * r() * 2; vlek(spik[Math.floor(r() * spik.length)], r() * B, y, w, 1); } };
  const boom = (k, a, y, h, dik) => { const tak = (px, py, hoek, l, d) => { if (l < 4) return; for (let i = 0; i < l; i++) { px += Math.cos(hoek); py += Math.sin(hoek); hoek += (r() - 0.5) * 0.14; vlek(k, px - d / 2, py, Math.max(1, d * (1 - i / l * 0.35)), Math.max(1, d * 0.7)); } for (let i = 0; i < 2 + (d > 4); i++) tak(px, py, hoek + (r() - 0.5) * 2, l * tussen(0.5, 0.72), d * 0.6); }; for (let i = -dik; i < dik; i++) vlek(k, a + i, y - Math.max(0, dik - Math.abs(i)) * 0.9, 1, 8); tak(a, y, -1.57 + (r() - 0.5) * 0.2, h, dik); };

  if (soort === "moerwortel") {
    verloop(["#3b4a4c", "#4f625c", "#6f8069", "#98a077", "#c2b98a"], 0, GR); vlek("#efe3ac", 226, 58, 16, 16); vlek("#efe3ac", 224, 60, 20, 12); vlek("#efe3ac", 228, 56, 12, 20);
    kam("#7d8a70", 98, 12, 40); for (let i = 0; i < 26; i++) den("#66765f", r() * B, 104, tussen(12, 28)); wolk("#a5ab88", 0, 104, B, 9);
    for (const [a, h, d] of [[48, 34, 5], [150, 26, 4], [286, 38, 6]]) boom("#45523f", a, 122, h, d); wolk("#8b9779", 0, 114, B, 10); wolk("#8b9779", 0, 119, B, 6);
    bodem(["#4c5a35", "#48502f", "#3f4129", "#352f22", "#2b251d"], ["#5f6f3c", "#2c2a1e", "#76803f", "#3a3a26"]);
    for (const [a, y, w] of [[60, 134, 74], [232, 131, 60], [160, 171, 96], [20, 168, 50], [300, 166, 50]]) { for (let i = 0; i < 7; i++) { const s = Math.sin(((i + 0.5) / 7) * 3.14) * w; vlek(i < 2 ? "#1c2320" : "#26332d", a - s / 2, y - 3 + i, s); } for (let i = 0; i < 6; i++) vlek("#8f9b76", a + (r() - 0.5) * w * 0.7, y + tussen(-1, 3), tussen(4, 12)); }
    for (let i = 0; i < 90; i++) { const a = r() * B, y = r() < 0.6 ? GR + tussen(0, 8) : tussen(168, 182), h = tussen(5, 15) * (y > 160 ? 1.5 : 1); if (y < 160 || a < 70 || a > 250) for (let j = 0; j < h; j++) vlek(i % 3 ? "#58662f" : "#8a8a48", a + (j * j) / 90, y - j); }
    boom("#1f211a", 4, 178, 62, 10);
  } else if (soort === "wadworm") {
    verloop(["#5d7f9c", "#7d9db0", "#a7bdbd", "#d6d2b8", "#f0d9a6"], 0, 84); for (const [k, a, y, w, h] of [["#dfe3dc", 20, 22, 110, 12], ["#f4efe0", 34, 17, 74, 8], ["#dfe3dc", 200, 34, 100, 9], ["#f4efe0", 214, 30, 60, 6], ["#c4ccc4", 90, 52, 130, 6]]) wolk(k, a, y, w, h);
    kam("#8b9c8e", 85, 5, 60); verloop(["#5f8f9c", "#4d7f90", "#5b8b94", "#7ba29c"], 84, GR); for (let i = 0; i < 170; i++) { const y = tussen(85, GR); vlek(i % 3 ? "#9cc0b8" : "#3f6f84", r() * B, y, tussen(3, 4 + (y - 84) * 0.5)); }
    for (let i = 0; i < 46; i++) vlek("#4a3a30", 236 + i, 102 - Math.abs(i - 23) * 0.12 + (i > 38 ? -(i - 38) : 0), 1, 9 - (i < 6 ? 6 - i : 0)); for (let i = 0; i < 5; i++) for (let j = 0; j < 14; j++) vlek("#4a3a30", 243 + i * 8 + j * 0.25, 101 - j); for (let j = 0; j < 34; j++) vlek("#4a3a30", 258 + j * 0.45, 100 - j, 2);
    bodem(["#a99a78", "#9a8a6b", "#8c7a5f", "#786751", "#655544"], ["#c2b48e", "#6d5d4a", "#b5a47e", "#87765c"]);
    for (let i = 0; i < 26; i++) { const y = GR + 3 + i * 2.1, w = tussen(20, 80), a = r() * B; for (let j = 0; j < w; j++) vlek(i % 2 ? "#b9b79c" : "#7f9a96", a + j, y + Math.sin(j / 7 + i) * 1.2, 1); }
    for (const [a, y, w] of [[70, 137, 90], [250, 135, 80], [150, 170, 120]]) for (let i = 0; i < 6; i++) { const s = Math.sin(((i + 0.5) / 6) * 3.14) * w; vlek(i % 2 ? "#8fb0ac" : "#739a9c", a - s / 2, y + i, s); }
    for (let k = 0; k < 9; k++) { const a = 6 + k * 13; vlek("#4d4034", a, 120 - (k % 3) * 2, 3, 14); vlek("#76664f", a, 120 - (k % 3) * 2, 1, 14); }
    for (const [a, y] of [[40, 40], [58, 34], [180, 26], [194, 32]]) { vlek("#3c5264", a, y, 3); vlek("#3c5264", a + 3, y + 1); vlek("#3c5264", a + 4, y, 3); }
  } else if (soort === "nidhogg") {
    verloop(["#0f1430", "#1b1f45", "#33285a", "#5a3566", "#8f4660", "#c9624c"], 0, 108); for (let i = 0; i < 70; i++) vlek(i % 4 ? "#8f93c4" : "#fff", r() * B, r() * 70);
    for (let i = -11; i <= 11; i++) { const s = Math.sqrt(121 - i * i); vlek("#f3e2c0", 92 - s, 34 + i, s * 2); } vlek("#d6bfa4", 88, 30, 5, 3); vlek("#d6bfa4", 95, 37, 4, 4); wolk("#43305e", 40, 40, 120, 8); wolk("#6f3d62", 180, 66, 140, 9);
    kam("#3b2a52", 98, 34, 34, 1); kam("#2a2242", 106, 22, 24, 1); for (let i = 0; i < 60; i++) den("#1d1c33", r() * B, 122, tussen(14, 34));
    const T = 262; for (let y = 24; y < 122; y++) { const w = 26 + (y - 24) * 0.07; for (let i = 0; i < w; i++) vlek(i < w * 0.3 ? "#5b4a62" : i < w * 0.7 ? "#433750" : "#2c2640", T - w / 2 + i, y); if (y % 5 === 0) for (let i = 0; i < 4; i++) vlek("#2c2640", T - w / 2 + r() * w, y, tussen(3, 7)); }
    vlek("#433750", T - 18, 20, 36, 7); for (let i = 0; i < 5; i++) vlek("#5b4a62", T - 18 + i * 8, 14, 4, 6); for (const [a, y] of [[-3, 44], [3, 72], [-6, 98]]) { vlek("#ffb84a", T + a, y, 4, 8); vlek("#fff0a8", T + a + 1, y + 3, 2, 4); }
    bodem(["#3d3440", "#383038", "#302a30", "#282329", "#1f1c22"], ["#524650", "#1c191f", "#6b4a44", "#443a44"]);
    for (let i = 0; i < 16; i++) { const a = r() * B, y = r() < 0.7 ? tussen(124, 134) : 176, w = tussen(8, 20); for (let j = 0; j < w * 0.5; j++) vlek(j < 2 ? "#75637a" : "#4a3f50", a - (w * 0.5 - (w * 0.5 - j) * 0.6) , y - w * 0.5 + j, w - (w * 0.5 - j) * 1.1); }
    for (const [a, y] of [[34, 131], [205, 129], [120, 174]]) { vlek("#e4d8c0", a, y, 13, 2); for (let j = 0; j < 4; j++) vlek("#e4d8c0", a + 2 + j * 3, y - 3, 1, 4); vlek("#e4d8c0", a + 13, y - 3, 6, 5); vlek("#1f1c22", a + 16, y - 2, 1, 2); }
  } else {
    verloop(["#2b3450", "#3e4a68", "#5d6a80", "#8a8f8e", "#c9b48c"], 0, 112); for (const [k, a, y, w, h] of [["#232a44", 0, 12, 330, 18], ["#333d5a", 0, 28, 330, 16], ["#4c5870", 30, 44, 260, 12]]) { wolk(k, a, y, w, h); wolk(k, a, y, w, h); wolk(k, a, y, w, h); }
    kam("#66707a", 108, 10, 50); for (let i = 0; i < 40; i++) den("#46545a", r() * B, 118, tussen(8, 18));
    // de tempel bij Empel
    const zuil = (a) => { vlek("#e8ddc4", a - 6, 50, 13, 3); vlek("#c9bb9c", a - 5, 53, 11, 2); for (let i = 0; i < 9; i++) vlek(["#f2e9d2", "#e8ddc4", "#d6c8a8", "#e8ddc4", "#d6c8a8", "#c9bb9c", "#b5a688", "#a4957a", "#8f8268"][i], a - 4 + i, 55, 1, 60); vlek("#c9bb9c", a - 6, 113, 13, 4); };
    vlek("#5b5048", 82, 50, 156, 66); vlek("#3c352f", 142, 62, 36, 54); vlek("#6d4a2c", 145, 66, 30, 50); vlek("#d8a23c", 159, 66, 1, 50); for (let i = 0; i < 8; i++) { vlek("#d8a23c", 149 + (i % 2) * 20, 70 + i * 6, 2, 2); }
    for (const a of [88, 113, 207, 232]) zuil(a); vlek("#d6c8a8", 74, 44, 172, 6); vlek("#a83c32", 74, 40, 172, 4); for (let i = 0; i < 21; i++) vlek("#d8a23c", 76 + i * 8, 41, 3, 2);
    for (let y = 0; y < 30; y++) { const w = y * 5.9; vlek(y < 28 ? "#e8ddc4" : "#c9bb9c", 160 - w / 2, 10 + y, w); if (y > 6) vlek("#b5a688", 160 - (w - 26) / 2, 10 + y, w - 26); } vlek("#d8a23c", 157, 21, 6, 16); vlek("#d8a23c", 152, 23, 16, 5); vlek("#d8a23c", 155, 5, 10, 6);
    for (let i = 0; i < 3; i++) vlek(["#d6c8a8", "#c0b193", "#a8997e"][i], 76 - i * 7, 116 + i * 3, 168 + i * 14, 3);
    bodem(["#9a8c70", "#8c7e66", "#7c6f5b", "#6b6050", "#585044"], ["#b0a184", "#6d614f", "#8f8168"]);
    for (let y = GR + 2, h = 4; y < H; y += h, h *= 1.45) { vlek("#5e5445", 0, y, B); for (let i = -9; i < 10; i++) { const a = 160 + (i + (Math.round(h) % 2) * 0.5) * (18 + (y - GR) * 0.75); for (let j = 0; j < h; j++) vlek("#5e5445", a + (i * j) * 0.04, y + j); } }
    for (const a of [26, 294]) { vlek("#5a4a3a", a - 5, 126, 11, 12); vlek("#c98a2e", a - 8, 120, 17, 6); for (let i = 0; i < 26; i++) { const h = r() * 16; vlek(h > 10 ? "#ff8a2a" : h > 3 ? "#ffb03a" : "#ffe08a", a - (8 - h * 0.45) + r() * (16 - h * 0.9), 119 - h, 2, 2); } }
  }
  return c;
}
