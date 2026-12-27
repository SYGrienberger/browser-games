// Wat er door de lucht valt of waait (kern/ruimte/weer.js tekent het):
//   [aantal, valsnelheid (m/s), zwaai (m), maat, kleuren, wind (m/s)]
export const WEER = {
  regen: [300, 8, 0, 3, ["#a8c8e8", "#7fa8d0", "#d8ecff"], 1.2], as: [110, 0.55, 0.5, 5, ["#c9c4cc", "#8a8492", "#5a5462"], 0.2], sneeuw: [110, 0.7, 0.35, 5, ["#ffffff", "#d8ecff"], 0.1],
  bloemen: [90, 1.5, 0.35, 7, ["#f07a9a", "#fff3d6", "#ffd84a", "#c8323c"], 0], papier: [26, 0.8, 1, 11, ["#f3ead0", "#e0d4b0"], 2.4], blad: [44, 1.1, 0.7, 5, ["#86a23a", "#5f8a30", "#c8982a"], 0.6],
  herfst: [44, 0.8, 0.8, 5, ["#c8782a", "#a8442a", "#e0a83a"], 0.7], blaadjes: [40, 0.6, 0.6, 4, ["#d8324a", "#f07a8a"], 0.3], stuifzand: [70, 0.25, 0.3, 3, ["#f3dca0", "#fff0c8"], 3.2],
  vonken: [50, -1.2, 0.4, 3, ["#ffd84a", "#ff8a2a", "#fff3b0"], 0.1], juich: [110, 1.4, 0.4, 6, ["#e8b830", "#e4dcc6", "#b8323a", "#5fbf5a"], 0], spetters: [40, -3, 0.2, 4, ["#bfe8ff", "#7fd0e8"], 0],
};
