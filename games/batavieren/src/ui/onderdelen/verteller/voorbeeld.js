import { verteller } from "./verteller.js";

export default {
  apart: true,                          // onderin het hele podium: ?demo&galerij=verteller
  podium: ({ stage, scherm }) => verteller(stage, scherm).zeg("Je wordt wakker in het bos. Het ruikt naar natte bladeren, en naar iets dat brandt."),
};
