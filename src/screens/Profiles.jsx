import { useState } from 'react'
import { useApp } from '../App.jsx'
import { AVATARS, newProfile } from '../game/store.js'
import { totalStars } from '../game/scoring.js'
import { StarIcon, Icon } from '../components/ui.jsx'
import { sfx } from '../game/audio.js'

// "Who's playing?" Each family member keeps their own stars, coins and streak.
export default function Profiles() {
  const { store, setStore, go } = useApp()
  const [adding, setAdding] = useState(store.profiles.length === 0)
  const [name, setName] = useState('')
  const [avatar, setAvatar] = useState(AVATARS[store.profiles.length % AVATARS.length])

  const choose = (id) => { sfx.tap(); setStore((s) => ({ ...s, current: id })); go('home') }
  const create = (e) => {
    e.preventDefault()
    const clean = name.trim().slice(0, 14)
    if (!clean) return
    const p = newProfile(clean, avatar)
    sfx.coin()
    setStore((s) => ({ ...s, profiles: [...s.profiles, p], current: p.id }))
    go('home')
  }

  return (
    <div className="screen dots">
      <div className="pt-6 pb-5 text-center">
        <div className="h-display text-[46px]" style={{ textShadow: '0 4px 0 #fff' }}>Tight Squeeze</div>
        <p className="text-[17px] mt-1">Slide the pieces. Clear the way. Get out.</p>
      </div>

      {!adding ? (
        <>
          <h1 className="h-display text-[28px] mb-3">Who's playing?</h1>
          <div className="grid gap-3">
            {store.profiles.map((p) => (
              <button key={p.id} className="card press flex items-center gap-3 p-3 text-left" onClick={() => choose(p.id)}>
                <span className="text-[40px] leading-none">{p.avatar}</span>
                <span className="h-display text-[24px] flex-1 truncate">{p.name}</span>
                <span className="chip"><StarIcon />{totalStars(p)}</span>
              </button>
            ))}
          </div>
          <button className="btn btn-big btn-mint mt-5" onClick={() => setAdding(true)}><Icon name="plus" />Add a player</button>
        </>
      ) : (
        <form className="card p-4" onSubmit={create}>
          <h1 className="h-display text-[28px]">{store.profiles.length ? 'New player' : "Who's playing first?"}</h1>
          <label className="block mt-3 text-[15px]" htmlFor="pname">Name</label>
          <input
            id="pname" value={name} onChange={(e) => setName(e.target.value)} maxLength={14} autoComplete="off" placeholder="Type a name"
            className="w-full mt-1 border-[3px] border-ink rounded-2xl px-4 py-3 text-[20px] font-display bg-white outline-none focus:bg-sun/20"
          />
          <div className="mt-4 text-[15px]">Pick a face</div>
          <div className="grid grid-cols-6 gap-2 mt-1">
            {AVATARS.map((a) => (
              <button
                type="button" key={a} onClick={() => { sfx.tap(); setAvatar(a) }} aria-label={`Avatar ${a}`} aria-pressed={avatar === a}
                className={`aspect-square rounded-2xl text-[28px] border-[3px] ${avatar === a ? 'border-ink bg-sun' : 'border-transparent bg-ink/5'}`}
              >{a}</button>
            ))}
          </div>
          <div className="flex gap-3 mt-5">
            {store.profiles.length > 0 && <button type="button" className="btn" onClick={() => setAdding(false)}>Cancel</button>}
            <button className="btn btn-sun flex-1" disabled={!name.trim()}>Start playing</button>
          </div>
        </form>
      )}
    </div>
  )
}
