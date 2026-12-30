import type { ReactNode } from 'react';
import {
  GANG_LEN, GANG_MIN, GANG_MS, GANG_STEP, VERVEEL_MS, WAKKER_MS, WAKKER_X, ZIN_STEP, ZIN_TOP, zinX, BORD_MAX, BORD_MS, ZIN_MS, ZIN_X, SAUS_SOORTEN, SWITCH_GOUD, SWITCH_GOK, SWITCH_SEC, TUIN_W, MUT_ODDS,
  ACHIEVEMENTS, GELOOF_MAX, GELOOF_MS, HEILIG_PER_10, RELICS, RELIC_ODDS, RELIC_REINC, RELIC_SLOTS, VET_TREE, ZEGENS, AWAY_MS, BEURS_RENTE, BEURS_SEC, BEURS_SPREAD, CRASH_X, GOODS, HYPE_MS, HYPE_SLOT, HYPE_WARN, HYPE_X, KOERS_MS, BELLY_PER_ACH, BURNT, BURNT_ODDS, BUILDINGS, CHALLENGES, DETOX_AT, DUEL_AT,
  DUEL_MS, DUEL_PRIZE, DUEL_WAIT_MS, FEEST_BONUS, FEEST_GOALS, FORTUNE_BONUS, FORTUNE_MAX, GOK_AT, GOK_DAY_SEC, CHAIN_BASE, CHAIN_CAP_SEC, STORM_MAX, STORM_MS, STORM_SEC, GODEN_AT, GODS, GOD_SWAPS, GOK_MAX_SEC, GOK_SLOTS, GOK_SPINS, GOLD_MS, GOLD_ODDS, GOLD_GULL, GROEN_MS, GROEN_NEED,
  GROWTH, SPACE_GROWTH, GULL_AT, GULL_BACK, GULL_BACK_MAX, GULL_EAT, GULL_MAX, KAMPIOEN_BONUS, LIFE_PERKS, REINC_AT, REINC_FULL, REINC_MAX, REINC_STEP, REINC_LATE, REINC_OORKONDES, KLIK_MS, KLIK_X, KOORTS_MS, KOORTS_X, LEVEL_BONUS, LUCK_AT,
  LUCK_MS, LUCK_SEC, MAAGPIJN_MS, MENU_BONUS, OFFLINE_CAP_MS, OFFLINE_RATE, PERKS, PET_MAX, PLOTS, PLOTS_BASE, PLOT_EVERY, ZAAD_BACK, ZAAD_KORTING, ZAAD_MIN, REGEN_MS, REGEN_SEC,
  FAIL_X, MEDAL_TOP, DEMAND_HALF_MS, DEMAND_X, SAUCES, SAUS_AT, SEIZOEN_BASE, SEIZOEN_MIN, SAUS_MS, SEEDS, SEED_OPEN, SMAAKJES, SMAAK_BONUS, SPITS_MS, STOMACH_BONUS, STOMACH_DECAY, STOMACH_FULL, STOMACH_SCALE, SYN_AT, SYN_PCT, TAP_EXTRA, TEAM_PCT,
  RARITIES, LEGEND, INRUIL_PCT, ERF_KOST, HOOGMOED_MIS, MEESTER_MAX, TOCHT, TOCHT_BONUS, TOCHT_MIN, TAP_FULL, TAP_MAX, TAP_PCT, TIER_AT, TREK_MS, TREK_X, TUIN_AT, UITDAGING_DOEL, WAS_AT, WAS_HITS, WAS_MS, WAS_SEC, WAS_STEAL, WAS_STEAL_SEC, KAT_AT, KAT_BONUS, KAT_MS, MOL_DELAY, MOL_MS, MOL_N, MOL_SEC, UFO_HITS, UFO_MS, UFO_SEC, UFO_TAKE, VET_MAX, VET_MS, VREET_MS, VREET_X, duelNeed, type Save,
HONGER_AWAY_MS, HONGER_TAPS, HONGER_X, OFFLINE_HALF_MS, BEYOND_FROM, BEYOND_LEVENS, BEYOND_REINC, LIJF_REINC, LIJVEN, PLEKKEN, PLEK_BURNT, PLEK_TAPS, PLEK_X, BLOEM_SEC, BREI_BURNT, BREI_GIFTS, BREI_MS, BREI_SEC, BREI_TRUI_SEC, CHOCO_VET, KALM_MS, ONRUST_BURNT, ONRUST_OMA, ONRUST_UPS, ONRUST_X, RECIPES, ROTEREND, VOL_MS, UPGRADES,
ONW_BONUS, ONW_GOLD, KNAL_MS, KNAL_GOLD, OUDJAAR, OUDJAAR_COST, AURA_VET, AURAS, AWAY_SPOIL, CAP, DRAAK_FOOD, KAST_MAX, KAST_ZELDZAAM, WINKEL_MAX, KEUKEN_AT, KEUKEN_TAPS, MAX_EXTRAS, MISLUKT_VET, MISLUKT_SEC, MISLUKT_KP, MAX_COOK, KOOK_LEVELS, WINKEL_N, WINKEL_MS, ALTIJD, ROT_X, KOEL_X, STRENGTH, TIERS,
} from '../../shared/index.ts';
import { upgradeText, LIJF_TEXT, PLEK_TEXT, INGR_TEXT, RARITY_TEXT, GERECHT_TEXT, TIER_TEXT, ALTARS, GOD_TEXT, AURA_TEXT, BUILDING_NAMES, CHALLENGE_TEXT, GOLDEN_TEXT, LIFE_PERK_TEXT, PERK_TEXT, ROMAN, SEED_TEXT, SAUS_TEXT, SWITCH_TEXT, RELIC_TEXT, TREE_BRANCHES, TREE_TEXT, ZEGEN_MIS_TEXT, ZEGEN_TEXT } from '../data/names';
import { duration, fmt } from '../format';
import { TOCHT_TEXT, goalText, klein } from '../data/tocht';
import { Icon, type IconName } from '../ui/Icon';
import { Front } from '../ui/parts';

const ONRUST_TEXT_NAMES = ONRUST_UPS.map((id) => upgradeText(UPGRADES.find((u) => u.id === id)!).name);
const pct = (x: number) => `${fmt(x * 100, x < 0.1 ? 1 : 0)}%`;
const sec = (ms: number) => `${Math.round(ms / 1000)} seconden`;
const need = (wins: number) => duelNeed({ duelWins: wins } as Save);
/** What each golden effect does, in a few words. */
const EFFECT: Record<string, string> = {
  vreet: `${sec(VREET_MS)} lang alles ×${VREET_X}`,
  meevaller: '15% van je snacks erbij, max 15 minuten productie',
  spits: `${sec(SPITS_MS)} lang alles ×(1 + aantal/10) van één van je gebouwen`,
  klik: `${sec(KLIK_MS)} lang tikken ×${KLIK_X}`,
  regen: `${sec(REGEN_MS)} lang levert elke tik ${REGEN_SEC} seconden productie op`,
  maagpijn: `${sec(MAAGPIJN_MS)} lang productie de helft`,
  brand: 'je verliest 5% van je snacks (max 10 minuten productie)',
  koorts: `${sec(KOORTS_MS)} lang alles ×${KOORTS_X}`,
  ketting: `er volgt snel een nieuwe gouden kroket die 10× zoveel oplevert (${CHAIN_BASE} seconden productie, dan ${CHAIN_BASE * 10}, dan ${CHAIN_BASE * 100}...), tot de ketting breekt of je er een mist; max ${duration(CHAIN_CAP_SEC * 1000)} productie per schakel`,
  storm: `${sec(STORM_MS)} lang regent het kroketten: elke getikte kroket levert ${STORM_SEC} seconden productie op, max ${STORM_MAX}`,
};

