import { useEffect, useRef, useState } from 'react';
import { RARITIES, UPGRADES, rarity, runOf, MEDAL_TOP, DUEL_WAIT_MS, inFinale, inKnal, inOudNieuw, oudNieuwSpan, seasonOf, FORTUNE_MAX, GOODS, LUCK_MS, active, beursLevel, burnt, burntOdds, eaten, goldMs, inGroen, missieKlaar, TOCHT, katHere, molHere, nextGolden, ufoHere, wasHere, MARKET_STEPS, rate, reincGain, tapValue, geloofAt, GELOOF_MAX, hatched, sausSoort } from '../shared/index.ts';
import { fmt } from './format';
import { sounds } from './audio/SoundEngine';
import { NELSON_NIEUW } from './audio/stem';
import { Begrafenis, type Death } from './components/Begrafenis';
import { Bon } from './components/Bon';
import { THINGS, age, heaviest, kilos, weighs } from './data/leven';
import { Nav } from './components/Nav';
import { upgradesToBuy } from './components/Shop';
import { HIGH, LOW, flopNow } from './components/Beurs';
import { PatchNotes } from './components/PatchNotes';
import { Strip } from './components/Strip';
import { SeizoenPopup } from './components/Seizoen';
import { Top } from './components/Top';
import { Welcome } from './components/Welcome';
import { RARITY_TEXT, SAUS_TEXT, upgradeText, GOLDEN_TEXT, GOOD_NAMES, INGR_TEXT, achievementText } from './data/names';
import { LATEST } from './data/notes';
import { TOCHT_TEXT } from './data/tocht';
import { useAnnouncer } from './hooks/useAnnouncer';
import { useGame } from './hooks/useGame';
import { usePersisted } from './hooks/usePersisted';
import { useProfile } from './hooks/useProfile';
import { useScreen } from './hooks/useScreen';
import { useTabTitle } from './hooks/useTabTitle';
import { useWide } from './hooks/useWide';
import { Detox } from './screens/Detox';
import { Keuken } from './screens/Keuken';
import { Tempel } from './screens/Tempel';
import { Snackvontuur } from './screens/Snackvontuur';
import { Meer } from './screens/Meer';
import { Oorkondes } from './screens/Oorkondes';
import { Productie } from './screens/Productie';
import { Uitleg } from './screens/Uitleg';
import { Ranglijst } from './screens/Ranglijst';
import { Snackbar } from './screens/Snackbar';
import { Winkel } from './screens/Winkel';

// Site and API are one Worker, so the API is always on the same address.
const API_URL = location.origin;

