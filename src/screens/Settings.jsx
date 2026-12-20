import { useState } from 'react'
import { useApp } from '../App.jsx'
import { TopBar } from '../components/ui.jsx'
import { sfx } from '../game/audio.js'

const ANGLES = [{ label: 'Flatter', value: 8 }, { label: 'Tilted', value: 15 }, { label: 'Steep', value: 28 }]

function Toggle({ label, value, onChange }) {
  return (
    <button className="flex items-center justify-between w-full py-3" onClick={() => onChange(!value)} role="switch" aria-checked={value}>
      <span className="text-[17px]">{label}</span>
      <span className={`w-[58px] h-[32px] rounded-full border-[3px] border-ink relative transition-colors ${value ? 'bg-mint' : 'bg-ink/10'}`}>
        <span className="absolute top-[2px] w-[22px] h-[22px] rounded-full bg-white border-[3px] border-ink transition-all" style={{ left: value ? 28 : 2 }} />
      </span>
    </button>
  )
}

export default function Settings() {
  const { store, setStore, setSettings, profile, go } = useApp()
  const [confirm, setConfirm] = useState(false)
  const { sound, haptics, tilt } = store.settings
  const remove = () => setStore((s) => ({ ...s, profiles: s.profiles.filter((p) => p.id !== profile.id), current: null }))

  return (
    <div className="screen dots">
      <TopBar title="Settings" onBack={() => go('home')} />
      <div className="card px-4 py-1">
        <Toggle label="Sound" value={sound} onChange={(v) => { setSettings({ sound: v }); if (v) setTimeout(sfx.coin, 30) }} />
        <div className="border-t-2 border-ink/10" />
        <Toggle label="Vibration (Android)" value={haptics} onChange={(v) => setSettings({ haptics: v })} />
      </div>

      <h2 className="h-display text-[22px] mt-6 mb-2">Board angle</h2>
      <div className="grid grid-cols-3 gap-3">
        {ANGLES.map((a) => (
          <button key={a.value} className={`btn ${tilt === a.value ? 'btn-sun' : ''}`} aria-pressed={tilt === a.value} onClick={() => { sfx.tap(); setSettings({ tilt: a.value }) }}>{a.label}</button>
        ))}
      </div>

      <h2 className="h-display text-[22px] mt-6 mb-2">How to play</h2>
      <div className="card p-4 text-[15px] leading-relaxed">
        <p>Pieces only slide along their length: long-ways pieces go left and right, tall pieces go up and down.</p>
        <p className="mt-2">Clear a path so the piece with the star can slide out through the gap on the right.</p>
        <p className="mt-2">One slide is one move, however far it goes. Fewer moves earn more stars, and matching the fewest moves possible earns a crown.</p>
      </div>

      <div className="mt-auto pt-8">
        {!confirm ? (
          <button className="btn w-full" onClick={() => setConfirm(true)}>Remove {profile.name} from this device</button>
        ) : (
          <div className="card p-4">
            <p className="text-[16px]">Remove {profile.name} and all their stars, coins and streak? This can't be undone.</p>
            <div className="grid grid-cols-2 gap-3 mt-3">
              <button className="btn" onClick={() => setConfirm(false)}>Keep</button>
              <button className="btn btn-coral" onClick={remove}>Remove</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
