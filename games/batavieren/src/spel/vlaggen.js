// Vlaggen: wat er eenmalig gebeurd is (een missie gedaan, iets gezien, een uniek item gevonden).
// save.vlaggen = { naam: tijdstip }. Eén plek voor alles wat "maar één keer" kan, zodat niet elk
// systeem zijn eigen lijstje in de save hoeft te maken. Namen met een voorvoegsel: "missie:draak".
export const heeftVlag = (save, naam) => !!save.vlaggen?.[naam];
export const zetVlag = (save, naam, t = Date.now()) => { (save.vlaggen ??= {})[naam] = t; };
