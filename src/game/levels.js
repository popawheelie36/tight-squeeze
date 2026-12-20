import data from './levels.json'
import { themeFor } from './themes.jsx'

const unpack = (lvl) => lvl.pieces.map(([r, c, len, dir]) => ({ r, c, len, dir }))

// Difficulty comes straight from the fewest moves a puzzle can be solved in.
export const DIFFICULTY = [
  { id: 'easy', label: 'Easy', max: 7, color: '#2ED3A0', text: '#1B2340' },
  { id: 'medium', label: 'Medium', max: 13, color: '#57B8FF', text: '#1B2340' },
  { id: 'hard', label: 'Hard', max: 21, color: '#FF9F43', text: '#1B2340' },
  { id: 'very-hard', label: 'Very hard', max: Infinity, color: '#E63E6D', text: '#FFFFFF' },
]
export const difficultyOf = (optimal) => DIFFICULTY.find((d) => optimal <= d.max)

// The 40 levels are stored already mixed: harder on average as you climb, with some medium and hard ones early.
export const CAMPAIGN = data.campaign.map((l, i) => ({ id: i, optimal: l.optimal, pieces: unpack(l), theme: themeFor(i), difficulty: difficultyOf(l.optimal) }))

// ---- dates (always the player's local day) ----
const pad = (n) => String(n).padStart(2, '0')
export const dateKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const dayNumber = (d = new Date()) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000)
export const yesterdayKey = () => { const d = new Date(); d.setDate(d.getDate() - 1); return dateKey(d) }

// Everyone in the family gets the same puzzle on the same day.
export function dailyLevel(d = new Date()) {
  const n = dayNumber(d)
  const l = data.daily[n % data.daily.length]
  return { id: 'daily', optimal: l.optimal, pieces: unpack(l), theme: themeFor(n + 2), difficulty: difficultyOf(l.optimal) }
}
