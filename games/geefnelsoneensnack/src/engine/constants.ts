// Calibration for the 900x930 photo (public/nelson.jpg), in photo pixels.
export const MOUTH = { x: 470, y: 635 };               // middle of his open mouth: where snacks land
export const LMAX = 50;                                // lift at which the mouth is shut
/**
 * His lower jaw (src/engine/mouth.ts). `lipY` is the upper lip above `x`, `slope` how it runs; `lip` is how far below
 * it the lower lip sits, `chin` the bottom of the chin, `fade` where the neck stops following. Columns within `core`
 * of `x` move fully, fading out to `w`. The jaw goes up at most `shut` (closed) and down at most `open`.
 */
export const JAW = { x: 470, w: 170, core: 60, lipY: 590, slope: 0.05, lip: 82, chin: 170, fade: 260, shut: 64, open: 40 };
