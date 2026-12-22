import { starPath, INK } from '../game/themes.jsx'

const paths = {
  back: 'M15 5l-7 7 7 7',
  undo: 'M9 7L4 12l5 5M4 12h10a6 6 0 010 12h-2',
  restart: 'M4.5 13.5 A 7.5 7.5 0 1 0 7 8 M 4 3.5 V 8.5 H 9',
  bulb: 'M10 20h6M11 23h4M13 3a7 7 0 00-4 12.7V17h8v-1.3A7 7 0 0013 3z',
  lock: 'M7 11V8a5 5 0 0110 0v3M5 11h14v10H5z',
  gear: 'M12 8.5a3.5 3.5 0 100 7 3.5 3.5 0 000-7zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',
  check: 'M4 12l5 5L20 6',
  plus: 'M12 5v14M5 12h14',
  users: 'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21a7 7 0 0114 0M17 4a4 4 0 010 7M18 14a6 6 0 014 7',
  grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  bag: 'M5 8h14l-1 13H6zM9 8V6a3 3 0 016 0v2',
}
export function Icon({ name, size = 24, stroke = 2.8 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 26" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  )
}

export function StarIcon({ size = 22, on = true, className = '', style }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className={className} style={style} aria-hidden="true">
      <path d={starPath(20, 21, 17)} fill={on ? '#FFC83D' : '#E4E7EE'} stroke={on ? INK : '#B9C0CF'} strokeWidth="3.5" strokeLinejoin="round" />
    </svg>
  )
}
export const Stars = ({ n, size = 16 }) => (
  <span className="inline-flex" aria-label={`${n} of 3 stars`}>
    {[1, 2, 3].map((k) => <StarIcon key={k} size={size} on={k <= n} />)}
  </span>
)
export function CoinIcon({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r="16.5" fill="#FFC83D" stroke={INK} strokeWidth="3.5" />
      <circle cx="20" cy="20" r="9.5" fill="none" stroke="#C98A00" strokeWidth="3" />
    </svg>
  )
}
export function CrownIcon({ size = 22, on = true }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <path d="M5 31l-2-19 10 8 7-13 7 13 10-8-2 19z" fill={on ? '#FFC83D' : '#E4E7EE'} stroke={on ? INK : '#B9C0CF'} strokeWidth="3.5" strokeLinejoin="round" />
    </svg>
  )
}
export function FlameIcon({ size = 22, on = true }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <path d="M20 3c2 8 11 11 11 21a11 11 0 01-22 0c0-5 3-8 5-10 0 4 2 5 3 5 0-6 1-11 3-16z" fill={on ? '#FF6A55' : '#E4E7EE'} stroke={on ? INK : '#B9C0CF'} strokeWidth="3.5" strokeLinejoin="round" />
    </svg>
  )
}

export const DifficultyTag = ({ d }) => (
  <span className="font-display rounded-full px-2 py-[1px] border-2 border-ink text-[13px] whitespace-nowrap shrink-0" style={{ background: d.color, color: d.text }}>{d.label}</span>
)

export const Coins = ({ n }) => <span className="chip"><CoinIcon />{n}</span>

export function TopBar({ title, onBack, right, color }) {
  return (
    <div className="flex items-center gap-3 mb-4" style={{ color }}>
      <button className="btn btn-icon" onClick={onBack} aria-label="Back" style={{ color: INK }}><Icon name="back" /></button>
      <h1 className="h-display text-[26px] flex-1 truncate">{title}</h1>
      {right}
    </div>
  )
}
