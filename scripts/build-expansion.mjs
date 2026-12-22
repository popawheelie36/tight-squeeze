// Builds levels 41-80 (bent pieces, then 7x7, then 8x8) from generator pools and writes them into levels.json.
//   node scripts/build-expansion.mjs <poolDir>     (expects a1.txt a2.txt b.txt c.txt in that folder)
// Each pack follows an order that eases in and then climbs. Every chosen puzzle is re-solved first, must use
// its bent pieces in the best solution, and must solve quickly enough that hints stay snappy on a phone.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { readPool, inspect, band, pack } from './pool.mjs'

const dir = process.argv[2]
let seed = 80
const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296
const MAX_HINT_MS = 260

function candidates(files, { needBentMoves, allowU = true, maxPieces = 99 }) {
  const all = files.flatMap((f) => readPool(`${dir}/${f}`)).sort(() => rnd() - 0.5)
  const byBand = { E: [], M: [], H: [], V: [] }
  const want = { E: 60, M: 80, H: 80, V: 400 }
  for (const x of all) {
    const b = band(x.optimal)
    if (byBand[b].length >= want[b] || x.pieces.length > maxPieces) continue
    const info = inspect(x)
    if (!info || info.ms > MAX_HINT_MS) continue
    if (info.bentMoves < (b === 'E' ? 1 : needBentMoves)) continue
    if (!allowU && info.hasU) continue
    byBand[b].push({ ...x, ...info })
  }
  for (const b in byBand) byBand[b].sort((p, q) => p.optimal - q.optimal || p.pieces.length - q.pieces.length)
  return byBand
}
// Take `count` puzzles spread across a band; `from`..`to` (0-1) picks which part of the band to draw from.
function take(list, count, from = 0, to = 1, used) {
  const out = []
  for (let i = 0; i < count; i++) {
    let idx = Math.floor((from + ((i + 0.5) / count) * (to - from)) * list.length)
    while (idx < list.length && used.has(list[idx])) idx++
    if (idx >= list.length) { idx = list.length - 1; while (idx >= 0 && used.has(list[idx])) idx-- }
    if (idx < 0) throw new Error('pool too small')
    used.add(list[idx]); out.push(list[idx])
  }
  return out.sort((p, q) => p.optimal - q.optimal)
}
function build(order, pools, veryHardRange = [0, 1]) {
  const used = new Set()
  const need = { E: 0, M: 0, H: 0, V: 0 }
  for (const k of order) need[k]++
  const got = {}
  for (const k of 'EMHV') got[k] = need[k] ? take(pools[k], need[k], k === 'V' ? veryHardRange[0] : 0.1, k === 'V' ? veryHardRange[1] : 0.95, used) : []
  return [...order].map((k) => got[k].shift())
}

const intro = candidates(['a1.txt'], { needBentMoves: 2, allowU: false, maxPieces: 9 })
const bent6 = candidates(['a2.txt'], { needBentMoves: 2 })
const big7 = candidates(['b.txt', 'b_probe.txt'], { needBentMoves: 2 })
const giant8 = candidates(['c.txt', 'c2.txt', 'c3.txt', 'c4.txt'].filter((f) => existsSync(`${dir}/${f}`)), { needBentMoves: 2 })
for (const [name, p] of Object.entries({ intro, bent6, big7, giant8 })) console.log(name, Object.entries(p).map(([k, v]) => `${k}:${v.length}${v.length ? ` (${v[0].optimal}-${v[v.length - 1].optimal})` : ''}`).join('  '))

const packA = [...build('EEME', intro), ...build('MMHMHHVV', bent6, [0.3, 1])]
const packB = build('EEMMEMHMHHVHVV', big7, [0.4, 1])
const packC = build('EMMHMHHVHVVVVV', giant8, [0.2, 1])
const added = [...packA, ...packB, ...packC]

const file = new URL('../src/game/levels.json', import.meta.url)
const data = JSON.parse(readFileSync(file))
data.campaign = [...data.campaign.slice(0, 40), ...added.map(pack)]
writeFileSync(file, JSON.stringify(data))
console.log('levels 41-80 optimal moves:', added.map((x) => x.optimal).join(','))
console.log('board sizes             :', added.map((x) => x.size).join(','))
console.log('pieces                  :', added.map((x) => x.pieces.length).join(','))
console.log('slowest hint solve here :', Math.round(Math.max(...added.map((x) => x.ms))) + 'ms')
