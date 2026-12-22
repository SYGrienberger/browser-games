import { omroep } from "./omroep.js";

export default {
  apart: true,                          // over het hele podium: ?demo&galerij=omroep
  podium: ({ stage }) => { const O = omroep(stage); O.roep("Het publiek juicht!"); O.regel("JOUW BEURT · 8", true); O.groot("VECHT!<small>Wolfgang · de Bataaf</small>"); },
};
