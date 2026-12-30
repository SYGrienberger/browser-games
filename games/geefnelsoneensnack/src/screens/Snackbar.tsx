import { useEffect, useRef, useState } from 'react';
import {
  ACHIEVEMENTS, BLOEM_SEC, BREI_MS, KALM_MS, burntOdds, bestMedal, DUEL_PRIZE, DUEL_WAIT_MS, GROEN_NEED, active, inGroen, belly, burnt, detoxGain, duelNeed, STORM_MAX, UFO_HITS, WAS_HITS, WAS_MS, KAT_BONUS, katHere, ufoHere, wasHere, goldMs, gullBack, gullEffect, nextGolden, rnd, sps, tapValue, zinIn, zinStreakAt, zinX, verveelt, WAKKER_MS, WAKKER_X, inOudNieuw, inKnal,
  type Action, type Golden, type Save,
} from '../../shared/index.ts';
import { sounds } from '../audio/SoundEngine';
import { NELSON_NIEUW } from '../audio/stem';
import { Bakje } from '../components/Bakje';
import { Gerechten } from '../components/Gerechten';
import { MiniBoard } from './Ranglijst';
import { Winkel } from './Winkel';
import { Stage } from '../components/Stage';
import { BUILDING_NAMES, GOLDEN_TEXT, RIVALS, achievementText } from '../data/names';
import { GROEN_CRUMBS, GROEN_LINES, GROENTE, SNACKS, ZIN_NAME, type Snack } from '../data/snacks';
import { compact, duration, fmt } from '../format';
import { Kat, Ufo, Wasbeer } from '../ui/Critters';
import type { BeursApi, Board, Spin } from '../hooks/useGame';
import { useCanvasBridge } from '../hooks/useCanvasBridge';
import { GoldenKroket, GoldenOliebol, GoldenSpruitje, Icon, Meeuw } from '../ui/Icon';

/** Fireworks at the jaarwisseling: [left %, top %, colour token, delay s] per burst. */
const VUURWERK: [number, number, string, number][] = [
  [20, 14, '--yellow', 0], [74, 12, '--red-light', 0.6], [46, 26, '--orange-hi', 1.2], [82, 38, '--yellow-hi', 1.8], [14, 40, '--cream', 2.4], [58, 8, '--yellow', 3],
];

const LINES = ['Lekker!', 'Mmm, frituur', 'Nog eentje!', 'Heerlijk', 'Smullen', 'Krokant!', 'Top snack', '*blij kauwen*'];
const VOICE: Record<string, string> = {
  frikandel: 'Lekker hoor!', speciaal: 'Met alles erop!', kroket: 'Nog eentje dan', bitterballen: 'Borreltijd!', kaassouffle: 'Pas op, heet!',
  patat: 'Patatje oorlog!', kipcorn: 'Kipcorn, jawel', loempia: 'Krokant hoor', bamischijf: 'Bami, mijn favoriet', mexicano: 'Pittig!',
};
const HOT_CHANCE = 0.35, BURP_EVERY = 10;
// Zin in: what Nelson says when he gets zin in something, when he gets it, and (now and then, ZIN_NAG) when he doesn't.
const ZIN_LINES = [(x: string) => `Ik heb zin in ${x}!`, (x: string) => `Nu wil ik ${x}!`, (x: string) => `Doe mij maar ${x}`];
const ZIN_YES = ['Ja, die!', 'Precies wat ik wou!', 'Yes, eindelijk!', 'Daar had ik zin in'];
const ZIN_NAG = 0.25;
const VERVEEL_LINES = ['Ik verveel me...', 'Hallo? Is daar iemand?', 'Saaaai', 'Krijg ik nog wat?'];
// Easter eggs: nothing here changes the game, only what Nelson says and does.
const NIGHT = ['Nachtsnack!', 'Niet tegen mama zeggen', 'Eén nog, dan ga ik slapen', 'Wie is er nog meer wakker?'];
const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

const FLY_MAX = 12, FLY_MS = 380, AUTO_MS = 1300; // snacks in the air at once; flight time; a building's snack every so often

