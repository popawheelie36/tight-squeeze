// Core puzzle rules + solver. Shared by the game and the level generator.
// A piece is { r, c, len, dir } where dir is 'h' (slides left/right) or 'v' (up/down).
// Piece 0 is always the hero: horizontal, length 2. The exit is on the right edge of its row.
export const SIZE = 6

export const posOf = (p) => (p.dir === 'h' ? p.c : p.r)
export const withPos = (p, pos) => (p.dir === 'h' ? { ...p, c: pos } : { ...p, r: pos })

export function occupancy(pieces, skip = -1) {
  const grid = new Int8Array(SIZE * SIZE).fill(-1)
  pieces.forEach((p, i) => {
    if (i === skip) return
    for (let k = 0; k < p.len; k++) {
      const r = p.dir === 'h' ? p.r : p.r + k
      const c = p.dir === 'h' ? p.c + k : p.c
      grid[r * SIZE + c] = i
    }
  })
  return grid
}

// How far piece i can slide: returns [minPos, maxPos] along its axis.
export function slideRange(pieces, i) {
  const grid = occupancy(pieces, i)
  const p = pieces[i]
  const at = (pos, k) => (p.dir === 'h' ? grid[p.r * SIZE + pos + k] : grid[(pos + k) * SIZE + p.c])
  let min = posOf(p)
  while (min > 0 && at(min - 1, 0) === -1) min--
  let max = posOf(p)
  while (max + p.len < SIZE && at(max + 1, p.len - 1) === -1) max++
  return [min, max]
}

export const isSolved = (pieces) => pieces[0].c + pieces[0].len === SIZE

const keyOf = (pieces) => {
  let s = ''
  for (const p of pieces) s += posOf(p)
  return s
}

function neighbors(pieces) {
  const out = []
  for (let i = 0; i < pieces.length; i++) {
    const [min, max] = slideRange(pieces, i)
    const cur = posOf(pieces[i])
    for (let pos = min; pos <= max; pos++) {
      if (pos === cur) continue
      const next = pieces.slice()
      next[i] = withPos(pieces[i], pos)
      out.push({ i, to: pos, pieces: next })
    }
  }
  return out
}

// Shortest solution (one move = one piece slid any distance). Returns list of { i, to } or null.
export function solve(start, limit = 200000) {
  if (isSolved(start)) return []
  const seen = new Map([[keyOf(start), null]])
  let frontier = [start]
  while (frontier.length) {
    const next = []
    for (const state of frontier) {
      const k = keyOf(state)
      for (const n of neighbors(state)) {
        const nk = keyOf(n.pieces)
        if (seen.has(nk)) continue
        seen.set(nk, { from: k, i: n.i, to: n.to })
        if (isSolved(n.pieces)) {
          const path = []
          let cur = nk
          while (seen.get(cur)) {
            const s = seen.get(cur)
            path.unshift({ i: s.i, to: s.to })
            cur = s.from
          }
          return path
        }
        next.push(n.pieces)
      }
      if (seen.size > limit) return null
    }
    frontier = next
  }
  return null
}

// Explore every arrangement reachable from `start`, then find the one farthest from any solved arrangement.
// Used by the generator to turn a random layout into the hardest puzzle that layout can produce.
export function hardestFrom(start, cap = 60000) {
  const states = new Map([[keyOf(start), start]])
  let frontier = [start]
  while (frontier.length) {
    const next = []
    for (const s of frontier)
      for (const n of neighbors(s)) {
        const k = keyOf(n.pieces)
        if (!states.has(k)) {
          states.set(k, n.pieces)
          next.push(n.pieces)
        }
      }
    if (states.size > cap) return null
    frontier = next
  }
  const dist = new Map()
  frontier = []
  for (const [k, s] of states) if (isSolved(s)) { dist.set(k, 0); frontier.push(s) }
  if (!frontier.length) return null
  let d = 0
  let last = frontier
  while (frontier.length) {
    last = frontier
    d++
    const next = []
    for (const s of frontier)
      for (const n of neighbors(s)) {
        const k = keyOf(n.pieces)
        if (!dist.has(k)) { dist.set(k, d); next.push(n.pieces) }
      }
    frontier = next
  }
  return { pieces: last[Math.floor(last.length / 2)], optimal: d - 1, states: states.size }
}
