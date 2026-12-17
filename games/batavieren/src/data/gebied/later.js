// Gebieden die al op de kaart staan maar nog niet speelbaar zijn. Maak er een eigen bestand
// van (zoals woud.js) zodra je er een uitwerkt, en haal hem hier weg.
const later = (id) => ({ id, later: true, open: () => false, klaar: () => false, slot: "Nog niet ontdekt. Dit gebied komt later." });

export const LATER = ["venen", "castellum", "hoogland", "dorp", "kust"].map(later);
