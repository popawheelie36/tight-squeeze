// Shared helpers for the level scripts: read the generator's output and pick a smooth difficulty spread.
import { readFileSync } from 'node:fs'
import { makePiece, solve } from '../src/game/engine.js'

// Each line of gen.c output: optimal size pieces, then per piece: row col dir cells (dr dc)...
export function readPool(file) {
  const seen = new Set()
  const out = []
  for (const line of readFileSync(file, 'utf8').trim().split('\n')) {
    const t = line.split(' ')
    if (t.length < 4) continue
    const optimal = +t[0], size = +t[1], count = +t[2]
    const pieces = []
    let k = 3
    for (let i = 0; i < count; i++) {
      const r = +t[k], c = +t[k + 1], dir = t[k + 2], nc = +t[k + 3]
      const cells = []
      for (let j = 0; j < nc; j++) cells.push([+t[k + 4 + j * 2], +t[k + 5 + j * 2]])
      pieces.push(makePiece(r, c, dir, cells))
      k += 4 + nc * 2
    }
    if (pieces.length !== count) continue
    const key = size + pieces.map((p) => `${p.dir}${p.r}${p.c}${p.cells.join('')}`).sort().join('|')
    if (seen.has(key)) continue
    seen.add(key)
    out.push({ optimal, size, pieces })
  }
  return out
}

// Re-solve a puzzle with the game's own solver. Returns facts used to judge it, or null if it fails the check.
export function inspect(x) {
  const t = performance.now()
  const path = solve(x.pieces, x.size)
  const ms = performance.now() - t
  if (!path || path.length !== x.optimal) return null
  const bentMoves = path.filter((m) => x.pieces[m.i].shape !== 'I').length
  return { ms, bentMoves, bent: x.pieces.filter((p) => p.shape !== 'I').length, hasU: x.pieces.some((p) => p.shape === 'U') }
}

export const band = (optimal) => (optimal <= 7 ? 'E' : optimal <= 13 ? 'M' : optimal <= 21 ? 'H' : 'V')

// Straight pieces are stored as [row, col, length, dir]; bent ones as [row, col, dir, cells].
export const pack = (x) => ({
  ...(x.size !== 6 ? { n: x.size } : {}),
  optimal: x.optimal,
  pieces: x.pieces.map((p) => (p.shape === 'I' ? [p.r, p.c, p.len, p.dir] : [p.r, p.c, p.dir, p.cells])),
})
