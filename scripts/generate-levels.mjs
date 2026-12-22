// Turns the raw output of scripts/gen.c into src/game/levels.json.
// Builds the classic 40 levels and the daily pool (6x6, straight pieces only):
//   gcc -O3 -o gen scripts/gen.c && ./gen 1 60 6 4 14 30 0 0 0 > pool.txt && node scripts/generate-levels.mjs pool.txt
// Every chosen puzzle is re-solved here with the game's own solver before it is written out.
import { readFileSync, writeFileSync } from 'node:fs'
import { readPool, inspect, pack } from './pool.mjs'

let seed = 20261220
const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296
const all = readPool(process.argv[2])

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

for (const x of [...campaign, ...daily]) if (!inspect(x)) throw new Error('verification failed for a puzzle')
const file = new URL('../src/game/levels.json', import.meta.url)
const old = JSON.parse(readFileSync(file))
// keeps any expansion levels (41 and up) that are already in the file
writeFileSync(file, JSON.stringify({ campaign: [...campaign.map(pack), ...old.campaign.slice(40)], daily: daily.map(pack) }))
console.log('unique puzzles in pool:', all.length)
console.log('campaign optimal moves:', campaign.map((x) => x.optimal).join(','))
console.log('campaign piece counts :', campaign.map((x) => x.pieces.length).join(','))
console.log('daily:', daily.length, '- all verified by solver')
