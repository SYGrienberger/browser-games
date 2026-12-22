import { bordje } from "./bordje.js";

export default {
  podium({ stage, niks }) {
    bordje(stage, "TRAINING", [500, 110], niks, { toets: "t" });
    bordje(stage, "SMID", [580, 110], niks, { icoon: "hamer", toets: "h" });
  },
};
