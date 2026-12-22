// Doet alsof er een scherm is, zodat 3D-modellen (die stofjes tekenen op een canvas) zonder browser bouwen.
const leeg = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : leeg), apply: () => leeg, set: () => true });
globalThis.document = { createElement: () => ({ getContext: () => leeg, style: {} }) };
