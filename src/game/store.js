// Everything is saved on this device (localStorage). No accounts, no server.
import { START_COINS } from './scoring.js'

const KEY = 'tight-squeeze-v1'
const blank = { v: 2, profiles: [], current: null, settings: { sound: true, haptics: true, tilt: 15 } }

// Version 1 had the levels in strict easy-to-hard order. This says where each old level now sits,
// so stars earned before the reshuffle stay attached to the same puzzle.
const V1_TO_V2 = [0, 1, 2, 4, 6, 8, 10, 14, 17, 24, 3, 5, 9, 11, 12, 15, 18, 21, 27, 33, 7, 13, 19, 20, 23, 25, 28, 31, 35, 38, 16, 22, 26, 29, 30, 32, 34, 36, 37, 39]
function migrate(s) {
  if (s.v >= 2) return s
  const profiles = (s.profiles || []).map((p) => ({
    ...p,
    levels: Object.fromEntries(Object.entries(p.levels || {}).map(([old, val]) => [V1_TO_V2[old] ?? old, val])),
  }))
  return { ...s, v: 2, profiles }
}

export function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const s = migrate(JSON.parse(raw))
      return { ...blank, ...s, settings: { ...blank.settings, ...s.settings } }
    }
  } catch { /* storage unavailable: play without saving */ }
  return blank
}
export function save(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* ignore */ }
}

export const AVATARS = ['🦊', '🐼', '🐸', '🦁', '🐙', '🦄', '🐯', '🐨', '🐵', '🦉', '🐢', '🐳']

export const newProfile = (name, avatar) => ({
  id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
  name, avatar,
  coins: START_COINS,
  levels: {},            // { [levelIndex]: { stars, best, perfect } }
  daily: {},             // { 'YYYY-MM-DD': moves }
  streak: 0, bestStreak: 0, lastDaily: null,
  paints: ['sunny'], paint: 'sunny',
  effects: ['confetti'], effect: 'confetti',
})
