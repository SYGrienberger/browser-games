// Recorded voice lines (ElevenLabs, script in docs/elevenlabs-stemmen.md), per moment in the game. Each line has two
// takes in public/stem: `<id>.mp3` and `<id>_b.mp3`; a moment plays one of all its takes at random.
const LINES: Record<string, string[]> = {
  eet: ['nelson_eet_1', 'nelson_eet_2', 'nelson_eet_3', 'nelson_eet_4', 'nelson_eet_5', 'nelson_eet_6', 'nelson_eet_7', 'nelson_eet_8'],
  heet: ['nelson_heet_1', 'nelson_heet_2'],
  boer: ['nelson_boer_1', 'nelson_boer_2', 'nelson_boer_3'],
  nacht: ['nelson_nacht_1', 'nelson_nacht_2', 'nelson_nacht_3', 'nelson_nacht_4'],
  groen: ['nelson_groen_1', 'nelson_groen_2', 'nelson_groen_3'],
  groen_terug: ['nelson_groen_terug'],
  // Golden kroket effects, by Golden in game.ts; Nelson or De Frituurbaas
  'gold:vreet': ['nelson_vreetbui_1', 'nelson_vreetbui_2', 'baas_vreetbui'],
  'gold:klik': ['nelson_klikgekte', 'baas_klikgekte'],
  'gold:meevaller': ['nelson_meevaller'],
  'gold:ketting': ['nelson_ketting', 'baas_ketting'],
  'gold:storm': ['nelson_storm', 'baas_storm'],
  'gold:brand': ['nelson_brand'],
  'gold:maagpijn': ['nelson_maagpijn_1', 'nelson_maagpijn_2'],
  'gold:koorts': ['nelson_koorts'],
  'gold:spits': ['nelson_goud_1', 'nelson_goud_2', 'baas_goud'],
  'gold:regen': ['nelson_goud_1', 'nelson_goud_2', 'baas_goud'],
  meeuw: ['nelson_meeuw_1', 'nelson_meeuw_2'],
  meeuw_weg: ['nelson_meeuw_weg'],
  wasbeer: ['nelson_wasbeer_1'],
  wasbeer_weg: ['nelson_wasbeer_weg'],
  kat: ['nelson_kat'],
  kat_weg: ['nelson_kat_weg'],
  mol: ['nelson_mol'],
  ufo: ['nelson_ufo_1', 'nelson_ufo_2'],
  // Eetwedstrijd: the rival's lines by RIVALS index, then Nelson's
  'rival0:uitdaging': ['henk_uitdaging'], 'rival0:win': ['henk_win'], 'rival0:verlies': ['henk_verlies'],
  'rival1:uitdaging': ['koning_uitdaging'], 'rival1:win': ['koning_win'], 'rival1:verlies': ['koning_verlies'],
  'rival2:uitdaging': ['mo_uitdaging'], 'rival2:win': ['mo_win'], 'rival2:verlies': ['mo_verlies'],
  duel_start: ['nelson_duel_start'],
  duel_win: ['nelson_duel_win'],
  duel_verlies: ['nelson_duel_verlies'],
  kook: ['nelson_kook_1'],
  nieuw_recept: ['nelson_nieuw_recept'],
  mislukt: ['nelson_mislukt_1', 'nelson_mislukt_2'],
  bedorven: ['nelson_bedorven'],
  koelkast_vol: ['nelson_koelkast_vol'],
  kookniveau: ['baas_nieuw_niveau'],
  draak_ei: ['draak_ei'],
  draak_eet: ['draak_eet_1', 'draak_eet_2'],
  draak_groei: ['draak_groei'],
  draak_aura: ['draak_aura'],
  zegen: ['broeder_zegen_1', 'broeder_zegen_2'],
  zegen_mis: ['broeder_mislukt_1', 'broeder_mislukt_2'],
  mirakel: ['broeder_mirakel'],
  zonde: ['broeder_zonde'],
  relikwie: ['broeder_relikwie'],
  dieet: ['nelson_dieet_1'],
  dieet_klaar: ['nelson_dieet_2'],
  reinc: ['nelson_reinc'],
  herboren: ['nelson_herboren'],
  finale: ['nelson_finale', 'baas_finale'],
  seizoen: ['baas_finale_klaar'],
  feest: ['baas_feestweek'],
  welkom: ['nelson_welkom_terug'],
};
for (const s of ['frikandel', 'speciaal', 'kroket', 'bitterballen', 'kaassouffle', 'patat', 'kipcorn', 'loempia', 'bamischijf', 'mexicano']) LINES[`snack:${s}`] = [`nelson_${s}`];

/**
 * Nelson's lines for what came later (oma's, plekken, levensloop), by moment, not recorded yet: until their
 * takes are in public/stem (and in LINES above), sounds.line reads this text with the browser voice. The script with
 * ids is in docs/elevenlabs-stemmen.md.
 */
export const NELSON_NIEUW: Record<string, string> = {
  oma_komt: 'Oma! Ga lekker zitten!', oma_weg: 'Doei oma! Dank je wel!', bloemetje: 'Alstublieft, oma. Rustig maar.',
  vol: 'Oef. Ik zit vol. Bijna.', streek: 'Dit krijg je alleen hier!',
  'plek:': 'Lekker thuis.', 'plek:vijver': 'Lekker bij het water!', 'plek:stal': 'Het ruikt hier naar... gehakt?',
  'plek:polder': 'Wat een ruimte. Wat een meel!', 'plek:kermis': 'Kermis! Oliebollen!', 'plek:maan': 'Een kleine hap voor Nelson!',
  'plek:mars': 'Rood zand, rode friet!', 'plek:mayoweg': 'Alles is hier mayo!',
  'lijf:meeuw': 'Patat! Patat! Patat!', 'lijf:oma': 'Jongen, je bent zo mager.', 'lijf:draak': 'Grrr! Waar is de frituur?',
  'lijf:spook': 'Boe... heb je nog een kroket?',
};

export const STEM: Record<string, string[]> = Object.fromEntries(Object.entries(LINES).map(([k, ids]) => [k, ids.flatMap((id) => [id, `${id}_b`])]));
