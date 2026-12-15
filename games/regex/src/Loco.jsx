// Het locomotiefje van Regex Express: een klein stoomtreintje dat naar rechts rijdt.
// Lijnen volgen de tekstkleur (currentColor), zodat hij in licht en donker goed zichtbaar blijft.
export const LOCO_PARTS = (
  <>
    <circle className="puff" cx="27.5" cy="4.2" r="2.4" fill="#fff" />
    <circle className="puff" cx="31.6" cy="2.6" r="1.7" fill="#fff" />
    <rect x="23.2" y="5.6" width="5.6" height="2.2" rx="1" fill="#2ec4b6" />
    <rect x="24.2" y="7.2" width="3.6" height="5" fill="#2ec4b6" />
    <circle cx="18.4" cy="11.6" r="2.4" fill="#ffd23f" />
    <rect x="13" y="11" width="19" height="9" rx="4.5" fill="#ff6b9d" />
    <rect x="3" y="6.5" width="12" height="13.5" rx="2" fill="#ff6b9d" />
    <rect x="1.8" y="4.4" width="14.4" height="3.2" rx="1.6" fill="#2ec4b6" />
    <rect x="5.6" y="9.4" width="6.6" height="5.2" rx="1.6" fill="#ffd23f" />
    <circle cx="31.3" cy="14.6" r="1.7" fill="#ffd23f" />
    <rect x="2.6" y="19.4" width="30.6" height="2.8" rx="1.2" fill="#3a3350" />
    <path d="M32.6 19.4 L35.4 22.6 L32.2 22.6 Z" fill="#3a3350" />
    <circle cx="9" cy="23.2" r="3.6" fill="#3a3350" />
    <circle cx="17.6" cy="23.6" r="3.2" fill="#3a3350" />
    <circle cx="26.2" cy="24" r="2.8" fill="#3a3350" />
    <g fill="#ffd23f" stroke="none">
      <circle cx="9" cy="23.2" r="1.1" /><circle cx="17.6" cy="23.6" r="1" /><circle cx="26.2" cy="24" r=".9" />
    </g>
    <path d="M9 23.2 H26.2" stroke="#ffd23f" strokeWidth="1.1" />
  </>
);

export default function Loco({ size = 28, className = "loco", ...rest }) {
  return (
    <svg className={className} width={size} height={size * 28 / 36} viewBox="0 0 36 28" aria-hidden="true"
      fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinejoin="round" {...rest}>
      {LOCO_PARTS}
    </svg>
  );
}