/** A snack flies in an arc from `from` into Nelson's mouth; `land` runs when it arrives (right away with reduced motion or too many in the air). */
function fly(svg: string, from: DOMRect | undefined, to: { x: number; y: number } | undefined, green: boolean, land: () => void) {
  if (!from || !to || matchMedia('(prefers-reduced-motion: reduce)').matches || document.querySelectorAll('.flyer').length >= FLY_MAX) return land();
  const el = document.createElement('img');
  el.src = `data:image/svg+xml,${encodeURIComponent(svg)}`;
  el.className = `flyer${green ? ' flyer--groen' : ''}`;
  el.alt = '';
  const x0 = from.left + from.width / 2, y0 = from.top + from.height / 2, dx = to.x - x0, dy = to.y - y0, up = Math.min(-60, dy / 2 - 80);
  el.style.left = `${x0}px`;
  el.style.top = `${y0}px`;
  document.body.append(el);
  el.animate([
    { translate: '-50% -50%', scale: '1', rotate: '0deg' },
    { translate: `calc(-50% + ${dx / 2}px) calc(-50% + ${up}px)`, scale: '0.9', rotate: '160deg', offset: 0.5 },
    { translate: `calc(-50% + ${dx}px) calc(-50% + ${dy}px)`, scale: '0.45', rotate: '320deg' },
  ], { duration: FLY_MS, easing: 'ease-in' }).onfinish = () => { el.remove(); land(); };
}

/** Easter egg: frikandellen fall from the sky. */
function rain(svg: string) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const src = `data:image/svg+xml,${encodeURIComponent(svg)}`;
  for (let i = 0; i < 24; i++) {
    const el = document.createElement('img');
    el.src = src;
    el.className = 'rain';
    el.alt = '';
    el.style.left = `${Math.random() * 95}vw`;
    document.body.append(el);
    el.animate([{ translate: '0 -10vh', rotate: '0deg' }, { translate: '0 110vh', rotate: `${(Math.random() - 0.5) * 720}deg` }],
      { duration: 1600 + Math.random() * 1400, delay: Math.random() * 900, easing: 'ease-in', fill: 'both' }).onfinish = () => el.remove();
  }
}
const COSTUME_AT = [1e4, 1e7, 1e10]; // all-time snacks for the party hat, the snack pope and the cyborg
// Where meeuwen sit on the wall, in landing order [left %, top %].
// shortcut: a meeuw's spot follows its place in the list, so the others shift when you chase one off; store a spot per meeuw if that looks jumpy
const GULL_SPOTS = [[4, 62], [74, 8], [70, 64], [4, 10], [40, 74]];

/** "+12" floating up from where you fed him. */
function pop(text: string, x: number, y: number) {
  const el = document.createElement('div');
  el.className = 'pop';
  el.textContent = text;
  el.style.left = `${x + (Math.random() - 0.5) * 40}px`;
  el.style.top = `${y}px`;
  document.body.append(el);
  el.animate([{ translate: '-50% -50%', opacity: 1 }, { translate: '-50% -250%', opacity: 0 }], { duration: 750, easing: 'cubic-bezier(.16,1,.3,1)' }).onfinish = () => el.remove();
}

interface Props {
  save: Save;
  view: Save;
  wide: boolean;
  board: Board | null;
  myId?: string;
  speech: { text: string; show: boolean };
  toast: { title: string; body: string } | null;
  buzz: boolean;
  act: (...a: Action extends [number, ...infer R] ? R : never) => Save | null;
  spin: (bet: string, stake: number) => Promise<Spin>;
  beurs: BeursApi;
  tap: (snack?: string) => Save | null;
  say: (t: string) => void;
  flash: (title: string, body?: string, ms?: number) => void;
  onRanglijst: () => void;
  onOorkondes: () => void;
  onDetox: () => void;
  onProductie: () => void;
}

