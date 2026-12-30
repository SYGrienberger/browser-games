import {
  DUEL_PRIZE, FEEST_BONUS, FEEST_GOALS, GULL_AT, GULL_BACK, GULL_BACK_MAX, gullEat, KLIK_MS, KLIK_X, klikX, REGEN_MS, REGEN_SEC, TAP_EXTRA, TAP_FULL, VREET_MS, VREET_X,
  active, boostAt, boosts, breakdown, duelNeed, rate, sps, tapValue, type Save,
} from '../../shared/index.ts';
import { BUILDING_NAMES, boostName } from '../data/names';
import { fmt } from '../format';
import type { Board } from '../hooks/useGame';
import { Front } from '../ui/parts';

const pct = (x: number) => `${x >= 0 ? '+' : '−'}${fmt(Math.abs(x) * 100, x !== 0 && Math.abs(x) < 0.1 ? 1 : 0)}%`;
const TAP_RATES = [2, 4, TAP_FULL];

/** Where your snacks come from: each building's share, what each boost adds, and what taps, golden snacks and meeuwen are worth right now. */
export function Productie({ view, board }: { view: Save; board: Board | null }) {
  const base = sps(view), now = rate(view), parts = breakdown(view).sort((a, b) => b[1] - a[1]);
  const extras = boosts(view).filter(([, f]) => f !== 1);
  const unboosted = extras.reduce((x, [, f]) => x / f, base);
  const vreet = active(view, 'vreet'), eaten = gullEat(view) * view.gulls.length;
  // A tap at full value, without a Klikgekte running, as a share of production.
  const tap = tapValue(view) / (active(view, 'klik') ? klikX(view) : 1);
  const perTaps = (n: number) => (Math.min(n, TAP_FULL) + Math.max(0, n - TAP_FULL) * TAP_EXTRA) * tap;
  const klik = (KLIK_MS / 1000) * TAP_FULL * tap * KLIK_X;
  const gold = board?.week.gold ?? null, goals = FEEST_GOALS.filter((g) => (gold ?? 0) >= g).length, next = FEEST_GOALS[goals];

  return (
    <div className="screen">
      <Front title="PRODUCTIE" aside={<span className="num">{fmt(now, 1)}/s</span>} vreet={vreet} />
      <div className="screen__body screen__body--narrow tiles">
        <section className="gain" aria-labelledby="p-som">
          <div className="gain__head"><h2 id="p-som">Zo kom je aan {fmt(now, 1)} per seconde</h2></div>
          <dl className="facts">
            <dt>Je gebouwen</dt><dd>{fmt(unboosted, 1)}/s</dd>
            {extras.map(([id, f]) => <Fact key={id} label={boostName(id)} value={`${pct(f - 1)} · ×${fmt(f, 2)}`} />)}
            {boostAt(view) !== 1 && <Fact label={vreet ? 'Vreetbui en andere effecten' : 'Gouden kroket-effecten'} value={`×${fmt(boostAt(view), 2)}`} />}
            {eaten > 0 && <Fact label={`${view.gulls.length} ${view.gulls.length === 1 ? 'meeuw eet' : 'meeuwen eten'} mee`} value={pct(-eaten)} />}
            <dt><b>Nu</b></dt><dd><b>{fmt(now, 1)}/s</b></dd>
          </dl>
        </section>

        <section className="card" aria-labelledby="p-gebouw">
          <h2 id="p-gebouw">Per gebouw</h2>
          {parts.length ? (
            <ul className="shares">
              {parts.map(([id, v]) => (
                <li key={id}>
                  <span className="shares__name">{BUILDING_NAMES[id].many}</span>
                  <span className="shares__bar" aria-hidden><span style={{ width: `${(v / base) * 100}%` }} /></span>
                  <span className="num">{fmt((v / base) * 100, 1)}%</span>
                </li>
              ))}
            </ul>
          ) : <p>Nog niks gekocht. Tik op Nelson en koop je eerste helpende hand.</p>}
          <p>Elke upgrade in de winkel laat zien hoeveel procent hij er nu bij doet.</p>
        </section>

        <section className="card" aria-labelledby="p-tik">
          <h2 id="p-tik">Tikken</h2>
          <p>Een tik is nu {fmt(tap, 1)} snacks waard. Tot {TAP_FULL} tikken per seconde tellen vol, daarboven telt een tik voor een kwart: rustig doortikken loont, rammen nauwelijks.</p>
          <dl className="facts">
            {TAP_RATES.map((n) => <Fact key={n} label={`${n} tikken per seconde`} value={`${fmt(perTaps(n), 1)}/s · ${pct(base ? perTaps(n) / base : 0)}`} />)}
          </dl>
          {eaten > 0 && <p>Meeuwen eten ook van je tikken mee: met {view.gulls.length} op de muur is elke tik {fmt(eaten * 100)}% minder waard.</p>}
        </section>

        <section className="card" aria-labelledby="p-goud">
          <h2 id="p-goud">Gouden kroket, nu waard</h2>
          <dl className="facts">
            <Fact label={`Vreetbui (${VREET_MS / 1000} s alles ×${VREET_X})`} value={`+${fmt(base * (VREET_X - 1) * (VREET_MS / 1000), 0, true)}`} />
            <Fact label="Meevaller" value={`+${fmt(Math.min(view.snacks * 0.15, base * 900) + 13, 0, true)}`} />
            <Fact label={`Klikgekte (${TAP_FULL} tikken/s)`} value={`+${fmt(klik, 0, true)}`} />
            <Fact label={`Snackregen (${TAP_FULL} tikken/s)`} value={`+${fmt((REGEN_MS / 1000) * TAP_FULL * REGEN_SEC * base, 0, true)}`} />
            <Fact label="Spits (je beste gebouw)" value="×1 + aantal/10" />
          </dl>
          <p>Vang je een Klikgekte tijdens een Vreetbui, dan tellen ze allebei: een combo. Een gouden meeuw geeft je zo'n tweede kans. Een verbrande (donkere) kroket is een gok: soms Vreetkoorts (×666), soms maagpijn of een brandje.</p>
        </section>

        {view.allTime >= GULL_AT && (
          <section className="card" aria-labelledby="p-meeuw">
            <h2 id="p-meeuw">Meeuwen</h2>
            <p>
              Elke meeuw eet {fmt(gullEat(view) * 100)}% van je productie. Verjaag je hem, dan krijg je {fmt(GULL_BACK * 100)}% terug van wat hij at,
              oplopend tot {fmt(GULL_BACK_MAX * 100)}% als hij een uur blijft zitten. Laten zitten loont dus als je weg bent; als je tikt kost
              een meeuw je meer. Een gouden meeuw geeft bij het wegjagen ook een gouden kroket.
            </p>
          </section>
        )}

        {view.duelAt > 0 && (
          <section className="card" aria-labelledby="p-duel">
            <h2 id="p-duel">Eetwedstrijd</h2>
            <dl className="facts">
              <Fact label="Gewonnen" value={String(view.duelWins)} />
              <Fact label="Volgende uitdager wil" value={`${duelNeed(view)} snacks in een minuut`} />
              <Fact label="Prijs nu" value={`+${fmt(base * DUEL_PRIZE, 0, true)}`} />
            </dl>
          </section>
        )}

        <section className="card" aria-labelledby="p-feest">
          <h2 id="p-feest">Feestweek</h2>
          {gold === null ? <p>Zonder verbinding met de ranglijst tellen we niet mee.</p> : (
            <>
              <p>
                Samen dit seizoen {gold} gouden kroketten gevangen.{' '}
                {next ? `Bij ${next} krijgt iedereen tot de finale ${pct(FEEST_BONUS)} productie erbij.` : 'Alle doelen gehaald!'}
              </p>
              <ul className="shares">
                {FEEST_GOALS.map((g) => (
                  <li key={g}>
                    <span className="shares__name">{g} kroketten</span>
                    <span className="shares__bar" aria-hidden><span style={{ width: `${Math.min(1, gold / g) * 100}%` }} /></span>
                    <span className="num">{pct(FEEST_BONUS)}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

const Fact = ({ label, value }: { label: string; value: string }) => <><dt>{label}</dt><dd>{value}</dd></>;
