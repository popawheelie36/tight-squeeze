// Core puzzle rules + solver.
// A piece is { r, c, dir, cells } where (r, c) is the top-left of its bounding box, `cells` lists the squares it
// covers as [rowOffset, colOffset], and dir is 'h' (slides left/right) or 'v' (slides up/down).
// Straight pieces also carry `len`; bent ones have shape 'L' or 'U'. Every piece slides along one direction only.
// Piece 0 is always the hero: straight, horizontal, 2 long. The exit is on the right edge of its row.
// Boards are square: `size` is 6, 7 or 8.

export function makePiece(r, c, dir, cells) {
  const straight = cells.every(([dr, dc]) => (dir === 'h' ? dr === 0 : dc === 0))
  const h = Math.max(...cells.map((x) => x[0])) + 1
  const w = Math.max(...cells.map((x) => x[1])) + 1
  return { r, c, dir, cells, h, w, shape: straight ? 'I' : cells.length === 5 ? 'U' : 'L', len: dir === 'h' ? w : h }
}
export const straightPiece = (r, c, len, dir) =>
  makePiece(r, c, dir, Array.from({ length: len }, (_, k) => (dir === 'h' ? [0, k] : [k, 0])))

export const posOf = (p) => (p.dir === 'h' ? p.c : p.r)
export const withPos = (p, pos) => (p.dir === 'h' ? { ...p, c: pos } : { ...p, r: pos })

export function occupancy(pieces, size, skip = -1) {
  const grid = new Int8Array(size * size).fill(-1)
  pieces.forEach((p, i) => {
    if (i === skip) return
    for (const [dr, dc] of p.cells) grid[(p.r + dr) * size + p.c + dc] = i
  })
  return grid
}

// How far piece i can slide: returns [minPos, maxPos] along its direction.
export function slideRange(pieces, i, size) {
  const grid = occupancy(pieces, size, i)
  const p = pieces[i]
  const free = (pos) => {
    if (pos < 0 || pos + p.len > size) return false
    for (const [dr, dc] of p.cells) {
      const r = p.dir === 'h' ? p.r + dr : pos + dr
      const c = p.dir === 'h' ? pos + dc : p.c + dc
      if (grid[r * size + c] !== -1) return false
    }
    return true
  }
  let min = posOf(p)
  while (free(min - 1)) min--
  let max = posOf(p)
  while (free(max + 1)) max++
  return [min, max]
}

export const isSolved = (pieces, size) => pieces[0].c + pieces[0].len === size

// Shortest solution (one move = one piece slid any distance). Returns a list of { i, to }, or null.
// Written for speed: positions live in flat typed arrays, because the big boards can have 100,000+ arrangements.
export function solve(pieces, size, limit = 400000) {
  if (isSolved(pieces, size)) return []
  const n = pieces.length
  const horiz = pieces.map((p) => p.dir === 'h')
  const fixed = pieces.map((p) => (p.dir === 'h' ? p.r : p.c))
  const ext = pieces.map((p) => p.len)
  // each piece's squares as flat offsets from (pos along its direction)
  const cellA = pieces.map((p) => p.cells.map(([dr, dc]) => (p.dir === 'h' ? (p.r + dr) * size + dc : dr * size + p.c + dc)))
  const step = pieces.map((p) => (p.dir === 'h' ? 1 : size))
  const goal = size - ext[0]

  let cap = 4096
  let store = new Uint8Array(cap * n)
  let parent = new Int32Array(cap)
  let via = new Uint16Array(cap) // piece * 8 + destination
  const seen = new Map()
  const CH = '01234567'
  const keyAt = (base) => { let k = ''; for (let i = 0; i < n; i++) k += CH[store[base + i]]; return k }
  for (let i = 0; i < n; i++) store[i] = posOf(pieces[i])
  parent[0] = -1
  seen.set(keyAt(0), 0)
  let count = 1
  const grid = new Int8Array(size * size)

  for (let head = 0; head < count; head++) {
    const base = head * n
    grid.fill(-1)
    for (let i = 0; i < n; i++) { const o = store[base + i] * step[i]; for (const a of cellA[i]) grid[a + o] = i }
    for (let i = 0; i < n; i++) {
      const p = store[base + i]
      for (let d = -1; d <= 1; d += 2) {
        for (let q = p + d; q >= 0 && q + ext[i] <= size; q += d) {
          let ok = true
          const o = q * step[i]
          for (const a of cellA[i]) { const v = grid[a + o]; if (v !== -1 && v !== i) { ok = false; break } }
          if (!ok) break
          if (count === cap) {
            cap *= 2
            const s2 = new Uint8Array(cap * n); s2.set(store); store = s2
            const p2 = new Int32Array(cap); p2.set(parent); parent = p2
            const v2 = new Uint16Array(cap); v2.set(via); via = v2
          }
          const nb = count * n
          store.copyWithin(nb, base, base + n)
          store[nb + i] = q
          const k = keyAt(nb)
          if (seen.has(k)) continue
          seen.set(k, count)
          parent[count] = head
          via[count] = i * 8 + q
          if (i === 0 && q === goal) {
            const path = []
            for (let s = count; parent[s] !== -1; s = parent[s]) path.unshift({ i: via[s] >> 3, to: via[s] & 7 })
            return path
          }
          count++
          if (count > limit) return null
        }
      }
    }
  }
  return null
}
