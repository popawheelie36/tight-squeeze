import { useState } from 'react'
import { useApp } from '../App.jsx'
import { EFFECTS, PAINTS, PieceArt, THEMES } from '../game/themes.jsx'
import { Celebration } from '../components/WinModal.jsx'
import { Coins, CoinIcon, TopBar } from '../components/ui.jsx'
import { sfx } from '../game/audio.js'

export default function Shop() {
  const { profile, setProfile, go } = useApp()
  const [preview, setPreview] = useState(null)
  const [short, setShort] = useState(null)

  const pick = (kind, item) => {
    const owned = profile[`${kind}s`].includes(item.id)
    if (owned) { sfx.tap(); setProfile({ ...profile, [kind]: item.id }) }
    else if (profile.coins >= item.cost) {
      sfx.coin()
      setProfile({ ...profile, coins: profile.coins - item.cost, [`${kind}s`]: [...profile[`${kind}s`], item.id], [kind]: item.id })
    } else { sfx.bump(); setShort(item.id); setTimeout(() => setShort(null), 1800); return }
    if (kind === 'effect') { setPreview(null); setTimeout(() => setPreview(item.id), 20); setTimeout(() => setPreview(null), 2200) }
  }
  const label = (kind, item) => {
    if (profile[kind] === item.id) return <span className="chip !px-3 bg-mint text-[14px]">Using</span>
    if (profile[`${kind}s`].includes(item.id)) return <span className="chip !px-3 text-[14px]">Use</span>
    if (short === item.id) return <span className="text-[13px] text-coral">Need {item.cost - profile.coins} more</span>
    return <span className="chip text-[14px]"><CoinIcon size={16} />{item.cost}</span>
  }

  return (
    <div className="screen dots relative">
      <TopBar title="Shop" onBack={() => go('home')} right={<Coins n={profile.coins} />} />
      <h2 className="h-display text-[22px]">Paint for your star piece</h2>
      <p className="text-[14px] opacity-75 mb-2">It changes the piece you rescue in every theme.</p>
      <div className="grid grid-cols-2 gap-3">
        {PAINTS.map((paint, i) => (
          <button key={paint.id} className="card press p-2 pb-3 flex flex-col items-center gap-1" onClick={() => pick('paint', paint)} aria-pressed={profile.paint === paint.id}>
            <PieceArt theme={THEMES[(i + 1) % THEMES.length]} len={2} hero paint={paint} style={{ width: '78%' }} />
            <span className="h-display text-[18px]">{paint.name}</span>
            {label('paint', paint)}
          </button>
        ))}
      </div>

      <h2 className="h-display text-[22px] mt-6">Win celebration</h2>
      <p className="text-[14px] opacity-75 mb-2">What bursts out when you solve a puzzle.</p>
      <div className="grid grid-cols-2 gap-3 pb-4">
        {EFFECTS.map((fx) => (
          <button key={fx.id} className="card press p-3 flex flex-col items-center gap-2" onClick={() => pick('effect', fx)} aria-pressed={profile.effect === fx.id}>
            <span className="h-display text-[18px]">{fx.name}</span>
            {label('effect', fx)}
          </button>
        ))}
      </div>
      {preview && <div className="fixed inset-0 pointer-events-none z-40"><Celebration effect={preview} count={30} /></div>}
    </div>
  )
}
