import { useState } from 'react';
import { FEEST_BONUS, FEEST_GOALS, KAMPIOEN_BONUS, MEDAL_TOP, type TopRow } from '../../shared/index.ts';
import { Icon } from '../ui/Icon';
import { compact, fmt } from '../format';
import type { Board } from '../hooks/useGame';
import { Avatar, Front, Segmented } from '../ui/parts';
import { Medal, SeizoenNote } from '../components/Seizoen';

const magen = (n: number) => `${compact(n)} ${n === 1 ? 'maag' : 'magen'}`;
const ago = (at: number) => { const m = Math.floor((Date.now() - at) / 60_000); return m < 1 ? 'net bijgewerkt' : `bijgewerkt ${m} min geleden`; };

function Row({ row: [id, name, av, all, sps, stomachs, , medal = 0, levens = 0], rank, me, champ }: { row: TopRow; rank: number; me: boolean; champ?: boolean }) {
  return (
    <li aria-current={me || undefined}>
      <span className={`board__rank is-${rank}`}>{rank}</span>
      <span className="board__who">
        <Avatar name={name} av={av} id={id} />
        <span><b>{me ? 'Jij' : name}{medal > 0 && <Medal rank={medal} />}{champ && <span className="crown" role="img" aria-label="koning van de week"><Icon name="kroon" size={14} stroke={2.2} /></span>}</b><small>{fmt(sps, 1)}/s · {magen(stomachs ?? 0)}{levens > 0 && <> · <span className="board__reinc">{levens === 1 ? '1 leven' : `${fmt(levens)} levens`}</span></>}</small></span>
      </span>
      <span className="board__score">{fmt(all, 0, true)}</span>
    </li>
  );
}

/** "Nog 2,8 mld tot je Daan inhaalt" when you're in the top and not first. */
function chase(top: TopRow[], myId?: string) {
  const i = top.findIndex((r) => r[0] === myId);
  return i > 0 ? `Nog ${fmt(top[i - 1][3] - top[i][3], 0, true)} tot je ${top[i - 1][1]} inhaalt.` : '';
}
/** Feestweek: "Samen 140 gouden kroketten: iedereen +5%. Bij 300 nog eens +5%." */
function feest(gold: number) {
  const reached = FEEST_GOALS.filter((g) => gold >= g).length, next = FEEST_GOALS[reached], bonus = Math.round(FEEST_BONUS * 100);
  const now = reached ? `iedereen +${reached * bonus}% productie tot vrijdag 20:00` : 'nog geen feest';
  return `Feestweek: deze week samen ${gold} gouden kroketten gevangen, ${now}.${next ? ` Bij ${next} nog eens +${bonus}%.` : ''}`;
}
const until = (ms: number) => { const h = Math.max(0, Math.floor(ms / 3600_000)), m = Math.max(0, Math.floor(ms / 60_000) % 60); return h >= 24 ? `${Math.floor(h / 24)} d ${h % 24} u` : `${h} u ${m} min`; };
/** Vrijdagfinale: who's koning and how long until the next deadline. */
function finale(board: Board, myId?: string) {
  if (!board.champ) return 'Vrijdag 20:00 wordt wie die week het meest at koning.'; // older worker, mid-deploy
  const { id } = board.champ, name = board.champ.name || board.top.find((r) => r[0] === id)?.[1], bonus = Math.round(KAMPIOEN_BONUS * 100);
  const now = id && (id === myId || name) ? `${id === myId ? 'Jij bent' : `${name} is`} koning van de week: +${bonus}% productie tot vrijdag. ` : '';
  return `${now}Vrijdag 20:00 wordt wie deze week het meest at koning: een week lang +${bonus}% productie. Nog ${until(board.champ.next - Date.now())}.`;
}

interface Props { board: Board | null; offline: boolean; myId?: string; me: { name: string; av: string }; wide: boolean; onInvite: () => void }

