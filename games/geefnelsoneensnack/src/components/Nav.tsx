import type { Screen } from '../hooks/useScreen';
import { Icon } from '../ui/Icon';

const DESK: [Screen, string][] = [['snackbar', 'Snackbar'], ['keuken', 'Keuken'], ['tempel', 'Tempel'], ['ranglijst', 'Ranglijst'], ['oorkondes', 'Oorkondes'], ['meer', 'Meer']];
// Phone: Nelson gets the screen to himself, the shop is its own page, the places you play in get a tab each; what you look
// at (Ranglijst, Oorkondes, Productie, Uitleg) sits under Meer.
const PHONE: [Screen, string][] = [['snackbar', 'Nelson'], ['winkel', 'Winkel'], ['keuken', 'Keuken'], ['detox', 'Dieet'], ['tempel', 'Tempel'], ['meer', 'Meer']];

/**
 * Main menu: a bottom bar on phones, buttons in the front on desktop. `badge`: upgrades you can buy, on Winkel.
 * `templeShut`: no reïncarnatie yet, so the Tempel tab carries a lock (it still opens, and says what it takes).
 * `ready`: tabs with something waiting (Nelson can reïncarnate, geloof is full) get a dot, as the Meer cards used to say.
 */
export function Nav({ screen, go, top, badge = 0, templeShut, ready = [] }: { screen: Screen; go: (s: Screen) => void; top?: boolean; badge?: number; templeShut?: boolean; ready?: Screen[] }) {
  const under = screen === 'productie' || screen === 'uitleg' || screen === 'snackvontuur' || (top ? screen === 'detox' : screen === 'oorkondes' || screen === 'ranglijst');
  const current = under ? 'meer' : screen;
  return (
    <nav aria-label="Hoofdmenu" className={top ? 'topnav' : 'nav'}>
      {(top ? DESK : PHONE).map(([s, label]) => (
        <button key={s} aria-current={s === current ? 'page' : undefined} onClick={() => go(s)}
          aria-label={s === 'winkel' && badge > 0 ? `${label}, ${badge} ${badge === 1 ? 'upgrade' : 'upgrades'} te koop`
            : s === 'tempel' && templeShut ? `${label}, pas na je eerste reïncarnatie`
              : s === 'keuken' && ready.includes(s) ? `${label}, nieuwe ingrediënten` : undefined}>
          {!top && (
            <span className="nav__icon">
              <Icon name={`nav_${s}`} />
              {s === 'winkel' && badge > 0 && <span className="badge num">{badge}</span>}
              {s === 'tempel' && templeShut && <span className="nav__lock"><Icon name="lock" size={12} stroke={2.4} /></span>}
              {ready.includes(s) && <span className="nav__dot" />}
            </span>
          )}{label}
        </button>
      ))}
    </nav>
  );
}
