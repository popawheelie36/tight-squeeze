// Turns the raw output of scripts/gen.c into src/game/levels.json.
//   gcc -O3 -o gen scripts/gen.c && ./gen 1 60 > pool.txt && node scripts/generate-levels.mjs pool.txt
// Every chosen puzzle is re-solved here with the game's own solver before it is written out.
import { readFileSync, writeFileSync } from 'node:fs'
import { solve } from '../src/game/engine.js'

let seed = 20261220
const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296

const seen = new Set()
const all = []
for (const line of readFileSync(process.argv[2], 'utf8').trim().split('\n')) {
  const t = line.split(' ')
  const optimal = +t[0]
  const pieces = []
  for (let i = 2; i < t.length; i += 4) pieces.push({ r: +t[i], c: +t[i + 1], len: +t[i + 2], dir: t[i + 3] })
  const key = pieces.map((p) => `${p.dir}${p.r}${p.c}${p.len}`).sort().join('')
  if (seen.has(key)) continue
  seen.add(key)
  all.push({ optimal, pieces })
}

const used = new Set()
// Evenly spaced picks across a difficulty band so each tier ramps smoothly.
function pick(lo, hi, count, maxPieces = 99) {
  const pool = all
    .filter((x) => x.optimal >= lo && x.optimal <= hi && x.pieces.length <= maxPieces && !used.has(x))
    .sort((a, b) => a.optimal - b.optimal || rnd() - 0.5)
  const out = []
  for (let i = 0; i < count; i++) {
    const x = pool[Math.floor(((i + 0.5) / count) * pool.length)]
    if (x && !used.has(x)) { used.add(x); out.push(x) }
  }
  return out
}
const ramp = (xs) => xs.sort((a, b) => a.optimal - b.optimal || a.pieces.length - b.pieces.length)

// Ten each of Easy / Medium / Hard / Very hard, then dealt out in a mixed order:
// harder on average as the levels climb, with a few medium and hard ones early on.
const bands = {
  E: ramp([...pick(3, 4, 4, 7), ...pick(5, 7, 6, 9)]),
  M: ramp(pick(8, 13, 10)),
  H: ramp(pick(14, 21, 10)),
  V: ramp(pick(22, 60, 10)),
}
const ORDER = 'EEEMEMEHEM' + 'EMMHEMVEMH' + 'HMVHEHVMHV' + 'VHVMVHVVHV'
const campaign = [...ORDER].map((k) => bands[k].shift())
const daily = pick(7, 16, 120).sort(() => rnd() - 0.5)

for (const x of [...campaign, ...daily]) {
  const s = solve(x.pieces)
  if (!s || s.length !== x.optimal) throw new Error('verification failed for a puzzle')
}
const pack = (x) => ({ optimal: x.optimal, pieces: x.pieces.map((p) => [p.r, p.c, p.len, p.dir]) })
writeFileSync(new URL('../src/game/levels.json', import.meta.url), JSON.stringify({ campaign: campaign.map(pack), daily: daily.map(pack) }))
console.log('unique puzzles in pool:', all.length)
console.log('campaign optimal moves:', campaign.map((x) => x.optimal).join(','))
console.log('campaign piece counts :', campaign.map((x) => x.pieces.length).join(','))
console.log('daily:', daily.length, '- all verified by solver')
