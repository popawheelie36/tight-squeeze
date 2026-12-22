import { useApp } from '../App.jsx'
import { CAMPAIGN, DIFFICULTY, PACKS } from '../game/levels.js'
import { isUnlocked, totalStars } from '../game/scoring.js'
import { CrownIcon, Icon, StarIcon, Stars, TopBar } from '../components/ui.jsx'
import { sfx } from '../game/audio.js'

export default function Levels() {
  const { profile, go } = useApp()
  return (
    <div className="screen dots">
      <TopBar title="Levels" onBack={() => go('home')} right={<span className="chip"><StarIcon />{totalStars(profile)}</span>} />
      <div className="flex flex-wrap gap-x-3 gap-y-1 mb-3 text-[14px]">
        {DIFFICULTY.map((d) => (
          <span key={d.id} className="inline-flex items-center gap-1.5">
            <span className="w-[14px] h-[14px] rounded-[5px] border-2 border-ink" style={{ background: d.color }} />{d.label}
          </span>
        ))}
      </div>
      {PACKS.map((pack) => (
        <section key={pack.title} className="mb-5">
          <h2 className="h-display text-[22px] leading-tight">{pack.title}</h2>
          <p className="text-[14px] opacity-75 mb-2">{pack.note}</p>
          <div className="grid grid-cols-4 gap-2.5">
        {CAMPAIGN.slice(pack.from, pack.to + 1).map((lvl) => {
          const done = profile.levels[lvl.id]
          const open = isUnlocked(profile, lvl.id)
          const d = lvl.difficulty
          return (
            <button
              key={lvl.id} disabled={!open} aria-label={`Level ${lvl.id + 1}, ${d.label}, ${lvl.theme.name}${open ? '' : ', locked'}`}
              onClick={() => { sfx.tap(); go('game', { mode: 'campaign', index: lvl.id }) }}
              className="btn flex-col !gap-0 !p-0 !justify-start relative overflow-hidden h-[92px]"
              style={{ background: open ? '#fff' : '#EFE6C8' }}
            >
              <span className="flex-1 flex flex-col items-center justify-center w-full">
                <span className="text-[24px] leading-none mb-1 inline-flex items-center gap-1">{!open && <Icon name="lock" size={15} />}{lvl.id + 1}</span>
                {open && <Stars n={done?.stars || 0} size={15} />}
              </span>
              <span className="w-full text-[12.5px] leading-none py-[5px] border-t-[3px] border-ink whitespace-nowrap" style={{ background: d.color, color: d.text }}>{d.label}</span>
              {done?.perfect && <span className="absolute top-0.5 right-1"><CrownIcon size={16} /></span>}
            </button>
          )
        })}
      </div>
        </section>
      ))}
      <p className="text-[14px] opacity-75">Each pack starts gentle and gets harder as you climb, with a few tougher ones mixed in early. Solve a level to open the next one. You can always skip ahead by two.</p>
    </div>
  )
}
