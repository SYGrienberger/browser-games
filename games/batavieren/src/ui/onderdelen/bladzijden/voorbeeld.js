import { bladzijden, bladVan } from "./bladzijden.js";

const lijst = Array.from({ length: 95 }, (_, i) => i);
export default { toon: ({ niks }) => [bladzijden(lijst, 12, 0, niks).balk, bladzijden(lijst, 12, bladVan(90, 12), niks).balk] };
