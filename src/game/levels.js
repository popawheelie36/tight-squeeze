import data from './levels.json'
import { themeFor } from './themes.jsx'
import { makePiece, straightPiece } from './engine.js'

// Two piece formats in levels.json: straight [row, col, length, dir] and bent [row, col, dir, [[dr, dc], ...]].
const unpack = (lvl) => lvl.pieces.map((p) => (typeof p[2] === 'number' ? straightPiece(p[0], p[1], p[2], p[3]) : makePiece(p[0], p[1], p[2], p[3])))

// Difficulty comes straight from the fewest moves a puzzle can be solved in.
export const DIFFICULTY = [
  { id: 'easy', label: 'Easy', max: 7, color: '#2ED3A0', text: '#1B2340' },
  { id: 'medium', label: 'Medium', max: 13, color: '#57B8FF', text: '#1B2340' },
  { id: 'hard', label: 'Hard', max: 21, color: '#FF9F43', text: '#1B2340' },
  { id: 'very-hard', label: 'Very hard', max: Infinity, color: '#E63E6D', text: '#FFFFFF' },
]
export const difficultyOf = (optimal) => DIFFICULTY.find((d) => optimal <= d.max)

// Levels are stored in play order. Each pack eases in, then climbs.
export const CAMPAIGN = data.campaign.map((l, i) => ({ id: i, size: l.n || 6, optimal: l.optimal, pieces: unpack(l), theme: themeFor(i), difficulty: difficultyOf(l.optimal) }))
export const PACKS = [
  { from: 0, to: 39, title: 'Classic', note: '6 by 6 boards, straight pieces' },
  { from: 40, to: 51, title: 'Bent pieces', note: '6 by 6 boards with L and U shapes' },
  { from: 52, to: 65, title: 'Big boards', note: '7 by 7' },
  { from: 66, to: 79, title: 'Giant boards', note: '8 by 8' },
].filter((p) => p.from < data.campaign.length)

// ---- dates (always the player's local day) ----
const pad = (n) => String(n).padStart(2, '0')
export const dateKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const dayNumber = (d = new Date()) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000)
export const yesterdayKey = () => { const d = new Date(); d.setDate(d.getDate() - 1); return dateKey(d) }

// Everyone in the family gets the same puzzle on the same day.
export function dailyLevel(d = new Date()) {
  const n = dayNumber(d)
  const l = data.daily[n % data.daily.length]
  return { id: 'daily', size: l.n || 6, optimal: l.optimal, pieces: unpack(l), theme: themeFor(n + 2), difficulty: difficultyOf(l.optimal) }
}
