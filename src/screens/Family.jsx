import { useApp } from '../App.jsx'
import { CAMPAIGN, dateKey } from '../game/levels.js'
import { liveStreak, totalCrowns, totalStars } from '../game/scoring.js'
import { CrownIcon, FlameIcon, Icon, StarIcon, TopBar } from '../components/ui.jsx'

export default function Family() {
  const { store, setStore, profile, go } = useApp()
  const ranked = [...store.profiles].sort((a, b) => totalStars(b) - totalStars(a) || totalCrowns(b) - totalCrowns(a))
  const today = dateKey()
  const daily = store.profiles.filter((p) => p.daily[today] != null).sort((a, b) => a.daily[today] - b.daily[today])

  return (
    <div className="screen dots">
      <TopBar title="Family" onBack={() => go('home')} />
      <h2 className="h-display text-[22px] mb-2">Star leaderboard</h2>
      <div className="card overflow-hidden">
        {ranked.map((p, i) => (
          <div key={p.id} className={`flex items-center gap-2 px-3 py-2.5 ${i ? 'border-t-2 border-ink/10' : ''} ${p.id === profile.id ? 'bg-sun/35' : ''}`}>
            <span className="h-display text-[20px] w-6 text-center">{i + 1}</span>
            <span className="text-[30px] leading-none">{p.avatar}</span>
            <span className="h-display text-[19px] flex-1 truncate">{p.name}</span>
            <span className="inline-flex items-center gap-0.5 font-display w-[52px]"><StarIcon size={19} />{totalStars(p)}</span>
            <span className="inline-flex items-center gap-0.5 font-display w-[44px]"><CrownIcon size={19} on={totalCrowns(p) > 0} />{totalCrowns(p)}</span>
            <span className="inline-flex items-center gap-0.5 font-display w-[40px]"><FlameIcon size={19} on={liveStreak(p) > 0} />{liveStreak(p)}</span>
          </div>
        ))}
      </div>
      <p className="text-[14px] opacity-75 mt-2">Stars out of {CAMPAIGN.length * 3}. A crown means solving a level in the fewest moves possible. The flame counts days in a row with the daily puzzle solved.</p>

      <h2 className="h-display text-[22px] mt-6 mb-2">Today's puzzle</h2>
      <div className="card overflow-hidden">
        {daily.length === 0 && <div className="px-4 py-4 text-[15px]">Nobody has solved it yet. Be the first.</div>}
        {daily.map((p, i) => (
          <div key={p.id} className={`flex items-center gap-2 px-3 py-2.5 ${i ? 'border-t-2 border-ink/10' : ''}`}>
            <span className="text-[26px] leading-none">{p.avatar}</span>
            <span className="h-display text-[19px] flex-1 truncate">{p.name}</span>
            <span className="font-display">{p.daily[today]} moves</span>
          </div>
        ))}
      </div>

      <button className="btn btn-mint mt-6" onClick={() => setStore((s) => ({ ...s, current: null }))}><Icon name="users" size={22} />Switch or add a player</button>
    </div>
  )
}
