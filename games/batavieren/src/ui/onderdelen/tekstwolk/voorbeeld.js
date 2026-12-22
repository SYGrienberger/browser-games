import { tekstwolk, wolken } from "./tekstwolk.js";

export default {
  toon: ({ LANG }) => [wolken(
    tekstwolk({ tekst: "Kom je mee?", van: "Wolfgang", tijd: "12:04" }), tekstwolk({ tekst: "Ja!", tijd: "12:05", mijn: true }),
    tekstwolk({ tekst: `${LANG} ${LANG} ${LANG}` }), tekstwolk({ tekst: "w".repeat(90), mijn: true }))],
};
