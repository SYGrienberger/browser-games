import { doek } from "./doek.js";

export default { apart: true, podium: ({ stage }) => { const d = doek(stage, false); d.dicht(); setTimeout(d.open, 2000); } };
