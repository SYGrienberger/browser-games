import { kopballon } from "./kopballon.js";

export default { podium: ({ stage }) => {
  kopballon(stage, "Samen op Hilde!").op(560, 130);
  kopballon(stage, "ZWARE KLAP", { denk: true, klas: "dreig" }).op(560, 250);
} };
