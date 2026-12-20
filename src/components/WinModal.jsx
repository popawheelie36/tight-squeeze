import { useMemo } from 'react'
import { CoinIcon, CrownIcon, FlameIcon, StarIcon } from './ui.jsx'
import { starPath } from '../game/themes.jsx'

const COLORS = ['#FF6A55', '#FFC83D', '#2ED3A0', '#57B8FF', '#9B6BFF', '#FF7AC8', '#FFFFFF']

// The celebration the player picked in the shop.
export function Celebration({ effect = 'confetti', count = 46 }) {
  const bits = useMemo(() => Array.from({ length: count }, (_, i) => {
    const a = Math.random() * Math.PI * 2
    const far = 140 + Math.random() * 260
    const ring = effect === 'fireworks'
    return {
      i, color: COLORS[i % COLORS.length], size: 8 + Math.random() * 12,
      dx: Math.cos(a) * (ring ? 150 + (i % 3) * 70 : far),
      dy: effect === 'bubbles' ? -80 - Math.random() * 420 : effect === 'stars' ? Math.sin(a) * far : Math.sin(a) * (ring ? 150 + (i % 3) * 70 : far) + (ring ? 0 : 160),
      rot: Math.random() * 720 - 360, delay: ring ? (i % 3) * 220 : Math.random() * 160, dur: 1100 + Math.random() * 900,
    }
  }), [effect, count])
  return (
    <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
      {bits.map((b) => {
        const style = { '--dx': `${b.dx}px`, '--dy': `${b.dy}px`, '--rot': `${b.rot}deg`, '--delay': `${b.delay}ms`, '--dur': `${b.dur}ms`, width: b.size, height: b.size }
        if (effect === 'stars') return <svg key={b.i} className="particle" style={{ ...style, width: b.size * 1.8, height: b.size * 1.8 }} viewBox="0 0 40 40"><path d={starPath(20, 20, 18)} fill={b.color} /></svg>
        if (effect === 'bubbles') return <span key={b.i} className="particle" style={{ ...style, width: b.size * 2, height: b.size * 2, borderRadius: '50%', border: `3px solid ${b.color}`, background: 'rgba(255,255,255,.25)' }} />
        if (effect === 'fireworks') return <span key={b.i} className="particle" style={{ ...style, width: 9, height: 9, borderRadius: '50%', background: b.color, boxShadow: `0 0 10px ${b.color}` }} />
        return <span key={b.i} className="particle" style={{ ...style, height: b.size * 0.55, background: b.color, borderRadius: 2 }} />
      })}
    </div>
  )
}

export default function WinModal({ reward, mode, profile, levelNumber, onNext, onReplay, onHome }) {
  const { stars, perfect, coins, lines, streak, moves, optimal } = reward
  const headline = perfect ? 'Perfect!' : stars === 3 ? 'Brilliant!' : stars === 2 ? 'Nice work!' : 'You got out!'
  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label="Puzzle solved">
      <Celebration effect={profile.effect} />
      <div className="card pop p-5 w-full max-w-[380px] text-center relative" style={{ color: '#1B2340' }}>
        <div className="flex justify-center items-end gap-1 -mt-12 mb-1">
          {[1, 2, 3].map((k) => (
            <StarIcon key={k} size={k === 2 ? 84 : 66} on={k <= stars} className="star-in" style={{ animationDelay: `${200 + k * 160}ms` }} />
          ))}
        </div>
        <h2 className="h-display text-[38px]">{headline}</h2>
        <p className="text-[17px] mt-1">
          {mode === 'daily' ? "Today's puzzle" : `Level ${levelNumber}`} solved in {moves} move{moves === 1 ? '' : 's'}.
          {perfect ? ' Nobody can do it in fewer.' : ` The fewest possible is ${optimal}.`}
        </p>

        {perfect && mode !== 'daily' && <div className="inline-flex items-center gap-2 chip mt-3 bg-sun"><CrownIcon />Crown earned</div>}
        {streak != null && <div className="inline-flex items-center gap-2 chip mt-3 ml-2"><FlameIcon />{streak}-day streak</div>}

        {lines.length > 0 ? (
          <div className="mt-4 rounded-2xl bg-ink/5 p-3 text-left text-[15px]">
            {lines.map((l) => (
              <div key={l.label} className="flex justify-between py-0.5"><span>{l.label}</span><span className="inline-flex items-center gap-1 font-display">+{l.coins}<CoinIcon size={16} /></span></div>
            ))}
            <div className="flex justify-between pt-2 mt-1 border-t-2 border-ink/15 font-display text-[18px]"><span>You now have</span><span className="inline-flex items-center gap-1">{profile.coins}<CoinIcon size={18} /></span></div>
          </div>
        ) : (
          <p className="mt-4 text-[14px] opacity-70">{stars < 3 ? 'Use fewer moves to earn more stars and coins.' : perfect ? 'You already had every reward for this one.' : `Match ${optimal} moves to earn the crown.`}</p>
        )}

        <div className="grid gap-3 mt-5">
          {onNext && <button className="btn btn-big btn-sun" onClick={onNext}>Next level</button>}
          <div className="grid grid-cols-2 gap-3">
            <button className="btn" onClick={onReplay}>Play again</button>
            <button className="btn" onClick={onHome}>{mode === 'daily' ? 'Home' : 'All levels'}</button>
          </div>
        </div>
      </div>
    </div>
  )
}
