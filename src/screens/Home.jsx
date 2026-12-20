import { useApp } from '../App.jsx'
import Board from '../components/Board.jsx'
import Backdrop from '../components/Backdrop.jsx'
import { CAMPAIGN, dailyLevel, dateKey } from '../game/levels.js'
import { paintById } from '../game/themes.jsx'
import { liveStreak, nextLevel, totalCrowns, totalStars } from '../game/scoring.js'
import { Coins, CrownIcon, FlameIcon, Icon, StarIcon } from '../components/ui.jsx'
import { sfx } from '../game/audio.js'

export default function Home() {
  const { profile, go, setStore, store } = useApp()
  const next = nextLevel(profile, CAMPAIGN.length)
  const level = CAMPAIGN[next]
  const allDone = Object.keys(profile.levels).length === CAMPAIGN.length
  const daily = dailyLevel()
  const dailyMoves = profile.daily[dateKey()]
  const streak = liveStreak(profile)
  const nav = (name, params) => { sfx.tap(); go(name, params) }

  return (
    <div className="screen dots">
      <div className="flex items-center gap-2">
        <button className="chip !pl-2 !pr-3" onClick={() => { sfx.tap(); setStore((s) => ({ ...s, current: null })) }} aria-label="Switch player">
          <span className="text-[22px] leading-none">{profile.avatar}</span>
          <span className="truncate max-w-[110px]">{profile.name}</span>
        </button>
        <div className="flex-1" />
        <Coins n={profile.coins} />
        <button className="btn btn-icon !min-h-[40px] !w-[40px] !min-w-[40px] !rounded-full" onClick={() => nav('settings')} aria-label="Settings"><Icon name="gear" size={20} /></button>
      </div>

      <div className="h-display text-[44px] text-center mt-4" style={{ textShadow: '0 4px 0 #fff' }}>Tight Squeeze</div>

      {/* The next puzzle itself is the hero: tap it to play. */}
      <button className="card press mt-3 p-3 text-left block w-full relative overflow-hidden" style={{ background: level.theme.page, color: level.theme.text }} onClick={() => nav('game', { mode: 'campaign', index: next })}>
        <Backdrop theme={level.theme} horizon={112} clear={34} />
        <div className="relative flex items-center justify-between gap-2">
          <span className={`h-display text-[24px] plate ${level.theme.dark ? 'dark' : ''}`}>{allDone ? `Replay level ${next + 1}` : `Level ${next + 1}`}</span>
          <span className={`text-[15px] inline-flex items-center gap-2 plate !py-1 ${level.theme.dark ? 'dark' : ''}`}>
            <span className="font-display rounded-full px-2 py-[1px] border-2 border-ink text-[13px]" style={{ background: level.difficulty.color, color: level.difficulty.text }}>{level.difficulty.label}</span>
            <span className="opacity-80">{level.theme.name}</span>
          </span>
        </div>
        <div className="relative h-[200px] pointer-events-none mt-1 mb-2">
          <Board pieces={level.pieces} theme={level.theme} paint={paintById(profile.paint)} tilt={store.settings.tilt + 14} locked />
        </div>
        <div className="relative btn btn-big btn-sun w-full" style={{ color: '#1B2340' }}>Play</div>
      </button>

      <button className="card press mt-4 p-3 flex items-center gap-3 text-left" onClick={() => nav('game', { mode: 'daily', index: 0 })}>
        <FlameIcon size={40} on={streak > 0} />
        <span className="flex-1">
          <span className="h-display text-[21px] block">Today's puzzle</span>
          <span className="text-[14px] block opacity-75">
            {dailyMoves != null ? `Solved in ${dailyMoves} moves. New one tomorrow.` : streak > 0 ? `Keep your ${streak}-day streak going` : `${daily.difficulty.label}, ${daily.theme.name.toLowerCase()}. Same for the whole family`}
          </span>
        </span>
        {dailyMoves != null ? <span className="chip !px-2 bg-mint"><Icon name="check" size={20} /></span> : <span className="chip !pl-3">{streak}<FlameIcon size={18} on={streak > 0} /></span>}
      </button>

      <div className="grid grid-cols-3 gap-3 mt-4">
        <button className="btn flex-col !gap-1 !py-3" onClick={() => nav('levels')}><Icon name="grid" />Levels</button>
        <button className="btn flex-col !gap-1 !py-3" onClick={() => nav('family')}><Icon name="users" />Family</button>
        <button className="btn flex-col !gap-1 !py-3" onClick={() => nav('shop')}><Icon name="bag" />Shop</button>
      </div>

      <div className="flex justify-center gap-5 mt-auto pt-5 text-[16px] font-display">
        <span className="inline-flex items-center gap-1"><StarIcon />{totalStars(profile)} of {CAMPAIGN.length * 3}</span>
        <span className="inline-flex items-center gap-1"><CrownIcon />{totalCrowns(profile)}</span>
      </div>
    </div>
  )
}