function Part({ icon, title, children }: { icon: IconName; title: string; children: ReactNode }) {
  return (
    <details className="card explain">
      <summary><Icon name={icon} size={22} /><b>{title}</b><Icon name="next" size={18} stroke={2.2} /></summary>
      <div className="explain__body">{children}</div>
    </details>
  );
}

/** Every mechanic in one place, with the real numbers from the rules. */
export function Uitleg({ onProductie }: { onProductie: () => void }) {
  return (
    <div className="screen">
      <Front title="UITLEG" />
      <div className="screen__body screen__body--narrow tiles">
        <p className="section-title section-title--dark">Alles over het spel, met de echte getallen. Tik op een onderwerp om het open te klappen.</p>
        <button className="dark-card" onClick={onProductie}>
          <span className="token"><Icon name="chart" size={22} stroke={2.2} /></span>
          <span className="grow"><b>Je eigen productie</b><small>Wat elk gebouw en elke bonus jou nu oplevert</small></span>
          <span className="tick"><Icon name="next" size={20} stroke={2.2} /></span>
        </button>

        <Part icon="tap" title="Tikken">
          <p>Elke tik op Nelson is een snack. De tik-upgrades verdubbelen dat twee keer, en daarna geeft elke tik {pct(TAP_PCT)} van je productie per upgrade.</p>
          <p>Tot {TAP_FULL} tikken per seconde tellen vol. Daarboven telt een tik nog maar voor {pct(TAP_EXTRA)}, en meer dan {TAP_MAX} per seconde telt niet. Rustig doortikken loont dus, rammen nauwelijks.</p>
        </Part>

        <Part icon="tap" title="Nelson heeft zin in...">
          <p>Staan er twee of meer snacks in je bakje, dan heeft Nelson steeds ergens anders zin in: in je bakje staat <b>zin!</b> bij die snack, en hij zegt het ook. Elke {sec(ZIN_MS)} wil hij wat anders, nooit twee keer hetzelfde achter elkaar.</p>
          <p>Kies die snack in je bakje en tik: elke tik telt {fmt(ZIN_X, 1)}×. Geef je hem meerdere keren achter elkaar wat hij wil, dan komt er telkens {fmt(ZIN_STEP, 1)} bij, tot {fmt(zinX(ZIN_TOP), 1)}× na {ZIN_TOP} keer. Sla je er een over, dan begin je weer bij {fmt(ZIN_X, 1)}×. In je bakje zie je wat je nu krijgt. Tijdens een Klikgekte telt dat niet mee.</p>
        </Part>

        <Part icon="tap" title="Nelson verveelt zich">
          <p>Tik je {duration(VERVEEL_MS)} niet terwijl je speelt, dan gaat Nelson zich vervelen: dat zie je bovenin. De eerste tik maakt hem wakker, en dan tellen je tikken {WAKKER_X}× zo zwaar, {sec(WAKKER_MS)} lang. Ben je echt weg geweest, dan telt dat niet: dan krijg je je welkom-terug.</p>
        </Part>

        <Part icon="snackbar" title="Gebouwen en upgrades">
          <p>Gebouwen maken vanzelf snacks. Elk volgend exemplaar is {pct(GROWTH - 1)} duurder, vanaf de {BUILDING_NAMES.satelliet.name.toLowerCase()} {pct(SPACE_GROWTH - 1)}. Van goedkoop naar duur: {BUILDINGS.map((b) => BUILDING_NAMES[b.id].many.toLowerCase()).join(', ')}. De laatste {BUILDINGS.length - BEYOND_FROM} (na de {BUILDING_NAMES.oerknal.name.toLowerCase()}) gaan pas open na je {BEYOND_REINC}e reïncarnatie, en dan elk bij genoeg levens: {BUILDINGS.slice(BEYOND_FROM).map((b, i) => `${BUILDING_NAMES[b.id].name.toLowerCase()} ${BEYOND_LEVENS[i]}`).join(', ')}. Ze hebben geen eigen oorkondes.</p>
          <ul>
            <li><b>{TIER_AT.map((n) => ROMAN[n]).join(', ')}</b>: bij {TIER_AT.join(', ')} in bezit kun je een upgrade kopen die dat gebouw sneller laat maken. De eerste run van een seizoen is dat voor iedereen ×2. Vanaf je eerste dieet wordt het bij elk dieet en elke reïncarnatie opnieuw geloot, en je ziet het pas als de upgrade in de winkel ligt:
              <ul>{RARITIES.map(([id, x, c, p]) => <li key={id}><b>{RARITY_TEXT[id]}</b> ({pct(p)}): ×{x}{c > 1 ? `, ${c}× zo duur` : ''}.</li>)}</ul>
              Zo is elke run anders: soms zijn je oma's opeens goud waard. Met veel geluk heeft één gebouw er twee legendarische.</li>
            <li><b>Op het menu</b>: elke snack op het menu +{pct(MENU_BONUS)} productie.</li>
            <li><b>Samenwerking</b>: met {SYN_AT} van twee gebouwen maakt het duurdere +{pct(SYN_PCT)} per stuk van het goedkopere. Bij Automatiek telt die bonus mee bij het goedkopere gebouw: dat is wat je erbij krijgt als je er nog een koopt.</li>
            <li><b>Teamwerk</b>: elk gebouw dat je hebt, welk dan ook, geeft +{fmt(TEAM_PCT * 100, 2)}% op je productie. Zo blijven ook je handen en oma's het hele spel iets opleveren.</li>
            <li><b>Sausjes</b>: {SMAAKJES.length} kleine upgrades, elk +{pct(SMAAK_BONUS)} productie.</li>
            <li><b>Gouden saus</b>: vanaf {fmt(SAUS_AT)} snacks ooit krijg je er elke {SAUS_MS / 3600_000} uur een. Niveau n van een gebouw kost n saus en geeft dat gebouw +{pct(LEVEL_BONUS)} per niveau. Saus en niveaus blijf je houden, ook na een dieet of reïncarnatie. Niet elke saus is gewoon: {SAUS_SOORTEN.filter(([id]) => id !== 'gewoon').map(([id, odds, lo, hi]) => `${pct(odds)} kans op een ${SAUS_TEXT[id][0].replace('!', '').toLowerCase()} (${lo === hi ? lo : `${lo} tot ${hi}`} saus)`).join(' en ')}.</li>
            <li><b>Schakelaars</b> (bij Upgrades, vanaf gouden saus): {SWITCH_TEXT.goud[0]} geeft productie +{pct(SWITCH_GOUD)} maar er komen geen gouden kroketten meer. {SWITCH_TEXT.gok[0]} laat ze 2× zo vaak komen, maar je maakt nog {pct(SWITCH_GOK)}. Er staat er één tegelijk aan. Aanzetten kost {duration(SWITCH_SEC * 1000)} productie, uitzetten is gratis.</li>
          </ul>
          <p>Bij Automatiek zie je per gebouw wat het maakt en welke upgrades erop zitten; tik op de kamer (of ga erop staan) voor alles.</p>
        </Part>

        <Part icon="snack" title="Gouden kroket">
          <p>Elke 5 tot 15 minuten vliegt er een gouden kroket langs. Hij blijft {sec(GOLD_MS)} staan (langer met upgrades). Tik hem voor een verrassing:</p>
          <ul>{GOLD_ODDS.map(([g, p]) => <li key={g}><b>{GOLDEN_TEXT[g][0]}</b> ({pct(p)}): {EFFECT[g]}.</li>)}</ul>
          <p>Ongeveer {pct(BURNT)} is <b>verbrand</b> (donker). Dat is een gok:</p>
          <ul>{BURNT_ODDS.map(([g, p]) => <li key={g}><b>{GOLDEN_TEXT[g][0]}</b> ({pct(p)}): {EFFECT[g]}.</li>)}</ul>
          <p>Effecten tellen bij elkaar op: een Klikgekte tijdens een Vreetbui is een combo. De upgrades Geluksdag, Toevalstreffer en Lang leve de kroket laten ze vaker komen, langer blijven en langer duren.</p>
        </Part>

        <Part icon="tuin" title="Waar is Nelson?">
          <p>In de keuken kies je waar Nelson is. Wisselen is gratis en kan altijd. Elke plek geeft elke {PLEK_TAPS} tikken één van z'n eigen ingrediënten, en vanaf Koksniveau 2 liggen die daar altijd in de winkel. Elke plek heeft {RECIPES.filter((x) => x.plek === 'vijver').length} <b>streekgerechten</b> die je alleen daar kookt, en een nadeel.</p>
          <ul>{PLEKKEN.map((p) => <li key={p.id}><b>{PLEK_TEXT[p.id][0]}</b>: {p.drops.map((x) => (INGR_TEXT[x] ?? x).toLowerCase()).join(', ')}. Streekgerechten: {RECIPES.filter((x) => x.plek === p.id).map((x) => GERECHT_TEXT[x.id]).join(', ')}. Nadeel: {PLEK_TEXT[p.id][2]}{p.id === 'kermis' ? ` (+${pct(PLEK_BURNT)})` : ['vijver', 'stal', 'polder', 'maan'].includes(p.id) ? ` (${fmt(PLEK_X, 1)}× zo vaak)` : ''}.{p.reincs ? ` Open na ${p.reincs} reïncarnaties.` : ''}</li>)}</ul>
        </Part>

        <Part icon="kroon" title="Levensloop">
          <p>Vanaf je {LIJF_REINC + 1}e reïncarnatie kies je bij Dieet als wat Nelson herboren wordt. Dat lijf verandert één regel, dat hele leven. Laat je hem daarna weer gaan, dan krijg je extra levens.</p>
          <ul>{LIJVEN.map((l) => <li key={l.id}><b>{LIJF_TEXT[l.id][0]}</b>: {LIJF_TEXT[l.id][1]}. +{l.bonus} {l.bonus === 1 ? 'leven' : 'levens'}.</li>)}</ul>
        </Part>


        <Part icon="oma" title="Oma-onrust">
          <p>Met {ONRUST_OMA[0]} oma's kun je bij Upgrades <b>{ONRUST_TEXT_NAMES[0]}</b> kopen, met {ONRUST_OMA[1]} de volgende en met {ONRUST_OMA[2]} de laatste. Elke upgrade maakt je oma's {ONRUST_X}× zo sterk, maar ook onrustiger: gouden kroketten verbranden vaker ({ONRUST_BURNT.slice(1).map((x) => `+${pct(x)}`).join(' / ')} bovenop de normale {pct(BURNT)}).</p>
          <p><b>Breiende oma's</b>: elke paar minuten komt er een oma naast Nelson zitten breien, als je er bent. Er past er één per upgrade. Zolang ze breit verbrandt nog eens {pct(BREI_BURNT)} meer. Laat je haar {duration(BREI_MS)} zitten, dan is de trui af: {duration(BREI_TRUI_SEC * 1000)} productie in één keer. Stuur je haar eerder naar huis, dan krijg je {BREI_SEC} seconden productie, iets uit haar tas voor je koelkast ({BREI_GIFTS.map((x) => (INGR_TEXT[x] ?? x).toLowerCase()).join(', ')}) en fluistert ze een geheim recept.</p>
          <p><b>Bloemetje</b>: kost {duration(BLOEM_SEC * 1000)} productie en maakt de oma's {duration(KALM_MS)} rustig: de breisters gaan naar huis en er verbrandt niet meer dan normaal. Een gerecht van oma zelf doet hetzelfde. De upgrades raak je kwijt bij een dieet, en daarmee de onrust.</p>
        </Part>

        <Part icon="tap" title="Meeuwen">
          <p>Vanaf {fmt(GULL_AT)} snacks ooit landen er meeuwen, maximaal {GULL_MAX}. Elke meeuw eet {pct(GULL_EAT)} van je productie (en je tikken). Verjaag je hem, dan krijg je {pct(GULL_BACK)} terug van wat hij at, oplopend tot {pct(GULL_BACK_MAX)} als hij een uur zit.</p>
          <p>Ben je weg, laat ze dan zitten. Tik je veel, jaag ze dan meteen weg. Eén op de {Math.round(1 / GOLD_GULL)} is goud: die geeft bij het wegjagen ook een gouden kroket-effect (nooit een verbrande).</p>
        </Part>

        <Part icon="tap" title="Beestjes">
          <p><b>Wasbeer</b>: vanaf {fmt(WAS_AT)} snacks ooit sluipt er elke 20 tot 40 minuten een wasbeer naar je bakje. Hij doet er {sec(WAS_MS)} over. Tik hem {WAS_HITS} keer en hij rent weg: je krijgt {sec(WAS_SEC * 1000)} productie en een frietje voor het lab. Haalt hij het bakje, dan pikt hij {pct(WAS_STEAL)} van je snacks (hooguit {duration(WAS_STEAL_SEC * 1000)} productie).</p>
          <p><b>Kat van de buren</b>: vanaf {fmt(KAT_AT)} snacks ooit komt hij elke 45 tot 90 minuten {duration(KAT_MS)} op Nelsons schoot liggen. Zolang hij spint: +{pct(KAT_BONUS)} productie. Tik je als een gek (meer dan 6 keer per seconde), dan schrikt hij en is hij weg.</p>
          <p><b>Mollen</b>: zodra je een moestuin hebt, steken er elke 20 tot 40 minuten {MOL_N} mollen hun kop op, {sec(MOL_MS)} lang. Elke mol die je tikt geeft {sec(MOL_SEC * 1000)} productie. Elke mol die je mist zet al je plantjes {duration(MOL_DELAY)} terug.</p>
          <p><b>Ufo</b>: heb je een {BUILDING_NAMES.satelliet.name}, dan zweeft er elke 1 tot 2 uur {sec(UFO_MS)} lang een ufo boven Nelson. Schiet hem neer met {UFO_HITS} tikken: {duration(UFO_SEC * 1000)} productie en een ruimtefrikandel voor het lab. Lukt dat niet, dan beamt hij {UFO_TAKE} van je goedkoopste gebouwen omhoog.</p>
          <p>Ben je weg, dan doen de beestjes niks: ze pikken alleen als je erbij bent.</p>
        </Part>

        <Part icon="duel" title="Eetwedstrijd">
          <p>Vanaf {fmt(DUEL_AT)} snacks ooit daagt er af en toe iemand Nelson uit. Hij wacht {duration(DUEL_WAIT_MS)}. Neem je de uitdaging aan, dan moet je in {sec(DUEL_MS)} {need(0)} keer tikken; na elke winst wordt het wat meer, tot maximaal {need(100)}.</p>
          <p>Win je, dan krijg je {duration(DUEL_PRIZE * 1000)} productie. Verlies je, dan kost het niks.</p>
        </Part>

        <Part icon="snack" title="Gelukskoekjes">
          <p>Vanaf {fmt(LUCK_AT)} snacks ooit staat er elke 8 tot 16 minuten {sec(LUCK_MS)} lang een gelukskoekje in het Snacknieuws. Tik erop! De eerste {FORTUNE_MAX} geven elk +{pct(FORTUNE_BONUS)} productie voor altijd, daarna {duration(LUCK_SEC * 1000)} productie.</p>
        </Part>

        <Part icon="nav_keuken" title="Keuken: koelkast, koken, draak en moestuin">
          <p>Vanaf {fmt(KEUKEN_AT)} snacks ooit. Alles wat je krijgt of koopt komt in je <b>koelkast</b>. Daar past alles in, van de basis (meel, friet, gehakt en zo) hooguit {KAST_MAX} per soort, van al het andere maar {KAST_ZELDZAAM}: wat er dan nog bijkomt, laat je liggen. Verder geen grens, alleen bederft wat je te lang laat liggen. Ingrediënten krijg je bij wat je toch al doet: meel elke {KEUKEN_TAPS} tikken, paneermeel en ragout bij gouden kroketten, friet of vis van meeuwen, kaas van de wasbeer, een saus bij een gewonnen eetwedstrijd, soms een pieper van een mol, ruimtestof van de ufo, soms een chocoreep bij een gelukskoekje, broccoli uit de Groenteverse, en wat je oogst. In de winkel liggen ook {ROTEREND.map(([id]) => (INGR_TEXT[id] ?? id).toLowerCase()).slice(-16).join(', ')}.</p>
          <p><b>Versheid</b>: alles bederft, vlees en vis in een paar uur, meel en sauzen in een dag. Ben je weg, dan gaat het {pct(1 - AWAY_SPOIL)} langzamer. Dat geldt voor de hele koelkast: elk koelelement erin maakt alles {pct(1 - KOEL_X)} trager, en ligt er iets bijna bedorvens in, dan gaat alles {fmt(ROT_X, 1)}× zo snel. Eén rotte appel dus. Bedorven spul blijft liggen en kook je niet meer: gooi het weg of geef het aan je draak.</p>
          <p><b>Koken</b>: sleep ingrediënten uit je koelkast naar het <b>aanrecht</b> (of tik er een) en leg ze tegen elkaar: {2} tot {MAX_COOK} stuks die elkaar met een zijkant raken (schuin telt niet), in welke vorm maakt niet uit. Wat je niet kookt, gaat vanzelf terug. Is het een recept, dan komt het op <b>Nelsons bord</b>: daar wacht het tot jij zegt dat hij het mag eten, bijvoorbeeld tijdens een Vreetbui. Er passen {BORD_MAX} gerechten op, en elk blijft {duration(BORD_MS)} goed; daarna is het weg. Eet hij het op, dan krijg je een tijdelijke buff. <b>Gangenmenu</b>: eet je binnen {duration(GANG_MS)} gerechten van {GANG_MIN} verschillende soorten (kleuren), dan gaat alles ×{fmt(1 + GANG_STEP * (GANG_MIN - 1), 1)}, {duration(GANG_LEN)} lang; met vier soorten ×{fmt(1 + GANG_STEP * 3, 2)}, met alle vijf ×{fmt(1 + GANG_STEP * 4, 0)}. Hoe verser, hoe sterker: met alles vers 2× zo sterk als met alles bijna bedorven. Nelson heeft van elke soort gerecht er één tegelijk op: één voor productie, één voor tikken, één voor gouden kroketten, één voor meeuwen en één voor beestjes (de soort van wat het gerecht vooral doet). Eet hij een nieuw gerecht van dezelfde soort, dan vervangt dat het oude helemaal, met alles wat het deed, ook als het zwakker is. Elke soort heeft een eigen kleur (productie rood, tikken blauw, gouden kroketten goud, meeuwen blauwgroen, beestjes paars), ook in het receptenboek en bij wat je nu kunt maken. Gerechten van verschillende soorten werken samen en tellen op. Wat er nu werkt zie je bij Nelson (linksonder) en bovenaan in de keuken, met hoe lang nog; voor je kookt zie je welk gerecht het vervangt. Productie gaat tot +{pct(CAP.prod)}, tikken tot +{pct(CAP.tik)}. Koken kost frituurvet: dat loopt vanzelf vol tot {VET_MAX}, één per {sec(VET_MS)}, en koolzaad uit de moestuin vult het bij. Recepten die je kent en met je koelkast kunt maken staan bij <b>Dit kun je nu maken</b>: één tik en ze liggen klaar. Leg je iets wat je nog niet kent, dan zie je of het lekker ruikt (er mist nog iets), heerlijk ruikt (een recept!) of niks wordt. In het receptenboek staat bij elk onbekend recept hoeveel ingrediënten erin gaan en al een paar ervan, meer naarmate je Koksniveau stijgt. Een combinatie die je nog niet kent is een gok: is het een recept, dan staat het voortaan in je receptenboek. Is het geen recept, dan is het mislukt: {MISLUKT_VET} vet en je ingrediënten kwijt, en Nelson eet het toch op ({MISLUKT_SEC} seconden productie, {MISLUKT_KP} kookpunt).</p>
          <ul>{TIERS.map(([lvl, vet, kp, ms], t) => <li key={t}><b>{TIER_TEXT[t]}</b> (vanaf Koksniveau {lvl}, {vet} vet, {kp} kookpunten): bijvoorbeeld +{pct(STRENGTH.prod[t])} productie of +{pct(STRENGTH.tik[t])} tikken, {duration(ms)} lang.</li>)}</ul>
          <p>Wat een gerecht kan doen (de getallen van het lichtste tot het zwaarste recept):</p>
          <ul>
            <li><b>Productie</b>: +{STRENGTH.prod.map(pct).join(' / ')}.</li>
            <li><b>Tikken</b>: +{STRENGTH.tik.map(pct).join(' / ')} per tik.</li>
            <li><b>Goud</b>: gouden kroketten komen {STRENGTH.goud.map(pct).join(' / ')} sneller en hun effecten duren zoveel langer (samen tot {pct(CAP.goud)}).</li>
            <li><b>Meeuwen</b>: ze eten {STRENGTH.meeuw.map(pct).join(' / ')} minder.</li>
            <li><b>Beestjes</b>: wasbeer, mollen en ufo leveren meer op, en de wasbeer steelt niks.</li>
            <li><b>Meteen</b>: {STRENGTH.instant.map((x) => duration(x * 1000)).join(' / ')} productie, of je moestuin {STRENGTH.tuin.map((x) => `${x}`).join(' / ')} minuten verder, of frituurvet erbij.</li>
          </ul>
          <p><b>Volle maag</b>: een gerecht dat meteen productie oplevert (ook een mislukte bak) levert de helft op voor elk zo'n gerecht dat Nelson in het {duration(VOL_MS)} ervoor at: de eerste 100%, de tweede 50%, de derde 25%. Hetzelfde geldt, apart geteld, voor gerechten die frituurvet geven. Op je bord zie je hoeveel er nog van over is.</p>
          <p><b>Bijzondere gerechten</b> doen nog iets extra's: {GERECHT_TEXT.kroketxxl} brengt een gouden kroket, het gerecht {GERECHT_TEXT.goudenkroket} een kroketstorm, {GERECHT_TEXT.drakenvuur} een Klikgekte, een {GERECHT_TEXT.broccolikroket.toLowerCase()} snacktrek, een {GERECHT_TEXT.berenklauw.toLowerCase()} snackregen, een {GERECHT_TEXT.appelbeignet.toLowerCase()} of {GERECHT_TEXT.appelflap.toLowerCase()} lokt de kat, een {GERECHT_TEXT.chocoreep.toLowerCase()} geeft {CHOCO_VET} frituurvet. De {GERECHT_TEXT.snackschotel} en de {GERECHT_TEXT.frituurmand} geven meerdere buffs tegelijk; de {GERECHT_TEXT.frituurmand.toLowerCase()} leg je als een plus, met paneermeel in het midden.</p>
          <p><b>Geheime recepten</b>: {RECIPES.filter((x) => x.geheim).length} recepten staan in je receptenboek als ??? zonder één ingrediënt. Zelf uitvinden mag, maar een breiende oma (zie Oma-onrust) die je naar huis stuurt fluistert er telkens één. Gerechten van oma zelf ({RECIPES.filter((x) => x.special === 'oma').map((x) => GERECHT_TEXT[x.id]).join(', ')}) maken onrustige oma's een uur rustig.</p>
          <p><b>Sauzen en extra's</b>: een saus doet in elk gerecht hetzelfde. Mayo geeft er productie bij, curry tikken, pindasaus en mosterd gouden kroketten, knoflooksaus houdt meeuwen weg (elk de helft van het gerecht). Ketchup maakt het {pct(0.5)} langer, samurai 2× zo sterk maar half zo lang, appelmoes telt alles als vers. Extra's mogen er ook tegenaan (hooguit {MAX_EXTRAS}): een uitje maakt het langer, een pepertje geeft tikken, kaas helpt tegen beestjes, peterselie telt alles als vers, een goudknol maakt het 2× zo sterk, ruimtestof brengt meteen een gouden kroket.</p>
          <p><b>Koksniveau</b>: elk gerecht geeft kookpunten. Niveau 2 tot {KOOK_LEVELS.length} haal je bij {KOOK_LEVELS.slice(1).join(', ')} kookpunten. Een hoger niveau opent zwaardere recepten en wisselende aanbiedingen in de winkel. Op dieet gaan verandert niks aan je keuken. Bij een reïncarnatie begin je weer op 1, gaat je koelkast leeg en begint je draak weer klein; de recepten die je kent blijven. Een nieuw seizoen begint de hele keuken opnieuw.</p>
          <p><b>Winkel</b>: de basis ligt er altijd ({ALTIJD.map(([id, x]) => `${id} ${x} s`).join(', ')}). Vanaf Koksniveau 2 liggen er elke {duration(WINKEL_MS)} {WINKEL_N} wisselende aanbiedingen bij (vanaf niveau 9 één meer): andere sauzen, groente, shoarma, garnalen en meer, en vanaf niveau 6 soms een koelelement. Van elke aanbieding (en van wat je plek verkoopt) koop je er hooguit {WINKEL_MAX} per {duration(WINKEL_MS)}; de basis zoveel als in je koelkast past. Je betaalt in seconden productie. Zware recepten vragen dus sparen: verzamel wat je nodig hebt via de winkel, je plek, de moestuin en alles wat Nelson meemaakt.</p>
          <p><b>Frituurdraak</b>: koop het Drakenei bij Upgrades (vanaf Koksniveau 3). Hij groeit op bedorven en bijna bedorven spul uit je koelkast: {DRAAK_FOOD.join(', ')} hapjes voor niveau 1 tot {PET_MAX}. Bij een reïncarnatie begint hij weer klein. Je kiest één aura; de eerste is gratis, wisselen kost {AURA_VET} frituurvet.</p>
          <ul>{AURAS.map(([id, lvl]) => <li key={id}><b>{AURA_TEXT[id][0]}</b> (niveau {lvl}): {AURA_TEXT[id][1]}.</li>)}</ul>
          <p><b>Moestuin</b>: vanaf {fmt(TUIN_AT)} snacks ooit. Je koopt zaadjes (een paar seconden productie per stuk) en hebt ze in voorraad. <b>Groene vingers</b>: elke oogst maakt de zaadjes van dat gewas {pct(ZAAD_KORTING)} goedkoper, tot ze nog maar {pct(ZAAD_MIN)} van de prijs kosten; dat blijft het hele seizoen, ook na een dieet. Kies er een en plant het op een leeg veldje. Je begint met {PLOTS_BASE} veldjes, elke {PLOT_EVERY} oogsten komt er een bij, tot {PLOTS}. Oogsten betaalt productie en wat je oogst gaat in je koelkast. Een oogst geeft vaak ({pct(ZAAD_BACK)}) een zaadje terug. Oogst je {SEED_OPEN} keer hetzelfde, dan gaat het volgende zaadje open. Weghalen voor het rijp is levert niks op.</p>
          <p><b>Kruisingen</b>: de veldjes liggen in rijen van {TUIN_W}. Oogst je een rijpe plant terwijl er een rijpe andere plant naast staat (links, rechts, boven of onder, niet schuin), dan is er {pct(MUT_ODDS)} kans dat ze kruisen: je krijgt een zaadje van een nieuwe plant, en die kun je vanaf dan ook kopen. {SEEDS.filter((x) => x.ouders).map((x) => `${SEED_TEXT[x.ouders![0]][0]} met ${SEED_TEXT[x.ouders![1]][0].toLowerCase()} geeft ${SEED_TEXT[x.id][0].toLowerCase()}`).join(', ')}.</p>
          <ul>{SEEDS.map((x) => <li key={x.id}><b>{SEED_TEXT[x.id][0]}</b>: rijp na {duration(x.grow)}. {SEED_TEXT[x.id][1]}.</li>)}</ul>
        </Part>

        <Part icon="kroon" title="Snacktempel">
          <p>Vanaf {fmt(GODEN_AT)} snacks ooit, in de Frituurtempel. Je hebt drie altaren: {ALTARS.join(', ').toLowerCase()}. Een god werkt daar voor 100%, 50% en 25%. Een god plaatsen kost een wissel; je hebt er hooguit {GOD_SWAPS} en krijgt er elk uur een terug. Eraf halen is gratis. De goden (op het hoofdaltaar):</p>
          <ul>{GODS.map((g) => <li key={g}><b>{GOD_TEXT[g][0]}</b>: {GOD_TEXT[g][1]}, maar {GOD_TEXT[g][2]}.</li>)}</ul>
        </Part>

        <Part icon="tempel" title="Frituurtempel">
          <p>Gaat helemaal open na je eerste reïncarnatie. Alles hier blijft voor altijd, ook na een dieet of reïncarnatie.</p>
          <p><b>Heilig vet</b>: elke reïncarnatie levert 1 plus {HEILIG_PER_10} per factor 10 boven {fmt(REINC_AT)} gegeten snacks in dat leven op. Daarmee koop je krachten in vier takken; elke kracht heeft de vorige in zijn tak nodig. De vierde tak, de Zonden, is het sterkst, maar elke zonde heeft een keerzijde. De eerste rij gaat open na je eerste reïncarnatie, de tweede na je tweede, enzovoort tot de vijfde. De 4e en 5e kracht van een tak zijn het meesterschap: je kunt maar {MEESTER_MAX} van de 4 takken meester worden, dus kies (terugnemen en anders kiezen mag altijd).</p>
          {TREE_BRANCHES.map(([b, name]) => (
            <ul key={b}>{VET_TREE.filter(([id]) => id[0] === b).map(([id, cost]) => <li key={id}><b>{TREE_TEXT[id][0]}</b> ({name.toLowerCase()}, {cost}): {TREE_TEXT[id][1]}.</li>)}</ul>
          ))}
          <p><b>Zegeningen</b>: geloof loopt elke {sec(GELOOF_MS)} met 1 op, tot {GELOOF_MAX}. Elke zegening kan misgaan, de sterkste het vaakst. Dan is het geloof op en kost het je iets: maagpijn (halve productie), je moestuin, of productie. Met Hoogmoed (een zonde) werken ze 2× zo sterk en gaan ze {fmt(HOOGMOED_MIS, 1)}× zo vaak mis.</p>
          <ul>{ZEGENS.map(([id, cost, n, mis]) => <li key={id}><b>{ZEGEN_TEXT[id][0]}</b> ({cost} geloof, vanaf reïncarnatie {n}): {ZEGEN_TEXT[id][1]}. {pct(mis)} kans dat het misgaat: {ZEGEN_MIS_TEXT[id]}.</li>)}</ul>
          <p><b>Relikwieën</b>: na je eerste reïncarnatie vind je er soms één, bij ongeveer één op de {RELIC_ODDS} gouden kroketten, wasberen en ufo's. Er zijn er {RELICS.length}; je kunt er {RELIC_SLOTS} tegelijk op een altaar zetten, en wisselen is gratis.</p>
          <ul>{RELICS.map((x, k) => <li key={x}><b>{RELIC_TEXT[x][0]}</b> (te vinden vanaf reïncarnatie {RELIC_REINC[k]}): {RELIC_TEXT[x][1]}.</li>)}</ul>
        </Part>

        <Part icon="beurs" title="Frituurvetbeurs">
          <p>Opent bij snackbar niveau 1 (gouden saus). {GOODS.length} soorten, van frituurvet tot kipcorns, met een prijs die schommelt tussen ongeveer 50 en 150; 100 is normaal. Elke {duration(KOERS_MS)} een nieuwe koers. De server bepaalt die met toeval dat alleen hij kent: niemand kan zien waar het heen gaat, ook niet met een cheat. Je handelt tegen de koers die de server je op dat moment geeft, dus de beurs werkt alleen online. Alles gaat in productie, net als in Cookie Clicker: een eenheid op koers 100 is één seconde van wat je nu maakt. Wat je hebt, groeit dus mee als je productie groeit. Je kunt in totaal {duration(BEURS_SEC * 1000)} productie per snackbarniveau inleggen, verdeeld over de soorten zoals je wilt. Kopen en verkopen kost elk {pct(BEURS_SPREAD)}.</p>
          <p><b>Beursbonus</b>: wat je in de beurs hebt staan maakt je productie hoger, wat de koers ook doet: elk uur productie dat je hebt ingelegd geeft +{pct(BEURS_RENTE)} (alles vol: +{fmt(BEURS_RENTE * BEURS_SEC / 36, 0)}% per snackbarniveau). Een eenheid is waard wat je maakt zonder die bonus, dus kopen en meteen verkopen levert niks op. Een soort die failliet is telt niet meer mee, en verdwijnt uit de lijst als je er niets van hebt.</p>
          <p><b>Vraag</b>: wat iedereen koopt en verkoopt beweegt de markt. Elke handel telt mee voor die soort, als deel van je eigen inlegmaximum (groot of klein, iedereen weegt gelijk). Veel kopen duwt de koers van de volgende ronde omhoog, veel verkopen omlaag, met hooguit {pct(DEMAND_X)} erbij of eraf. De vraag zakt na {duration(DEMAND_HALF_MS)} voor de helft weg. In de ronde waarin je handelt verandert de koers nooit meer.</p>
          <p><b>Failliet</b>: elke dag (om middernacht UTC, 01:00 of 02:00 bij ons) heeft Nelson één soort zat, elke dag een andere. Op een willekeurig moment die dag, dat de server bepaalt, keldert die soort naar ×{FAIL_X} van zijn prijs. Een stap van tevoren is er een gerucht. Kopen kan dan niet meer, verkopen nog wel, tegen die lage prijs. Als de dag voorbij is komt er een nieuwe snack voor in de plaats tegen een gewone prijs, en wat je nog van de oude had is niets meer waard. Spreid dus je geld en let op het Beursnieuws.</p>
          <p><b>Hypes en crashes</b>: gemiddeld eens per {duration(HYPE_SLOT * 2)} schiet één soort {duration(HYPE_MS)} lang omhoog (tot ×{1 + HYPE_X}) of keldert hij (tot ×{1 - CRASH_X}). Het Beursnieuws meldt het gerucht {duration(HYPE_WARN)} van tevoren.</p>
          <p>Je kunt ook een deel kopen of verkopen (25% of 50%). Tik op een soort voor de grote grafiek (1, 6 of 24 uur) met de prijs waarvoor jij kocht. Komt een soort die je hebt boven 135, of zakt een soort onder 65, dan krijg je een seintje. Alleen winst telt mee voor de ranglijst. Bij een dieet is de beurs leeg, dus verkoop eerst.</p>
        </Part>

        <Part icon="beurs" title="Snackroulette">
          <p>Vanaf {fmt(GOK_AT)} snacks ooit, bij de Beurs. Het rad heeft {GOK_SLOTS} vakjes: 0 is Nelson, die de hele pot opeet. De oneven getallen zijn frikandellen, de even getallen kroketten.</p>
          <ul>
            <li><b>Frikandel of kroket</b>: je krijgt 2× je inzet terug.</li>
            <li><b>1 t/m 12, 13 t/m 24 of 25 t/m 36</b>: 3× je inzet.</li>
            <li><b>Eén getal</b>: 36× je inzet.</li>
          </ul>
          <p>Per keer zet je maximaal {duration(GOK_MAX_SEC * 1000)} productie in, en per dag {duration(GOK_DAY_SEC * 1000)} productie, in hooguit {GOK_SPINS} draaien. De server gooit de bal, dus de roulette werkt alleen online en niemand kan vooraf weten waar hij valt. Door de 0 verlies je op de lange duur 1 op de {GOK_SLOTS}. Voor de ranglijst telt alleen winst boven je beste stand aan de tafel ooit: eerst verliezen en dan terugwinnen levert niks op.</p>
        </Part>

        <Part icon="tuin" title="Groenteverse">
          <p>Heb je een frituurportaal, dan glipt Nelson elke 2 tot 4 uur {sec(GROEN_MS)} lang naar een universum waar hij van groente houdt. Tik hem {GROEN_NEED} keer terug binnen die tijd voor snacktrek: {duration(TREK_MS)} lang alles ×{TREK_X}. Lukt het niet, dan kost het niks.</p>
        </Part>

        <Part icon="belly" title="Oorkondes en Nelsons buik">
          <p>Er zijn {ACHIEVEMENTS.length} oorkondes, een paar geheim. Ze passen allemaal in één seizoen: wie slim speelt, vier uur per dag, heeft de meeste na een week binnen en de laatste (vaak herboren) aan het eind van de maand. Elke oorkonde vult Nelsons buik {pct(BELLY_PER_ACH)}. Met de sauzen (Mayo, Curry, Pindasaus, Oorlog) levert die buik productie op: elke saus geeft ×(1 + buik × {SAUCES.map(([, k]) => fmt(k, 3)).join(' / ')}).</p>
        </Part>

        <Part icon="next" title="Dieet en magen">
          <p>Vanaf {fmt(DETOX_AT)} snacks ooit kun je Nelson op dieet sturen: snacks, gebouwen en upgrades gaan terug naar nul. Je krijgt magen: in totaal ∛(snacks ooit / {fmt(STOMACH_SCALE)}). Elke maag geeft +{pct(STOMACH_BONUS)} productie voor altijd, ook als je hem uitgeeft. Boven {fmt(STOMACH_FULL)} magen telt elke volgende maag {fmt(STOMACH_DECAY * 100)}% van de vorige: maag {fmt(STOMACH_FULL + 1)} geeft +{fmt(STOMACH_BONUS * STOMACH_DECAY * 100, 1)}%, de volgende +{fmt(STOMACH_BONUS * STOMACH_DECAY ** 2 * 100, 1)}%, enzovoort. Alle magen boven de {fmt(STOMACH_FULL)} samen geven nooit meer dan +{pct((STOMACH_BONUS * STOMACH_DECAY) / (1 - STOMACH_DECAY))}.</p>
          <p>Met magen koop je voordelen; de meeste gaan pas open na een ander:</p>
          <ul>{PERKS.map(([id, cost, after]) => <li key={id}><b>{PERK_TEXT[id][0]}</b> ({cost} magen{after ? `, na ${PERK_TEXT[after][0]}` : ''}): {PERK_TEXT[id][1]}.</li>)}</ul>
          <p><b>Vaste plekken</b>: heb je een vaste plek gekocht, dan kies je bij Dieet welke upgrade erin gaat. Die upgrade blijft na je dieet; bij een reïncarnatie gaan de plekken leeg.</p>
          <p><b>Legendarisch: meenemen of inleveren</b>: elke legendarische upgrade die je in een run kocht, lever je bij je dieet in voor magen: {pct(INRUIL_PCT)} van de magen die volledig tellen (minstens één). Ingeleverde magen tellen altijd volledig, ook boven de {fmt(STOMACH_FULL)}, dus elke inlevering geeft ongeveer +{pct(INRUIL_PCT)} van wat je magen doen, tot je reïncarneert. Of je neemt er bij Dieet één mee: die is de volgende run {RARITY_TEXT.legendarisch.toLowerCase()} (×{RARITIES[LEGEND][1]}), de run daarna {RARITY_TEXT.episch.toLowerCase()} (×{RARITIES[LEGEND - 1][1]}) en de derde {RARITY_TEXT.zeldzaam.toLowerCase()} (×{RARITIES[LEGEND - 2][1]}), of beter als de loting dat geeft. Kopen moet je hem elke run opnieuw, tegen die prijs. Dat is duur: tot je reïncarneert doen je magen nog maar {pct(1 - ERF_KOST)} van wat ze deden (je houdt de helft van de magen die volledig tellen), en die krijg je met een dieet niet terug. Je hebt er één tegelijk; elke keer dat je er weer een meeneemt, halveert het opnieuw. Het loont als dat gebouw veel van je productie maakt en je magen nog weinig doen: vroeg in een leven, of vlak voor je reïncarneert.</p>
          <p><b>Uitdagingen</b>: ga op dieet met een beperking. Haal je {fmt(UITDAGING_DOEL)} snacks in die run, dan krijg je een oorkonde.</p>
          <ul>{CHALLENGES.map((c) => <li key={c}><b>{CHALLENGE_TEXT[c][0]}</b>: {CHALLENGE_TEXT[c][1]}.</li>)}</ul>
        </Part>

        <Part icon="next" title="Reïncarnatie en levens">
          <p>Heeft Nelson in één leven {fmt(REINC_AT)} snacks gegeten, dan kun je hem bij Dieet laten gaan. Tot de vijfde vraagt elke volgende reïncarnatie {fmt(REINC_STEP)}× zoveel gegeten snacks in dat leven: vijf in de eerste week is echt knokken. Daarna vraagt elke reïncarnatie {fmt(REINC_LATE)}× wat de vijfde vroeg, en levert hij altijd minstens één Leven op: zo haal je er in een maand een stuk of vijftien. Oorkondes zijn er bij {REINC_OORKONDES.join(', ')} keer. Hij sterft (oud en zo zwaar als een planeet), krijgt een begrafenis en wordt herboren. Je verliest alles van een dieet, plus je magen en wat je ermee kocht. Snacks ooit, oorkondes, de vitrine, de draak en je gouden saus blijven.</p>
          <p>Je krijgt een leven per factor 10 snacks ooit boven {fmt(REINC_AT)}, maar hooguit {REINC_MAX} per reïncarnatie: de rest krijg je bij de volgende. Hoe meer Nelson at, hoe jonger hij sterft. Elk leven laat {fmt(REINC_FULL)} magen meer volledig meetellen. Met levens koop je voordelen die je nooit kwijtraakt:</p>
          <ul>{LIFE_PERKS.map(([id, cost]) => <li key={id}><b>{LIFE_PERK_TEXT[id][0]}</b> ({cost} {cost === 1 ? 'leven' : 'levens'}): {LIFE_PERK_TEXT[id][1].toLowerCase()}.</li>)}</ul>
        </Part>

        <Part icon="back" title="Even weg">
          <p>Zonder tik of andere actie ben je na {sec(AWAY_MS)} weg. Dan maakt Nelson {pct(OFFLINE_RATE)} van je productie, tot {duration(OFFLINE_CAP_MS)} lang. Voordelen met magen maken dat meer en langer. Maar hoe langer je weg bent, hoe minder: elke {duration(OFFLINE_HALF_MS)} halveert het (met alle voordelen erbij). Kom je na {duration(HONGER_AWAY_MS)} of langer terug, dan is Nelson <b>chagrijnig</b>: productie ×{fmt(HONGER_X, 1)} tot je hem {HONGER_TAPS} keer tikt of een gerecht laat eten. Spook-Nelson heeft van allebei geen last.</p>
        </Part>

        <Part icon="kaart" title="Snackvontuur">
          <p>Nelson gaat op snackvontuur: een kaart met missies die elke run opnieuw begint (aan het begin van een seizoen, na elk dieet en elke reïncarnatie). Je begint bij {TOCHT_TEXT[TOCHT[0].id][0].toLowerCase()}; haal je een missie, dan gaan de missies erna open. Een doel telt vanaf het moment dat de missie opengaat.</p>
          <ul>{TOCHT.filter((x) => !x.klus).map((x) => <li key={x.id}><b>{TOCHT_TEXT[x.id][0]}</b>{x.na.length ? ` (na ${x.na.map((id) => TOCHT_TEXT[id][0].toLowerCase()).join(', ')})` : ''}: {x.goal === 'eet' ? `eet ${duration(x.n * 1000)} aan productie (wat je had toen hij openging, minstens ${fmt(TOCHT_MIN)} snacks)` : x.goal === 'oorkonde' ? `${klein(goalText(x.goal, x.n))}, of zoveel als je er nog kunt halen` : klein(goalText(x.goal, x.n))}. Beloning: {duration(x.sec * 1000)} productie.</li>)}</ul>
          <p>Elke missie geeft ook een souvenir: +{pct(TOCHT_BONUS)} productie, tot je volgende dieet.</p>
          <p><b>Klussen</b> kun je steeds opnieuw doen: ze gaan meteen weer open en leveren ingrediënten op die je anders alleen in de aanbieding vindt (zodra je keuken open is):</p>
          <ul>{TOCHT.filter((x) => x.klus).map((x) => <li key={x.id}><b>{TOCHT_TEXT[x.id][0]}</b> (na {x.na.map((id) => TOCHT_TEXT[id][0].toLowerCase()).join(', ')}): {klein(goalText(x.goal, x.n))} voor {x.klus!.map((k) => INGR_TEXT[k].toLowerCase()).join(', ')}.</li>)}</ul>
        </Part>

        <Part icon="kroon" title="Ranglijst, Feestweek, koning van de week en Seizoensfinale">
          <p>De ranglijst opent met dit seizoen: alles wat je sinds de vorige seizoensfinale at, diëten tellen mee. Deze week telt alleen wat je sinds vrijdag 20:00 at. Daarnaast staan de All-Time-Highs: ieders record, het meeste dat je ooit in één seizoen at.</p>
          <p><b>Feestweek</b>: vang samen gouden kroketten, van vrijdag 20:00 tot vrijdag 20:00. Bij {FEEST_GOALS.join(', ')} krijgt iedereen tot vrijdag telkens +{pct(FEEST_BONUS)} productie; daarna telt het opnieuw.</p>
          <p><b>Koning van de week</b>: wie van vrijdag 20:00 tot vrijdag 20:00 het meest at (de lijst Deze week), wordt koning en krijgt tot de volgende vrijdag +{pct(KAMPIOEN_BONUS)} productie, ook als het seizoen intussen afloopt. Elke week maakt iedereen weer kans, ook wie later in het seizoen begon.</p>
          <p><b>Seizoensfinale</b>: elk seizoen duurt een maand en eindigt op de laatste zondag van de maand om 20:00 (ook als de klok verzet wordt), dus na vier of vijf weken. Aan het eind begint iedereen weer helemaal opnieuw. Wie dan minstens {fmt(SEIZOEN_MIN)} snacks ooit had, krijgt het hele nieuwe seizoen +{pct(SEIZOEN_BASE)} productie, welke plek je ook haalt. Je oorkondes en records blijven, alles anders begint opnieuw. Wat je daarvoor deed, telt nog voor het oude seizoen. De top {MEDAL_TOP} krijgt een medaille die je voor altijd houdt (naast je naam op de ranglijst en in de Hall of Fame; nummer 1 tot en met 3 draagt hem ook op Nelson), en in het laatste uur voor het finale komen er voor iedereen dubbel zoveel gouden kroketten.</p>
        </Part>

        <Part icon="oliebol" title="Oud & Nieuw">
          <p>Elk jaar van 28 december tot en met 1 januari zijn gouden kroketten oliebollen, en ze komen {fmt(1 / ONW_GOLD, 2)}× zo vaak. Het eerste {duration(KNAL_MS)} van het nieuwe jaar is er vuurwerk: dan komen ze {fmt(1 / KNAL_GOLD)}× zo vaak.</p>
          <p>Bij Upgrades liggen dan vijf lekkernijen, elk +{pct(ONW_BONUS)} productie tot je volgende dieet. Ze gaan open als je half zoveel snacks ooit at als ze kosten, en na 1 januari kun je ze niet meer kopen:</p>
          <ul>{OUDJAAR.map((id, i) => <li key={id}><b>{upgradeText(UPGRADES.find((u) => u.id === `oud:${id}`)!).name}</b>: {fmt(OUDJAAR_COST[i])} snacks</li>)}</ul>
        </Part>
      </div>
    </div>
  );
}