/** The play screen: Nelson on the tiled wall, the bakje, the shop; on desktop also the leaderboard and latest oorkonde. */
export function Snackbar({ save, view, wide, board, myId, speech, toast, buzz, act, spin, beurs, tap, say, flash, onRanglijst, onOorkondes, onDetox, onProductie }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [pick, setPick] = useState(SNACKS[0]);
  const burpPending = useRef(false);
  const controller = useCanvasBridge(canvasRef, '/nelson.jpg', {
    chewBeat: () => sounds.crunch(),
    chewEnd: () => {
      if (!burpPending.current) return;
      burpPending.current = false;
      controller.current?.gape(900);
      if (!sounds.line('boer')) sounds.burp(); // the recording has its own burp
      say('*BOER*');
    },
  });
  const vreet = active(view, 'vreet');
  const rival = RIVALS[view.duelWins % RIVALS.length];
  // A running Eetwedstrijd that ended without a win: lost.
  const duelWas = useRef({ on: !!view.duel, wins: view.duelWins });
  const duelOn = !!view.duel;
  useEffect(() => {
    const was = duelWas.current;
    duelWas.current = { on: duelOn, wins: view.duelWins };
    if (was.on && !duelOn && view.duelWins === was.wins) sounds.line(Math.random() < 0.5 ? `rival${view.duelWins % RIVALS.length}:win` : 'duel_verlies', undefined, true);
    if (was.on && !duelOn && view.duelWins === was.wins) flash('Net niet!', `${RIVALS[view.duelWins % RIVALS.length]} was je te snel af. Straks komt er weer een.`);
  }, [duelOn, view.duelWins, flash]);
  // Easter eggs on the keyboard: the Konami code, or typing "frikandel".
  useEffect(() => {
    let keys: string[] = [];
    const on = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      keys = [...keys, e.key].slice(-10);
      if (KONAMI.every((k, i) => keys[i]?.toLowerCase() === k.toLowerCase())) { keys = []; sounds.horn(); say('Cheatcode? Hier, een frikandel.'); flash('Cheatcode!', 'Nelson is onder de indruk. Verder doet het helemaal niks.'); }
      if (keys.join('').toLowerCase().endsWith('frikandel')) { keys = []; rain(SNACKS[0].svg); say('Het regent frikandellen!'); }
    };
    addEventListener('keydown', on);
    return () => removeEventListener('keydown', on);
  }, [say, flash]);
  // Not in an effect: the controller appears after the photo loads, so sync on every render.
  if (controller.current) {
    controller.current.speed = vreet ? 2 : 1;
    controller.current.tier = COSTUME_AT.filter((t) => view.allTime >= t).length;
    controller.current.medal = bestMedal(view);
  }

  const menu = SNACKS.filter((s, i) => !i || save.ups.includes(`menu:${s.id}`));
  const snack = menu.includes(pick) ? pick : menu[0]; // a detox can take the picked snack off the menu
  // Groenteverse: Nelson loves vegetables for a minute; tapping him back brings snacktrek, letting him be costs nothing.
  const groen = inGroen(view);
  const bakje = groen ? menu.map((s) => ({ ...s, name: GROENTE[s.id], crumbs: GROEN_CRUMBS, hot: false, sauce: false })) : menu;
  const groenWas = useRef({ on: groen, trek: active(view, 'trek') });
  const trek = active(view, 'trek');
  useEffect(() => {
    const was = groenWas.current;
    groenWas.current = { on: groen, trek };
    if (!was.on && groen) { say('Huh... is dat broccoli?'); sounds.line('groen', undefined, true); flash('Nelson is in de Groenteverse!', `Hij wil ineens groente. Tik hem ${GROEN_NEED} keer terug binnen een minuut.`); }
    else if (was.on && !groen && !trek) flash('Nelson blijft nog even gezond', 'Hij komt vanzelf weer terug. Het kost je niks.');
    else if (!was.trek && trek) { sounds.horn(); say('Waar is de frituur?!'); sounds.line('groen_terug', undefined, true); flash('Nelson is terug!', 'Snacktrek: 3 minuten lang alles ×3.'); }
  }, [groen, trek, say, flash]);
  // Nelson wants something else: he says so (the bakje marks it too).
  const zin = zinIn(view);
  const pick1 = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)];
  useEffect(() => { if (zin) say(pick1(ZIN_LINES)(ZIN_NAME[zin])); }, [zin, say]);
  // Nelson verveelt zich: no tap for a while. He says so; the next tap wakes him (taps count double for a bit).
  const bored = verveelt(view);
  useEffect(() => { if (bored) say(pick1(VERVEEL_LINES)); }, [bored, say]);
  // What a tap with what he wants is worth now: the streak goes on in this slot or the next.
  const zinNow = zinX(zinStreakAt(view));

  /** Where a snack sits in the bakje on screen (the chips follow the menu order). */
  const chipRect = (id: string) => document.querySelectorAll<HTMLElement>('.bakje .chip')[menu.findIndex((m) => m.id === id)]?.getBoundingClientRect();
  // The buildings feed Nelson too: now and then one of your menu snacks flies in and he takes a bite.
  const producing = Object.values(view.owned).some((n) => n > 0);
  const auto = useRef({ menu, groen });
  auto.current = { menu, groen };
  useEffect(() => {
    if (!producing) return;
    const id = setInterval(() => {
      const c = controller.current, { menu: m, groen: g } = auto.current;
      if (!c || document.visibilityState !== 'visible' || c.isBusy()) return;
      const x = m[Math.floor(Math.random() * m.length)];
      fly(x.svg, document.querySelectorAll<HTMLElement>('.bakje .chip')[m.indexOf(x)]?.getBoundingClientRect(), c.mouthOnScreen(), g, () => c.hap());
    }, AUTO_MS);
    return () => clearInterval(id);
  }, [producing, controller]);

  const eat = (x: number, y: number) => {
    const wins = view.duelWins, before = view.snacks, klik = active(view, 'klik'), hit = !!zin && zin === snack.id && !klik, wake = bored, r = tap(snack.id);
    if (!r) return; // over TAP_MAX taps a second: doesn't count
    if (r.duelWins > wins) { sounds.horn(); sounds.line(Math.random() < 0.5 ? `rival${wins % RIVALS.length}:verlies` : 'duel_win', undefined, true); flash('Gewonnen!', `${RIVALS[wins % RIVALS.length]} ligt eruit. +${fmt(r.snacks - before)} snacks.`); }
    if (buzz) navigator.vibrate?.(8);
    pop(`+${fmt(tapValue(r) * (hit ? zinNow : 1) * ((wake || active(view, 'wakker')) && !klik ? WAKKER_X : 1), 1)}`, x, y);
    if (wake) { sounds.horn(); say('Daar ben je weer!'); flash('Nelson is wakker!', `${WAKKER_MS / 1000} seconden lang tellen je tikken ×${WAKKER_X}.`); }
    const hot = !groen && !!snack.hot && Math.random() < HOT_CHANCE, c = controller.current;
    c?.reserve();
    fly(snack.svg, chipRect(snack.id), c?.mouthOnScreen(), groen, () => c?.feed(groen ? GROEN_CRUMBS : snack.crumbs, hot, !groen && !!snack.sauce));
    if (groen) { say(GROEN_LINES[Math.floor(Math.random() * GROEN_LINES.length)]); sounds.line('groen'); }
    else if (new Date().getHours() < 5 && Math.random() < 0.3) { say(NIGHT[Math.floor(Math.random() * NIGHT.length)]); sounds.line('nacht'); }
    else if (hot) { sounds.sizzle(); say('TE HEET!!'); sounds.line('heet'); }
    else if (wake) { /* he said so already */ }
    else if (hit) { say(pick1(ZIN_YES)); sounds.line('eet'); }
    else if (zin && Math.random() < ZIN_NAG) { say(`Ik wil ${ZIN_NAME[zin]}...`); sounds.line('eet'); }
    else { say(LINES[Math.floor(Math.random() * LINES.length)]); sounds.line(Math.random() < 0.5 ? 'eet' : `snack:${snack.id}`, VOICE[snack.id]); }
    burpPending.current = r.taps % BURP_EVERY === 0;
  };

  /** The toast for a golden effect, from the save after it. */
  const goldText = (g: Golden, r: Save, before: number): [string, string] => {
    const [title, line] = GOLDEN_TEXT[g];
    if (g === 'meevaller') return [title, `+${fmt(r.snacks - before)} snacks.`];
    if (g === 'ketting') return [r.chain > 0 ? `${title} Schakel ${r.chain}` : title, r.chain > 0 ? `+${fmt(r.snacks - before)} snacks. Pak de volgende, snel!` : `+${fmt(r.snacks - before)} snacks. De ketting is op.`];
    if (g === 'brand') return [title, `Er is ${fmt(before - r.snacks)} snacks verbrand.`];
    if (g === 'spits') { const b = r.buffs.find((x) => x.k === 'spits'); return [title, b?.b ? `${BUILDING_NAMES[b.b].many} draaien overuren: alles ×${fmt(b.x ?? 1, 1)}.` : 'Koop eerst een gebouw.']; }
    return [title, line];
  };
  const catchGolden = () => {
    const g = nextGolden(view), before = view.snacks, r = act('gold', view.golden);
    if (!r) return;
    if (g === 'maagpijn' || g === 'brand') sounds.burp(); else sounds.horn();
    sounds.line(`gold:${g}`, undefined, true);
    flash(...goldText(g, r, before));
  };
  const shoo = (i: number) => {
    const before = view.snacks, gold = view.gullG[i] ? gullEffect(save.seed, view.popped) : null, r = act('pop', i);
    if (!r) return;
    sounds.squeak();
    sounds.line(gold ? `gold:${gold}` : 'meeuw_weg', undefined, !!gold);
    if (!gold) return flash('Meeuw verjaagd!', `Je krijgt ${fmt(r.snacks - before)} snacks terug.`);
    sounds.horn();
    const [title, line] = goldText(gold, r, before);
    flash(`Gouden meeuw: ${title}`, gold === 'meevaller' ? line : line || 'Je krijgt ook terug wat hij at.');
  };
  const gulls = view.gulls.map((eaten, i) => {
    const back = Math.round(gullBack(view, i) * 100), gold = !!view.gullG[i];
    return (
      <button key={i} className={`gull${gold ? ' gull--gold' : ''}`} style={{ left: `${GULL_SPOTS[i][0]}%`, top: `${GULL_SPOTS[i][1]}%` }}
        aria-label={`Verjaag de ${gold ? 'gouden ' : ''}meeuw: hij heeft ${fmt(eaten)} snacks gegapt en geeft nu ${back}% terug`} onClick={() => shoo(i)}>
        <Meeuw width={wide ? 64 : 52} gold={gold} /><span className="gull__tag">{fmt(eaten, 0, true)}<small>{back}% terug</small></span>
      </button>
    );
  });
  const challenger = !view.duel && view.duelAt > 0 && view.duelAt <= view.t && view.t < view.duelAt + DUEL_WAIT_MS && (
    <div className="challenge" role="group" aria-label="Eetwedstrijd">
      <span><b>{rival} daagt je uit!</b><small>{duelNeed(view)} snacks in een minuut. Win je, dan krijg je {fmt(sps(view) * DUEL_PRIZE, 0, true)}.</small></span>
      <button className="btn btn--yellow" onClick={() => { if (act('duel', view.duelN)) { sounds.horn(); sounds.line('duel_start', undefined, true); } }}>Kom maar op</button>
    </div>
  );
  // Beestjes on the stage: the wasbeer sneaks from the right toward the bakje, the kat lies on Nelson's lap, the ufo hovers.
  const wasP = wasHere(view) ? (view.t - view.wasAt) / WAS_MS : -1;
  // Someone turns up: the rival, a beestje or another meeuw says so (once, when it arrives).
  const comers = { duel: !!challenger, was: wasP >= 0, ufo: ufoHere(view), gulls: view.gulls.length, brei: view.brei.length };
  const comersWas = useRef(comers);
  useEffect(() => {
    const was = comersWas.current;
    comersWas.current = comers;
    if (comers.duel && !was.duel) sounds.line(`rival${view.duelWins % RIVALS.length}:uitdaging`, undefined, true);
    else if (comers.was && !was.was) sounds.line('wasbeer', undefined, true);
    else if (comers.ufo && !was.ufo) sounds.line('ufo', undefined, true);
    else if (comers.gulls > was.gulls) sounds.line('meeuw', undefined, true);
    else if (comers.brei > was.brei) sounds.line('oma_komt', NELSON_NIEUW.oma_komt, true);
  }, [comers.duel, comers.was, comers.ufo, comers.gulls, comers.brei]);
  const chase = (kind: 'wasbeer' | 'ufo') => {
    const before = view.snacks, r = act(kind);
    if (!r) return;
    sounds.squeak();
    if (kind === 'wasbeer' && r.wasHits === 0) sounds.line('wasbeer_weg', undefined, true);
    if (kind === 'wasbeer' && r.wasHits === 0) flash('Wasbeer verjaagd!', `Hij liet ${fmt(r.snacks - before)} snacks vallen. En een frietje.`);
    if (kind === 'ufo' && r.ufoHits === 0) { sounds.horn(); flash('Ufo neergehaald!', `+${fmt(r.snacks - before)} snacks en een ruimtefrikandel voor het Frituurlab.`); }
  };
  const critters = <>
    {wasP >= 0 && (
      <button className="critter wasbeer" style={{ left: `${78 - 58 * wasP}%` }} aria-label={`Wasbeer! Tik hem weg, ${view.wasHits} van ${WAS_HITS}`} onClick={() => chase('wasbeer')}>
        <Wasbeer size={wide ? 84 : 64} /><span className="critter__tag num">{view.wasHits}/{WAS_HITS}</span>
      </button>
    )}
    {katHere(view) && (
      <span className="critter kat" role="img" aria-label={`De kat van de buren ligt op Nelsons schoot: +${KAT_BONUS * 100}% zolang je rustig tikt`}>
        <Kat size={wide ? 84 : 64} /><span className="critter__tag">spint +{KAT_BONUS * 100}%</span>
      </span>
    )}
    {ufoHere(view) && (
      <button className="critter ufo" aria-label={`Ufo! Schiet hem neer, ${view.ufoHits} van ${UFO_HITS}`} onClick={() => chase('ufo')}>
        <Ufo size={wide ? 120 : 92} /><span className="critter__tag num">{view.ufoHits}/{UFO_HITS}</span>
      </button>
    )}
  </>;
  const isBurnt = view.chain === 0 && burnt(save.seed, view.golden, burntOdds(view));
  // Oma-onrust: breiende oma's next to Nelson. Sending one home picks the one who came last (the others are further along).
  const breiLeft = view.brei.length ? Math.min(...view.brei) + BREI_MS - view.t : 0;
  const breiHome = () => {
    const before = view.snacks, r = act('brei', view.brei.length - 1);
    if (!r) return;
    sounds.squeak();
    sounds.line('oma_weg', NELSON_NIEUW.oma_weg, true);
    flash('Oma gaat naar huis', `Ze geeft je ${fmt(r.snacks - before)} snacks, iets uit haar tas voor de koelkast, en fluistert je een geheim recept in. Kijk in je receptenboek!`);
  };
  const bloem = () => { if (act('bloem')) { sounds.horn(); sounds.line('bloemetje', NELSON_NIEUW.bloemetje, true); flash('Bloemetje voor oma', `De oma’s zijn ${duration(KALM_MS)} rustig: de breisters gaan naar huis.`); } };
  const omas = !challenger && view.brei.length > 0 && (
    <div className="challenge challenge--stack" role="group" aria-label="Breiende oma's">
      <span><b>{view.brei.length === 1 ? 'Oma zit te breien' : `${view.brei.length} oma’s zitten te breien`}</b>
        <small>Trui af over {duration(breiLeft)}. Zolang ze breien verbrandt {Math.round(burntOdds(view) * 100)}% van de gouden kroketten.</small></span>
      <button className="btn btn--yellow" onClick={breiHome}>Naar huis</button>
      <button className="btn btn--black" onClick={bloem} aria-label={`Bloemetje voor oma: ${fmt(sps(view) * BLOEM_SEC, 0, true)} snacks`}>Bloemetje</button>
    </div>
  );
  // Kroketstorm: a handful of kroketten at a time rain down; each one tapped is one more of STORM_MAX.
  const storm = active(view, 'storm') && view.stormGot < STORM_MAX && Array.from({ length: Math.min(6, STORM_MAX - view.stormGot) }, (_, i) => {
    const n = view.stormGot + i;
    return (
      <button key={n} className="golden storm-drop" aria-label="Kroket uit de storm: tik!" onClick={() => { if (act('storm')) sounds.squeak(); }}
        style={{ left: `${6 + rnd(save.seed + 7, n) * 80}%`, top: `${6 + rnd(save.seed + 9, n) * 70}%`, animationDelay: `${(i * 0.13).toFixed(2)}s` }}>
        <GoldenKroket width={wide ? 56 : 44} burnt={false} />
      </button>
    );
  });
  // Oud & Nieuw: golden kroketten are oliebollen, and in the first half hour of the year there's fireworks over Nelson.
  const oud = inOudNieuw(view.t), what = oud ? 'oliebol' : 'kroket';
  const golden = view.goldenAt <= view.t && view.t < view.goldenAt + goldMs(view) && (
    <button className="golden" aria-label={isBurnt ? `Verbrande ${what}! Tikken is een gok` : `Gouden ${what}! Tik hem voor een verrassing`} onClick={catchGolden}
      style={{ left: `${8 + rnd(save.seed + 1, view.golden) * 70}%`, top: `${8 + rnd(save.seed + 2, view.golden) * 55}%` }}>
      {groen ? <GoldenSpruitje width={wide ? 72 : 52} /> : oud ? <GoldenOliebol width={wide ? 80 : 58} burnt={isBurnt} /> : <GoldenKroket width={wide ? 96 : 66} burnt={isBurnt} />}
    </button>
  );
  const vuurwerk = inKnal(view.t) && (
    <div className="vuurwerk" aria-hidden>
      {VUURWERK.map(([x, y, c, d], i) => <span key={i} className="vuurwerk__pijl" style={{ left: `${x}%`, top: `${y}%`, color: `var(${c})`, animationDelay: `${d}s` }} />)}
    </div>
  );

  const stage = (
    <Stage canvasRef={canvasRef} vreet={vreet} groen={groen} hands={view.owned.hand ?? 0} plek={view.plek} speech={speech} toast={toast} snackName={(groen ? GROENTE[snack.id] : snack.name).toLowerCase()} golden={<><Gerechten view={view} compact />{vuurwerk}{gulls}{golden}{storm}{critters}{challenger}{omas}</>}
      onTap={(x, y) => eat(x, y)}
      onHold={() => { controller.current?.gape(1400); sounds.burp(); say('*MEGA BOER*'); }}>
      <Bakje snacks={bakje} current={bakje[menu.indexOf(snack)]} zin={zin} zinX={zinNow} left={SNACKS.length - menu.length} onPick={(s) => setPick(menu[bakje.indexOf(s)])} />
    </Stage>
  );
  if (!wide) return <div className="screen">{stage}</div>; // phone: the shop is its own page (Winkel)

  const last = save.ach.at(-1), gain = detoxGain(view);
  return (
    <div className="screen screen--desk">
      <aside className="desk-aside tiles">
        <MiniBoard board={board} myId={myId} onAll={onRanglijst} />
        {last && (
          <button className="cert cert--row" onClick={onOorkondes}>
            <div>
              <span className="seal" aria-hidden />
              <span><small>Laatste oorkonde</small><b>{achievementText(last)[0]}</b>
                <span>Buik nu {Math.round(belly(save) * 100)}% · {save.ach.length} van {ACHIEVEMENTS.length}</span></span>
            </div>
          </button>
        )}
        <button className="dark-card" onClick={onProductie}>
          <span className="token"><Icon name="chart" size={22} stroke={2.2} /></span>
          <span><b>Je productie</b><small>Wat elk gebouw en elke bonus oplevert</small></span>
        </button>
        {(gain > 0 || view.stomachs > 0) && (
          <button className="dark-card dark-card--end" onClick={onDetox}>
            <span className="token">{gain > 0 ? `+${compact(gain)}` : compact(view.stomachs)}</span>
            <span><b>{gain > 0 ? 'Tijd voor een dieet' : 'Je magen'}</b><small>{gain > 0 ? `${fmt(gain)} extra ${gain === 1 ? 'maag' : 'magen'} voor je klaar` : 'Geef ze uit aan voordelen'}</small></span>
          </button>
        )}
      </aside>
      {stage}
      <Winkel view={view} wide act={act} spin={spin} beurs={beurs} flash={flash} />
    </div>
  );
}
