// Stars, coins and streaks. All the "motivation" rules live in this one file so they are easy to tune.
import { dateKey, yesterdayKey } from './levels.js'

export const HINT_COST = 15
export const START_COINS = 40
export const SKIP_AHEAD = 3 // how many unsolved levels stay unlocked at once

export const threeStarMoves = (optimal) => Math.ceil(optimal * 1.2)
export const twoStarMoves = (optimal) => Math.ceil(optimal * 1.75)
export const starsFor = (moves, optimal) => (moves <= threeStarMoves(optimal) ? 3 : moves <= twoStarMoves(optimal) ? 2 : 1)

export const totalStars = (p) => Object.values(p.levels).reduce((n, l) => n + l.stars, 0)
export const totalCrowns = (p) => Object.values(p.levels).filter((l) => l.perfect).length
export const solvedCount = (p) => Object.keys(p.levels).length
export const isUnlocked = (p, index) => index < solvedCount(p) + SKIP_AHEAD || !!p.levels[index]
export const nextLevel = (p, total) => { for (let i = 0; i < total; i++) if (!p.levels[i]) return i; return total - 1 }

// A streak only counts if the last daily puzzle was solved today or yesterday.
export const liveStreak = (p) => (p.lastDaily === dateKey() || p.lastDaily === yesterdayKey() ? p.streak : 0)

// Apply a win to a profile. Returns the updated profile plus a summary for the win screen.
export function recordWin(profile, { mode, index, moves, optimal }) {
  const stars = starsFor(moves, optimal)
  const perfect = moves === optimal
  const lines = []
  const p = { ...profile, levels: { ...profile.levels }, daily: { ...profile.daily } }
  let streak = null

  if (mode === 'daily') {
    const today = dateKey()
    const first = p.daily[today] == null
    p.daily[today] = first ? moves : Math.min(p.daily[today], moves)
    if (first) {
      p.streak = p.lastDaily === yesterdayKey() ? p.streak + 1 : 1
      p.bestStreak = Math.max(p.bestStreak, p.streak)
      p.lastDaily = today
      lines.push({ label: 'Daily puzzle solved', coins: 30 })
      if (p.streak > 1) lines.push({ label: `${p.streak}-day streak bonus`, coins: Math.min(50, p.streak * 5) })
      if (perfect) lines.push({ label: 'Fewest moves possible', coins: 20 })
    }
    streak = p.streak
  } else {
    const old = p.levels[index] || { stars: 0, best: Infinity, perfect: false }
    if (stars > old.stars) lines.push({ label: `${stars - old.stars} new star${stars - old.stars > 1 ? 's' : ''}`, coins: (stars - old.stars) * 10 })
    if (perfect && !old.perfect) lines.push({ label: 'Crown: fewest moves possible', coins: 20 })
    p.levels[index] = { stars: Math.max(stars, old.stars), best: Math.min(moves, old.best), perfect: old.perfect || perfect }
  }
  const coins = lines.reduce((n, l) => n + l.coins, 0)
  p.coins += coins
  return { profile: p, reward: { stars, perfect, coins, lines, streak, moves, optimal } }
}
