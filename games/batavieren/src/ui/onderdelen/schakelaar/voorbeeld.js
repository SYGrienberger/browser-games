import { schakelaar } from "./schakelaar.js";

const maak = (stand) => schakelaar(() => stand, (v) => { stand = v; }, "Geluid");
export default { toon: ({ rij }) => [rij(maak(true), maak(false))] };
