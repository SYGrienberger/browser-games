// Wat je clan je geeft in een gevecht. save.clan = { id, naam, goud, xp } of null: het voordeel van het clandorp
// (data/clandorp.js) in procenten. Dat zet alleen de server (grootboek), aan het begin van elk gevecht.
const procent = (v) => (Number.isFinite(v) ? Math.max(0, Math.min(100, v)) : 0);

// Een verwerk-functie met de handelspost erbij: over wat dit gevecht aan geld opleverde. Het extra staat in
// het resultaat als clan: { goud, naam }. De regels van
// elk soort gevecht roepen dit aan (data/modi/*.regels.js, of via metBeloning in spel/moves.js), behalve het tweegevecht:
// anders verdient een clan aan elkaar.
export function metClan(save, verwerk) {
  const voor = save.goud, r = verwerk(), extra = Math.floor((Math.max(0, save.goud - voor) * procent(save.clan?.goud)) / 100);
  if (extra) save.goud += extra;
  return extra && r && typeof r === "object" ? { ...r, clan: { goud: extra, naam: save.clan.naam } } : r;
}
export const clanXp = (save) => 1 + procent(save.clan?.xp) / 100;      // het oefenveld