/** Top 50 by this season's snacks or by everyone's best season, with you highlighted (or added below when you're further down). */
export function Ranglijst({ board, offline, myId, me, wide, onInvite }: Props) {
  const [when, setWhen] = useState<'all' | 'seizoen' | 'week' | 'fame'>('seizoen');
  const meta = board ? <>Samen gegeten <b className="display-font">{fmt(board.world)}</b></> : offline ? 'Even geen verbinding, we proberen het zo opnieuw' : 'Ranglijst laden…';
  const tabs = <Segmented label="Welke ranglijst" value={when} onChange={setWhen} options={[['seizoen', 'Seizoen'], ['week', 'Week'], ['all', 'All-Time-Highs'], ['fame', 'Hall of Fame']]} />;
  const top = board && when !== 'fame' ? (when === 'seizoen' ? board.top : when === 'week' ? board.koning?.top ?? [] : board.ever?.top ?? []) : [];
  const rank = when === 'seizoen' ? board?.rank : when === 'week' ? board?.koning?.rank : board?.ever?.rank;
  const half = wide ? Math.ceil(top.length / 2) : Infinity;
  const list = board && when === 'fame' ? <HallOfFame fame={board.fame} myId={myId} onInvite={onInvite} /> : board && (
    <div className="board grooves">
      {/* What this season is played for comes first, not under 50 rows */}
      {when === 'week' && (
        <div className="board__foot board__intro">
          <span className="finale"><Icon name="kroon" size={18} />{finale(board, myId)}</span>
        </div>
      )}
      {when === 'seizoen' && (
        <div className="board__foot board__intro">
          <SeizoenNote />
          <span>{feest(board.week.gold ?? 0)}</span>
          <span className="finale"><Icon name="kroon" size={18} />{finale(board, myId)}</span>
        </div>
      )}
      {!wide && <div className="board__head"><span>#</span><span>Wie</span><span>{when === 'seizoen' ? 'Dit seizoen' : when === 'week' ? 'Deze week' : 'Record'}</span></div>}
      <div className="board__cols">
        {[0, half].filter((from) => from < top.length).map((from) => (
          <ol key={from} start={from + 1}>
            {top.slice(from, from + half).map((r, i) => <Row key={r[0]} row={r} rank={from + i + 1} me={r[0] === myId} champ={r[0] === board.champ?.id} />)}
          </ol>
        ))}
        {!top.some((r) => r[0] === myId) && rank && (
          <ol start={rank}><Row row={[myId ?? '', me.name || 'Jij', me.av, 0, 0, 0]} rank={rank} me /></ol>
        )}
      </div>
      <div className="board__foot">
        <span>{when === 'seizoen' ? 'Top 50 van dit seizoen · alles wat je sinds de vorige seizoensfinale at, diëten tellen mee.' : when === 'week' ? 'Top 50 van deze week · alles wat je sinds vrijdag 20:00 at.' : 'Top 50 · ieders record: het meeste dat je ooit in één seizoen at.'} {chase(top, myId)}</span>
        <button className="link" onClick={onInvite}>Daag je vrienden uit</button>
      </div>
    </div>
  );
  return (
    <div className="screen">
      {!wide && <Front title="RANGLIJST"><div className="top__stats"><span>{meta}</span>{board && <small>{ago(board.at)}</small>}</div>{tabs}</Front>}
      <div className="screen__body tiles-desk">
        {wide ? (
          <section className="hang">
            <div className="front__inner"><div className="top__meta"><h1 className="front__title">RANGLIJST</h1><span>{meta}{board && ` · ${ago(board.at)}`}</span>{tabs}</div></div>
            {list}
          </section>
        ) : list}
      </div>
    </div>
  );
}

/** Desktop aside: the top 5 plus you. */
export function MiniBoard({ board, myId, onAll }: { board: Board | null; myId?: string; onAll: () => void }) {
  if (!board) return null;
  return (
    <section className="board grooves mini-board" aria-labelledby="mini-top">
      <div className="board__head">
        <h2 id="mini-top">DIT SEIZOEN</h2>
        <button className="link" onClick={onAll}>Alles</button>
      </div>
      <ol>
        {board.top.slice(0, 5).map((r, i) => (
          <li key={r[0]} aria-current={r[0] === myId || undefined}>
            <span className={`board__rank is-${i + 1}`}>{i + 1}</span><span>{r[0] === myId ? 'Jij' : r[1]}</span><span className="board__score">{fmt(r[3], 0, true)}</span>
          </li>
        ))}
      </ol>
      {chase(board.top, myId) && <p className="board__foot">{chase(board.top, myId)}</p>}
    </section>
  );
}

/** Hall of Fame: the top five of every season that has ended, with their medals (and a photo when there is one for that place). */
function HallOfFame({ fame, myId, onInvite }: { fame: Board['fame']; myId?: string; onInvite: () => void }) {
  return (
    <div className="board grooves fame">
      {fame.length === 0 && <p className="board__foot">Na het Seizoensfinale staan hier de top {MEDAL_TOP} van elk seizoen, voor altijd.</p>}
      {fame.map(({ season, top }) => (
        <section key={season} aria-label={`Seizoen ${season + 1}`}>
          <h3>SEIZOEN {season + 1}</h3>
          <ol>
            {top.map((r, i) => (
              <li key={r[0]} aria-current={r[0] === myId || undefined}>
                <Medal rank={i + 1} size={18} />
                <img className="fame__photo" src={`/fame/${i + 1}.jpg`} alt="" width={40} height={40} onError={(e) => { e.currentTarget.hidden = true; }} />
                <span className="board__who"><Avatar name={r[1]} av={r[2]} id={r[0]} /><b>{r[0] === myId ? 'Jij' : r[1]}</b></span>
                <span className="board__score">{fmt(r[3], 0, true)}</span>
              </li>
            ))}
          </ol>
        </section>
      ))}
      <div className="board__foot"><button className="link" onClick={onInvite}>Daag je vrienden uit</button></div>
    </div>
  );
}
