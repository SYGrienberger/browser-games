import { balk, voortgangsbalk } from "./balk.js";

export default { toon: ({ LANG }) => [balk("Door pantser", 0.6, "60%"), balk(LANG, 1.4, "100%", "Uitleg bij hover"), voortgangsbalk(0), voortgangsbalk(0.4), voortgangsbalk(2)] };