export function App() {
  const wide = useWide();
  const [hashScreen, go] = useScreen();
  const screen = wide && hashScreen === 'winkel' ? 'snackbar' : hashScreen; // desktop: the shop is the right column of the snackbar
  const profile = useProfile();
  const [welcome, setWelcome] = useState(!profile.name); // first visit: ask for a name for the leaderboard
  const [away, setAway] = useState<{ earned: number; ms: number } | null>(null);
  const [sound, setSound] = usePersisted('nelson:sound', true);
  const [voice, setVoice] = usePersisted('nelson:voice', true);
  const [buzz, setBuzz] = usePersisted('nelson:buzz', false);
  sounds.muted = !sound;
  sounds.voice = voice;
  const { speech, toast, say, flash } = useAnnouncer();
  const game = useGame(API_URL, profile, (earned, ms) => { if (earned >= 1) setAway({ earned, ms }); });
  const { save, view, act } = game;
  const beursApi = { market: game.market, trade: game.trade, refresh: game.refreshMarket };
  // Patch notes: once after an update for players who played before; new players start at the latest.
  const [notesSeen, setNotesSeen] = usePersisted('nelson:notes', 0);
  const [notes, setNotes] = useState<number | null>(null);
  useEffect(() => {
    if (notesSeen >= LATEST) return;
    if (save.allTime > 0) setNotes(notesSeen); else setNotesSeen(LATEST);
  }, []); // once, on load

  // Seizoensfinale: once a season everyone gets a pop-up with the clock and what happens then; after that the clock is on the ranglijst.
  const [finaleSeen, setFinaleSeen] = usePersisted('nelson:finale', -1);
  const finale = finaleSeen < seasonOf(view.t);
  // The last hour before it: say so once, when it starts (golden kroketten come twice as often).
  const lastHour = useRef(inFinale(view.t));
  useEffect(() => {
    if (inFinale(view.t) && !lastHour.current) sounds.line('finale', undefined, true);
    if (inFinale(view.t) && !lastHour.current) flash('Het laatste uur!', 'Tot de seizoensfinale komen er dubbel zoveel gouden kroketten.');
    lastHour.current = inFinale(view.t);
  }, [inFinale(view.t), flash]);
  // Oud & Nieuw: say so once when it starts (or on the first visit during it), and again at the jaarwisseling.
  const [oudSeen, setOudSeen] = usePersisted('nelson:oudnieuw', 0);
  const oudStart = oudNieuwSpan(view.t)[0], knal = inKnal(view.t), knalWas = useRef(knal);
  useEffect(() => {
    if (!inOudNieuw(view.t) || oudSeen >= oudStart) return;
    setOudSeen(oudStart);
    flash('Oud & Nieuw!', 'Tot en met 1 januari zijn gouden kroketten oliebollen, en ze komen vaker. Bij Upgrades liggen oliebollen en appelflappen.');
  }, [inOudNieuw(view.t), oudStart]);
  useEffect(() => {
    if (knal && !knalWas.current) flash('Gelukkig nieuwjaar!', 'Een halfuur lang komen er vier keer zoveel gouden oliebollen.');
    knalWas.current = knal;
  }, [knal, flash]);

  // A new season: the worker rolled the save over, so say what you finished and what you get.
  const seasonSeen = useRef(save.seizoen);
  useEffect(() => {
    if (save.seizoen > seasonSeen.current) {
      sounds.line('seizoen', undefined, true);
      flash('Nieuw seizoen!', save.erfenis > 0 ? `${save.erfRang ? `Je eindigde als nummer ${save.erfRang}. ` : ''}Omdat je meedeed: +${Math.round(save.erfenis * 100)}% productie dit seizoen.${save.erfRang >= 1 && save.erfRang <= MEDAL_TOP ? ' En een medaille voor je Oorkondes!' : ''}` : 'We beginnen opnieuw. Veel eetplezier!');
    }
    seasonSeen.current = save.seizoen;
  }, [save.seizoen, save.erfenis, save.erfRang, flash]);

  // New oorkondes: announce the latest (not the ones already there when the page loaded).
  const achSeen = useRef(save.ach.length);
  useEffect(() => {
    const n = save.ach.length - achSeen.current;
    if (n > 0) flash(n === 1 ? 'Nieuwe oorkonde!' : `${n} nieuwe oorkondes!`, n === 1 ? achievementText(save.ach[save.ach.length - 1])[0] : 'Bekijk ze bij Oorkondes.');
    achSeen.current = save.ach.length;
  }, [save.ach, flash]);

  // New ingredients in the Koelkast that you didn't buy (a drop): say which (not the ones there when the page loaded),
  // and put a dot on the Keuken until you look.
  const kastSeen = useRef(save.kast);
  const [kastNew, setKastNew] = useState(false);
  useEffect(() => { if (screen === 'keuken') setKastNew(false); }, [screen]);
  useEffect(() => {
    const was = kastSeen.current, got = save.kast.length > was.length ? save.kast.length - 1 : -1; // drops go at the end
    kastSeen.current = save.kast;
    if (got < 0 || screen === 'keuken' || screen === 'snackvontuur') return; // in the Keuken you see it land (buying isn't news); a klus says what it paid
    setKastNew(true);
    const name = INGR_TEXT[save.kast[got][0]] ?? save.kast[got][0];
    // A golden kroket or meeuw just put up its own toast: add the ingredient to it instead of replacing it.
    if (toast) flash(toast.title, `${toast.body ? `${toast.body} ` : ''}En ${name.toLowerCase()} voor je koelkast!`);
    else flash(`+1 ${name.toLowerCase()}`, 'In je koelkast, in de Keuken.');
  }, [save.kast, flash]);

  // Reïncarnatie: the funeral after it, and a toast each time Nelson outweighs the next thing in THINGS.
  const [death, setDeath] = useState<Death | null>(null);
  const weightSeen = useRef(heaviest(eaten(save)));
  useEffect(() => {
    const i = heaviest(eaten(save));
    if (i > weightSeen.current) flash(`Nelson weegt nu zoveel als ${THINGS[i][1]}!`, `${fmt(kilos(eaten(save)))} kilo. Zo haalt hij de ${age(eaten(save)) + 1} niet, maar hij heeft nog trek.`);
    weightSeen.current = i;
  }, [save.allTime, save.reincAt, flash]);

  // Beestjes that happen to you: the wasbeer got away with snacks, the ufo took buildings, the kat came or ran off.
  const seenRec = useRef({ gestolen: save.rec.gestolen ?? 0, ontvoerd: save.rec.ontvoerd ?? 0, kat: katHere(save), katOff: save.katOff });
  useEffect(() => {
    const was = seenRec.current, now = { gestolen: save.rec.gestolen ?? 0, ontvoerd: save.rec.ontvoerd ?? 0, kat: katHere(view), katOff: save.katOff };
    if (now.gestolen > was.gestolen) flash('De wasbeer was je te snel af!', `Hij nam ${fmt(now.gestolen - was.gestolen)} snacks mee.`);
    else if (now.ontvoerd > was.ontvoerd) flash('De ufo nam gebouwen mee!', `${now.ontvoerd - was.ontvoerd} van je goedkoopste gebouwen zijn naar de Groenteverse.`);
    else if (now.katOff && now.katOff !== was.katOff) { sounds.line('kat_weg', undefined, true); flash('De kat schrok!', 'Je tikte te wild. Rustig tikken, dan blijft hij de volgende keer liggen.'); }
    else if (now.kat && !was.kat) { sounds.line('kat', undefined, true); flash('De kat van de buren', 'Hij ligt op Nelsons schoot en spint: +10% zolang je rustig tikt.'); }
    seenRec.current = now;
  }, [save.rec, save.katOff, katHere(view), flash]);

  // Zeldzaamheid: say so once when a zeldzaam, episch or legendarisch building upgrade shows up in the shop this run.
  const lucky = UPGRADES.filter((u) => !view.ups.includes(u.id) && (rarity(view, u.id) ?? 0) > 0 && u.unlock(view)).map((u) => `${runOf(view)}:${u.id}`);
  const luckySeen = useRef(new Set(lucky));
  useEffect(() => {
    const id = lucky.find((k) => !luckySeen.current.has(k));
    lucky.forEach((k) => luckySeen.current.add(k));
    if (!id) return;
    const u = UPGRADES.find((x) => x.id === id.split(':').slice(1).join(':'))!, t = upgradeText(u, view);
    flash(`${RARITY_TEXT[t.rarity!]}! ${t.name}`, `${t.desc}. Hij ligt in de winkel, maar duurder dan normaal.`);
    if (RARITIES[rarity(view, u.id)!][0] === 'legendarisch') sounds.horn();
  }, [lucky.join()]);

  // Gouden saus: a dubbele klodder or a gouden emmer gets a toast (a plain one just counts up in the Automatiek).
  const sausSeen = useRef(view.sausN);
  useEffect(() => {
    const was = sausSeen.current;
    sausSeen.current = view.sausN;
    if (view.sausN <= was) return;
    const best = Array.from({ length: view.sausN - was }, (_, k) => sausSoort(view.seed, was + k)).sort((a, b) => b[1] - a[1])[0];
    if (best[0] !== 'gewoon') { sounds.horn(); flash(SAUS_TEXT[best[0]][0], `${SAUS_TEXT[best[0]][1]}: +${best[1]} gouden saus.`); }
  }, [view.sausN, flash]);

  // Snackvontuur: say so once when the stop Nelson is at is done (not when it already was on load).
  const klaar = TOCHT.filter((m) => missieKlaar(view, m)).map((m) => m.id), klaarSeen = useRef(klaar);
  useEffect(() => {
    const id = klaar.find((x) => !klaarSeen.current.includes(x));
    klaarSeen.current = klaar;
    if (id) flash(`${TOCHT_TEXT[id][0]}: gehaald!`, TOCHT.find((m) => m.id === id)!.klus ? 'Haal je ingrediënten op bij Snackvontuur (Meer).' : 'Haal je souvenir op bij Snackvontuur (Meer).');
  }, [klaar.join(), flash]);

  // Voices for things that turn up anywhere: a relikwie, a Feestweek goal, the dragon's egg hatching, moles, the Dieet screen.
  const voiced = { relics: save.relics.length, feest: save.feest, ei: hatched(save), mol: molHere(view), dieet: screen === 'detox' };
  const voicedWas = useRef(voiced);
  useEffect(() => {
    const was = voicedWas.current;
    voicedWas.current = voiced;
    if (voiced.relics > was.relics) sounds.line('relikwie', undefined, true);
    else if (voiced.feest > was.feest) sounds.line('feest', undefined, true);
    else if (voiced.ei && !was.ei) sounds.line('draak_ei', undefined, true);
    else if (voiced.mol && !was.mol) sounds.line('mol', undefined, true);
    else if (voiced.dieet && !was.dieet) sounds.line('dieet');
  }, [voiced.relics, voiced.feest, voiced.ei, voiced.mol, voiced.dieet]);

  // Gouden handen (a Levens perk): good golden kroketten are caught by themselves, while the page is open.
  useEffect(() => {
    if (!view.lperks.includes('gouden') || document.hidden || view.goldenAt > view.t || view.t >= view.goldenAt + goldMs(view) || (view.chain === 0 && burnt(view.seed, view.golden, burntOdds(view)))) return;
    const g = nextGolden(view);
    if (act('gold', view.golden)) { sounds.horn(); sounds.line(`gold:${g}`, undefined, true); flash(`Gouden handen: ${GOLDEN_TEXT[g][0]}`, GOLDEN_TEXT[g][1] || 'Pak de volgende!'); }
  }, [view.t >= view.goldenAt, view.golden]);

  const invite = async () => {
    try {
      if (navigator.share) await navigator.share({ title: 'Geef Nelson een snack', text: 'Hoeveel snacks krijg jij in Nelson?', url: location.origin });
      else { await navigator.clipboard.writeText(location.origin); flash('Link gekopieerd!', 'Stuur hem naar je vrienden.'); }
    } catch { /* share sheet dismissed */ }
  };

  // In the tab title while you're on another tab (emoji only here: the title is outside the snackbar UI).
  // Something at Nelson that needs you there now: in the tab title, and on a phone as a pill on the other pages.
  const event: [string, string] | null = ufoHere(view) ? ['🛸', 'Een ufo boven Nelson!']
    : wasHere(view) ? ['🦝', 'Een wasbeer sluipt naar je bakje!']
    : inGroen(view) ? ['🥦', 'Nelson is in de Groenteverse!']
    : view.goldenAt <= view.t && view.t < view.goldenAt + goldMs(view) ? ['🥇', 'Gouden kroket!']
    : view.duel ? ['🍴', 'Eetwedstrijd bezig!']
    : view.duelAt && view.duelAt <= view.t && view.t < view.duelAt + DUEL_WAIT_MS ? ['🍴', 'Je wordt uitgedaagd!']
    : active(view, 'klik') ? ['👆', 'Klikgekte: tikken ×777!']
    : view.luckAt && view.luckAt <= view.t && view.t < view.luckAt + LUCK_MS ? ['🥠', 'Gelukskoekje!']
    : null;
  // Beurs: a good you have is dear (sell?), or any good is cheap (buy?). Checked on the 10-minute price steps' scale.
  // A good that's failliet is out: its price sits at the bottom until midnight, and that's no tip.
  const flop = flopNow(game.market, view.t);
  const beurs = beursLevel(view) && game.market ? GOODS.map((g, i) => ({ g, p: game.market!.prices[i][MARKET_STEPS], mine: !!view.beurs[g]?.[0] })).filter((x) => x.g !== flop) : [];
  const dear = beurs.filter((x) => x.mine && x.p >= HIGH).sort((a, b) => b.p - a.p)[0], cheap = beurs.filter((x) => x.p <= LOW).sort((a, b) => a.p - b.p)[0];
  const signal = dear ? `${GOOD_NAMES[dear.g]} op ${Math.round(dear.p * 100)}: verkopen?` : cheap ? `${GOOD_NAMES[cheap.g]} op ${Math.round(cheap.p * 100)}: inslaan?` : null;
  // Say it once when a good crosses into dear or cheap (not for what was already so when the page loaded).
  const bands = useRef<Record<string, string> | null>(null);
  useEffect(() => {
    if (!beurs.length) return; // no market (yet): keep what we knew, so it doesn't all count as new when it's back
    const now = Object.fromEntries(beurs.map((x) => [x.g, x.p >= HIGH ? (x.mine ? 'duur' : '') : x.p <= LOW ? 'goedkoop' : '']));
    const was = bands.current;
    bands.current = now;
    if (!was) return;
    const g = Object.keys(now).find((k) => now[k] && now[k] !== was[k]);
    if (g) flash(now[g] === 'duur' ? `${GOOD_NAMES[g]} op een hoge koers!` : `${GOOD_NAMES[g]} spotgoedkoop`, now[g] === 'duur' ? 'Goed moment om te verkopen.' : 'Goed moment om in te slaan.');
  });
  // Failliet: say it once (per flop, also across reloads), and only to who's on the beurs.
  useEffect(() => {
    const f = game.market?.flop;
    if (!flop || !f || !beursLevel(view)) return;
    const key = `${f.good}:${f.at}`;
    try { if (localStorage.getItem('nelson:flop') === key) return; localStorage.setItem('nelson:flop', key); } catch { /* no storage: say it this once */ }
    flash(`${GOOD_NAMES[flop]} is failliet!`, view.beurs[flop]?.[0] ? 'Verkoop wat je hebt voor middernacht, daarna is het niets meer waard.' : 'Nelson is hem zat. Hij staat niet meer in de beurs.');
  }, [flop]); // eslint-disable-line react-hooks/exhaustive-deps
  useTabTitle(event ? `${event[0]} ${event[1]}` : molHere(view) ? '🕳️ Mollen in je moestuin!' : dear ? `📈 ${signal}` : view.gulls.length >= 5 ? '🐦 Meeuwen op de muur!' : null);
  const [shopTab, setShopTab] = useState<'auto' | 'beurs'>('auto'); // 'beurs' only for the visit a beurs pill opened
  useEffect(() => { if (screen !== 'winkel') setShopTab('auto'); }, [screen]);
  const beursPill = !wide && !event && signal && screen !== 'winkel' && screen !== 'snackbar'; // not over Nelson's bakje
  const molPill = !wide && !event && molHere(view) && screen !== 'keuken';
  // Opening the ranglijst fetches a fresh board and your rank (at most one checkpoint per 5s anyway).
  useEffect(() => { if (screen === 'ranglijst') void game.sync(true); }, [screen]); // eslint-free: game.sync is stable per API
  const myId = game.exportCode()?.split('.')[0];
  const vreet = active(view, 'vreet');
  const top = (
    <Top snacks={view.snacks} perSecond={rate(view)} perTap={tapValue(view)} world={game.board?.world ?? null} vreet={vreet}
      compact={wide && screen !== 'snackbar'} nav={wide ? <Nav screen={screen} go={go} top /> : undefined} />
  );

  return (
    <div className={`app${!wide && ((screen !== 'snackbar' && event) || beursPill || molPill) ? ' app--event' : ''}`}>
      {(wide || screen === 'snackbar' || screen === 'winkel') && top}
      {screen === 'snackbar' && <Strip view={view} onLuck={() => {
        const before = view.snacks, r = act('geluk', view.luckN);
        if (!r) return;
        sounds.horn();
        flash('Gelukskoekje!', r.fortunes > view.fortunes ? `+1% productie, voor altijd (${r.fortunes} van ${FORTUNE_MAX}).` : `+${fmt(r.snacks - before)} snacks.`);
      }} />}
      {screen === 'snackbar' && (
        <Snackbar save={save} view={view} wide={wide} board={game.board} myId={myId} speech={speech} toast={toast} buzz={buzz}
          act={act} spin={game.spin} beurs={beursApi} tap={game.tap} say={say} flash={flash}
          onRanglijst={() => go('ranglijst')} onOorkondes={() => go('oorkondes')} onDetox={() => go('detox')} onProductie={() => go('productie')} />
      )}
      {screen === 'winkel' && <div className="screen"><Winkel view={view} wide={false} act={act} spin={game.spin} beurs={beursApi} flash={flash} tab0={shopTab} /></div>}
      {screen === 'ranglijst' && <Ranglijst board={game.board} offline={game.offline} myId={myId} me={profile} wide={wide} onInvite={invite} />}
      {screen === 'oorkondes' && <Oorkondes save={save} />}
      {screen === 'meer' && (
        <Meer view={view} profile={profile} code={game.exportCode()} offline={game.offline} onImport={game.importCode} onProductie={() => go('productie')} onUitleg={() => go('uitleg')} onSnackvontuur={() => go('snackvontuur')} onTempel={wide ? () => go('tempel') : undefined} onDetox={wide ? () => go('detox') : undefined} onRanglijst={wide ? undefined : () => go('ranglijst')} onOorkondes={wide ? undefined : () => go('oorkondes')} onNotes={() => setNotes(0)}
          settings={{ sound, voice, buzz, set: (k, on) => ({ sound: setSound, voice: setVoice, buzz: setBuzz })[k](on) }} />
      )}
      {screen === 'productie' && <Productie view={view} board={game.board} />}
      {screen === 'uitleg' && <Uitleg onProductie={() => go('productie')} />}
      {screen === 'keuken' && <Keuken view={view} act={act} flash={flash} />}
      {screen === 'tempel' && <Tempel view={view} act={act} flash={flash} />}
      {screen === 'snackvontuur' && <Snackvontuur view={view} act={act} flash={flash} />}
      {screen === 'detox' && (
        <Detox view={view} onBack={() => go(wide ? 'meer' : 'snackbar')} onPerk={(id) => act('perk', id) && sounds.squeak()} onLperk={(id) => act('lperk', id) && sounds.horn()} onRefund={(kind, id) => act('terug', kind, id) && sounds.squeak()} onVast={(k, id) => act('vast', k, id)} onErf={(id) => act('erf', id) && (id ? sounds.horn() : sounds.squeak())}
          onDetox={(ch) => { if (ch ? act('detox', ch) : act('detox')) { sounds.horn(); sounds.line('dieet_klaar', undefined, true); go('snackbar'); say('Ik voel me herboren!'); } }}
          onReinc={(lijf) => {
            const life = eaten(view), d: Death = { age: age(life), kg: kilos(life), weighs: weighs(life), gain: reincGain(view), n: view.reincs };
            if (!(lijf ? act('reinc', lijf) : act('reinc'))) return;
            sounds.burp();
            sounds.line('reinc', undefined, true);
            setDeath(d);
          }} />
      )}
      {screen !== 'snackbar' && toast && <div className="toast toast--page" role="status"><span><b>{toast.title}</b>{toast.body && <span>{toast.body}</span>}</span></div>}
      {!wide && screen !== 'snackbar' && event && (
        <button className="event-pill" onClick={() => go('snackbar')}><b>{event[1]}</b><span>Naar Nelson</span></button>
      )}
      {molPill && (
        <button className="event-pill" onClick={() => go('keuken')}><b>Mollen in je moestuin!</b><span>Naar de Keuken</span></button>
      )}
      {!molPill && beursPill && (
        <button className="event-pill" onClick={() => { setShopTab('beurs'); go('winkel'); }}><b>{signal}</b><span>Naar de beurs</span></button>
      )}
      {!wide && <Nav screen={screen} go={go} badge={upgradesToBuy(view)} templeShut={view.reincs === 0}
        ready={[...(kastNew ? ['keuken' as const] : []), ...(reincGain(view) > 0 ? ['detox' as const] : []), ...(view.reincs > 0 && geloofAt(view) >= GELOOF_MAX ? ['tempel' as const] : [])]} />}
      {away && <Bon earned={away.earned} awayMs={away.ms} view={view} rank={game.board?.rank ?? null} onClose={() => { setAway(null); sounds.line('welkom', undefined, true); }} onRanglijst={() => go('ranglijst')} />}
      {death && <Begrafenis death={death} onClose={() => { setDeath(null); go('snackbar'); say('Waar ben ik? Ik heb trek.'); if (view.lijf) sounds.line(`lijf:${view.lijf}`, NELSON_NIEUW[`lijf:${view.lijf}`], true); else sounds.line('herboren', undefined, true); }} />}
      {finale && !welcome && !away && notes === null && !death && (
        <SeizoenPopup onRanglijst={() => { setFinaleSeen(seasonOf(view.t)); go('ranglijst'); }} onClose={() => setFinaleSeen(seasonOf(view.t))} />
      )}
      {notes !== null && !welcome && !away && <PatchNotes since={notes} onClose={() => { setNotesSeen(LATEST); setNotes(null); }} />}
      {welcome && !away && <Welcome profile={profile} onDone={() => { setWelcome(false); void game.sync(); }} />}
    </div>
  );
}
