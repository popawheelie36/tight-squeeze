// Five original themes. Each level uses one of them, so the pieces and board change as you go.
// Every piece is built from stacked "parts" (wheels, body, cabin, funnel...), each with its own height,
// which is what gives the pieces a sculpted 3D shape on the tilted board.
// Artwork is drawn facing right in a box W x 100 (100 = one board square); vertical pieces are rotated.
export const INK = '#1B2340'
const GLASS = '#1E2B4D'
const GLASS_TOP = '#31477A'

export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16)
  const t = amt < 0 ? 0 : 255
  const a = Math.abs(amt)
  const ch = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(v + (t - v) * a))
  return '#' + ch.map((v) => v.toString(16).padStart(2, '0')).join('')
}

// ---- path helpers ----
const rr = (x, y, w, h, r) =>
  `M${x + r},${y}h${w - 2 * r}a${r},${r} 0 0 1 ${r},${r}v${h - 2 * r}a${r},${r} 0 0 1 ${-r},${r}h${-(w - 2 * r)}a${r},${r} 0 0 1 ${-r},${-r}v${-(h - 2 * r)}a${r},${r} 0 0 1 ${r},${-r}z`
const oval = (cx, cy, rx, ry = rx) => `M${cx - rx},${cy}a${rx},${ry} 0 1 0 ${rx * 2},0a${rx},${ry} 0 1 0 ${-rx * 2},0z`
export function starPath(cx, cy, R) {
  let d = ''
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? R * 0.45 : R
    const a = (Math.PI / 5) * i - Math.PI / 2
    d += `${i ? 'L' : 'M'}${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`
  }
  return d + 'Z'
}

// A part: outline `sil`, extruded from height z0 to z1 (in board squares), drawn as `n` side slices plus a top face.
// `side` colors the walls (a color, or a function of how far up the wall we are, 0..1).
const part = (sil, z0, z1, n, side, top, gloss = false) => ({ sil, z0, z1, n, side, top, gloss })
// The raised star badge that marks the piece you have to free.
const starBadge = (x, z, R = 19) =>
  part(starPath(x, 50, R), z, z + 0.06, 1, INK, <path d={starPath(x, 50, R)} fill="#fff" stroke={INK} strokeWidth="4" strokeLinejoin="round" />)
const walls = (c) => (t) => (t < 0.4 ? c.darker : c.dark)

// ---------- cars and trucks ----------
function car(W, c, hero) {
  const long = W > 200
  const body = rr(5, 15, W - 10, 70, 20)
  const axles = long ? [52, 128, W - 58] : [W * 0.21, W * 0.77]
  const wheels = axles.map((x) => rr(x - 18, 7, 36, 15, 6) + rr(x - 18, 78, 36, 15, 6)).join('')
  const parts = [
    part(wheels, 0, 0.19, 2, '#10142a', <path d={wheels} fill="#2A3049" />),
    part(body, 0.08, long ? 0.3 : 0.37, 4, walls(c), (
      <>
        <path d={body} fill={c.fill} stroke={c.dark} strokeWidth="3" />
        <path d={`M${W - 50},22Q${W - 36},50 ${W - 50},78`} fill="none" stroke={c.dark} strokeWidth="2.5" opacity=".55" />
        <path d="M32,24Q22,50 32,76" fill="none" stroke={c.dark} strokeWidth="2.5" opacity=".55" />
        <rect x={W - 14} y="23" width="8" height="13" rx="3" fill="#FFF3B0" stroke={c.dark} strokeWidth="1.5" />
        <rect x={W - 14} y="64" width="8" height="13" rx="3" fill="#FFF3B0" stroke={c.dark} strokeWidth="1.5" />
        <rect x="6" y="23" width="7" height="13" rx="3" fill="#FF4D4D" />
        <rect x="6" y="64" width="7" height="13" rx="3" fill="#FF4D4D" />
        {!long && <path d={`M${W * 0.5},16v9M${W * 0.5},75v9`} stroke={c.dark} strokeWidth="2.5" opacity=".6" />}
      </>
    ), true),
  ]
  if (long) {
    const box = rr(12, 13, W - 112, 74, 8)
    const cab = rr(W - 94, 19, 64, 62, 13)
    parts.push(
      part(box, 0.3, 0.74, 5, (t) => (t < 0.25 ? c.darker : shade(c.base, 0.18)), (
        <>
          <path d={box} fill={c.light} stroke={c.dark} strokeWidth="3" />
          {[0, 1, 2, 3, 4].map((k) => <path key={k} d={`M${38 + k * 34},17v66`} stroke={c.dark} strokeWidth="3" opacity=".3" />)}
          <path d={rr(20, 21, W - 128, 58, 5)} fill="none" stroke="#fff" strokeWidth="2" opacity=".5" />
        </>
      ), true),
      part(cab, 0.3, 0.58, 3, (t) => (t < 0.4 ? c.dark : GLASS), (
        <>
          <path d={cab} fill={GLASS_TOP} />
          <path d={rr(W - 90, 24, 44, 52, 9)} fill={c.fill} stroke={c.dark} strokeWidth="2.5" />
          <path d={`M${W - 40},30q5,20 0,40`} fill="none" stroke="#fff" strokeWidth="2.5" opacity=".55" strokeLinecap="round" />
        </>
      ), true),
    )
    if (hero) parts.push(starBadge(W - 68, 0.585, 16))
  } else {
    const cab = rr(W * 0.24, 21, W * 0.48, 58, 15)
    parts.push(
      part(cab, 0.37, 0.6, 3, (t) => (t < 0.4 ? c.dark : GLASS), (
        <>
          <path d={cab} fill={GLASS_TOP} />
          <path d={rr(W * 0.24 + 17, 26, W * 0.48 - 31, 48, 10)} fill={c.fill} stroke={c.dark} strokeWidth="2.5" />
          <path d={`M${W * 0.72 - 6},31q5,19 0,38`} fill="none" stroke="#fff" strokeWidth="2.5" opacity=".6" strokeLinecap="round" />
        </>
      ), true),
    )
    if (hero) parts.push(starBadge(W * 0.24 + 17 + (W * 0.48 - 31) / 2, 0.605, 17))
  }
  return { parts, shadow: body + wheels }
}

// ---------- boats ----------
const hull = (W, i = 0) =>
  `M${8 + i},${26 + i}Q${8 + i},${14 + i} ${20 + i},${14 + i}L${W - 54},${14 + i}Q${W - 16 - i},${28 + i * 0.4} ${W - 5 - i * 1.7},50Q${W - 16 - i},${72 - i * 0.4} ${W - 54},${86 - i}L${20 + i},${86 - i}Q${8 + i},${86 - i} ${8 + i},${74 - i}Z`
function boat(W, c, hero) {
  const long = W > 200
  const h = hull(W)
  const cabW = long ? 82 : 56
  const cabin = rr(28, 29, cabW, 42, 10)
  const planks = []
  for (let y = 31; y < 72; y += 9.5) planks.push(y)
  const parts = [
    part(h, 0, 0.33, 5, (t) => (t < 0.3 ? shade(c.base, -0.62) : t > 0.75 ? '#F4F6FA' : c.dark), (
      <>
        <path d={h} fill={c.fill} stroke={c.dark} strokeWidth="3" />
        <path d={hull(W, 9)} fill="#E8C48C" stroke="#B98B50" strokeWidth="2" />
        {planks.map((y) => <path key={y} d={`M19,${y}H${W - 34 - Math.abs(50 - y) * 0.9}`} stroke="#B98B50" strokeWidth="1.6" opacity=".7" />)}
        <circle cx={W - 34} cy="50" r="4.5" fill={INK} opacity=".75" />
      </>
    ), true),
    part(cabin, 0.33, 0.62, 3, (t) => (t > 0.35 && t < 0.65 ? GLASS : '#DDE3EC'), (
      <>
        <path d={cabin} fill="#fff" stroke="#AEB8CA" strokeWidth="3" />
        <path d={rr(35, 36, cabW - 14, 28, 6)} fill={c.fill} opacity=".9" />
        <path d={rr(35, 36, cabW - 14, 28, 6)} fill="none" stroke={c.dark} strokeWidth="2" />
      </>
    ), true),
  ]
  if (hero) {
    const fx = 28 + cabW + 20
    parts.push(
      part(oval(fx, 50, 11), 0.33, 0.78, 4, (t) => (t > 0.55 && t < 0.85 ? c.base : INK), (
        <>
          <path d={oval(fx, 50, 11)} fill={INK} />
          <path d={oval(fx, 50, 6)} fill="#0B0F1F" />
        </>
      )),
      starBadge(28 + cabW / 2, 0.625, 15),
    )
  } else if (long) {
    const crates = [rr(124, 31, 32, 38, 4), rr(162, 31, 32, 38, 4)]
    crates.forEach((d, k) =>
      parts.push(part(d, 0.33, 0.52 + k * 0.08, 2, shade('#C98B4A', -0.35 - k * 0.1), (
        <>
          <path d={d} fill={k ? '#D9A066' : '#C98B4A'} stroke="#8A5A2B" strokeWidth="2.5" />
          <path d={`M${124 + k * 38 + 6},37l20,26m0,-26l-20,26`} stroke="#8A5A2B" strokeWidth="2.5" opacity=".7" />
        </>
      ))),
    )
  } else {
    const motor = rr(1, 40, 13, 20, 4)
    parts.push(part(motor, 0.1, 0.4, 2, '#10142a', <path d={motor} fill="#3A4160" />))
  }
  return { parts, shadow: h }
}

// ---------- trains ----------
function train(W, c, hero) {
  const long = W > 200
  const couplers = rr(0, 43, 9, 14, 2) + rr(W - 9, 43, 9, 14, 2)
  const frame = rr(6, 17, W - 12, 66, 9)
  const trucks = (long ? [48, W / 2, W - 48] : [48, W - 48]).map((x) => rr(x - 24, 8, 48, 13, 5) + rr(x - 24, 79, 48, 13, 5)).join('')
  const parts = [part(trucks, 0, 0.16, 2, '#10142a', <path d={trucks} fill="#2A3049" />)]
  const ribs = []
  for (let x = 26; x < W - 16; x += 22) ribs.push(x)
  if (hero) {
    const boiler = rr(W * 0.36, 24, W * 0.57, 52, 26)
    const cab = rr(11, 18, W * 0.32, 64, 8)
    parts.push(
      part(frame + couplers, 0.06, 0.3, 3, '#232A45', <path d={frame + couplers} fill="#3A4366" stroke="#232A45" strokeWidth="3" />),
      part(boiler, 0.3, 0.64, 4, (t) => (t < 0.3 ? c.darker : t > 0.8 ? c.base : c.dark), (
        <>
          <path d={boiler} fill={c.fill} stroke={c.dark} strokeWidth="3" />
          {[0.5, 0.68, 0.86].map((f) => <path key={f} d={`M${W * f},25v50`} stroke={c.dark} strokeWidth="3" opacity=".45" />)}
        </>
      ), true),
      part(cab, 0.3, 0.8, 5, (t) => (t > 0.45 && t < 0.85 ? GLASS : c.dark), (
        <>
          <path d={cab} fill={c.fill} stroke={c.dark} strokeWidth="3" />
          <path d={rr(17, 24, W * 0.32 - 12, 52, 5)} fill="none" stroke="#fff" strokeWidth="2" opacity=".45" />
        </>
      ), true),
      part(oval(W - 44, 50, 13), 0.64, 0.95, 3, INK, (
        <>
          <path d={oval(W - 44, 50, 13)} fill={INK} />
          <path d={oval(W - 44, 50, 7)} fill="#0B0F1F" />
        </>
      )),
      part(oval(W * 0.62, 50, 10), 0.64, 0.76, 1, '#B98300', <path d={oval(W * 0.62, 50, 10)} fill="#FFD75A" stroke="#B98300" strokeWidth="2.5" />),
      starBadge(11 + W * 0.16, 0.805, 16),
    )
  } else if (long) {
    const tank = rr(15, 23, W - 30, 54, 27)
    parts.push(
      part(frame + couplers, 0.06, 0.26, 2, '#232A45', <path d={frame + couplers} fill="#3A4366" stroke="#232A45" strokeWidth="3" />),
      part(tank, 0.26, 0.66, 5, (t) => (t < 0.3 ? c.darker : t > 0.8 ? c.base : c.dark), (
        <>
          <path d={tank} fill={c.fill} stroke={c.dark} strokeWidth="3" />
          {[0.2, 0.4, 0.6, 0.8].map((f) => <path key={f} d={`M${W * f},24v52`} stroke={c.dark} strokeWidth="3" opacity=".4" />)}
          <path d={`M36,36H${W - 36}`} stroke="#fff" strokeWidth="5" opacity=".35" strokeLinecap="round" />
        </>
      ), true),
    )
    ;[0.3, 0.5, 0.7].forEach((f) =>
      parts.push(part(oval(W * f, 50, 10), 0.66, 0.75, 1, c.darker, <path d={oval(W * f, 50, 10)} fill={c.light} stroke={c.dark} strokeWidth="2.5" />)),
    )
  } else {
    const walk = rr(16, 40, W - 32, 20, 5)
    parts.push(
      part(frame + couplers, 0.06, 0.62, 6, (t) => (t < 0.2 ? '#232A45' : t > 0.85 ? c.base : c.dark), (
        <>
          <path d={frame + couplers} fill={c.fill} stroke={c.dark} strokeWidth="3" />
          {ribs.map((x) => <path key={x} d={`M${x},19v62`} stroke={c.dark} strokeWidth="2.5" opacity=".38" />)}
        </>
      ), true),
      part(walk, 0.62, 0.69, 1, c.darker, (
        <>
          <path d={walk} fill={c.light} stroke={c.dark} strokeWidth="2.5" />
          {ribs.map((x) => <path key={x} d={`M${x},42v16`} stroke={c.dark} strokeWidth="2" opacity=".4" />)}
        </>
      )),
    )
  }
  return { parts, shadow: frame + trucks }
}

// ---------- spaceships (they hover just off the deck) ----------
function ship(W, c, hero) {
  const long = W > 200
  const body = `M12,32L34,13L${W - 60},22Q${W - 14},35 ${W - 5},50Q${W - 14},65 ${W - 60},78L34,87L12,68L22,50Z`
  const dome = oval(W - 60, 50, 22, 14)
  const fins = rr(16, 16, 40, 10, 4) + rr(16, 74, 40, 10, 4)
  const flame = 'M24,37L0,44L16,50L0,56L24,63Z'
  const parts = [
    part(oval(W / 2, 50, W / 2 - 14, 30), 0.012, 0.012, 0, null, <path d={oval(W / 2, 50, W / 2 - 14, 30)} fill="#7FE7FF" opacity=".28" />),
    part(flame, 0.22, 0.22, 0, null, (
      <>
        <path d={flame} fill="#FF9F43" />
        <path d="M24,43L10,47L18,50L10,53L24,57Z" fill="#FFF3B0" />
      </>
    )),
    part(body, 0.12, 0.4, 4, walls(c), (
      <>
        <path d={body} fill={c.fill} stroke={c.dark} strokeWidth="3" strokeLinejoin="round" />
        <path d={`M42,50H${W - 96}`} stroke={c.light} strokeWidth="18" strokeLinecap="round" />
        <path d={`M48,30L${W - 78},34M48,70L${W - 78},66`} stroke={c.dark} strokeWidth="2.5" opacity=".5" strokeLinecap="round" />
        <circle cx="32" cy="22" r="4" fill="#FF4D4D" />
        <circle cx="32" cy="78" r="4" fill="#5CFFB0" />
      </>
    ), true),
    part(dome, 0.4, 0.58, 3, '#1F6E8C', (
      <>
        <path d={dome} fill="#7FE7FF" stroke="#1F6E8C" strokeWidth="3" />
        <path d={`M${W - 70},42q14,-4 22,4`} fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".85" />
      </>
    )),
    part(fins, 0.4, 0.7, 3, c.darker, <path d={fins} fill={c.light} stroke={c.dark} strokeWidth="2.5" />),
  ]
  if (long && !hero) [96, 146].forEach((x) => parts.push(part(oval(x, 50, 12), 0.4, 0.5, 1, c.darker, <path d={oval(x, 50, 12)} fill={c.dark} stroke={c.darker} strokeWidth="2.5" />)))
  if (hero) parts.push(starBadge(long ? W * 0.38 : 80, 0.405, 16))
  return { parts, shadow: body }
}

// ---------- chunky wooden toy blocks ----------
function block(W, c, hero) {
  const body = rr(5, 9, W - 10, 82, 16)
  const cells = Math.round(W / 100)
  const parts = [
    part(body, 0, 0.54, 7, (t) => shade(c.base, -0.5 + 0.24 * t + (Math.round(t * 8) % 2) * 0.035), (
      <>
        <path d={body} fill={c.fill} stroke={c.dark} strokeWidth="3" />
        <path d={rr(13, 17, W - 26, 66, 10)} fill={c.light} opacity=".4" />
        {[26, 41, 58, 73].map((y, k) => (
          <path key={y} d={`M18,${y}Q${W * 0.3},${y + (k % 2 ? 5 : -5)} ${W * 0.55},${y}T${W - 18},${y}`} fill="none" stroke={c.dark} strokeWidth="1.6" opacity=".28" />
        ))}
      </>
    ), true),
  ]
  if (hero) {
    parts.push(part(starPath(W / 2, 50, 25), 0.54, 0.64, 2, INK, <path d={starPath(W / 2, 50, 25)} fill="#fff" stroke={INK} strokeWidth="4" strokeLinejoin="round" />))
  } else {
    for (let k = 0; k < cells; k++) {
      const cx = 50 + k * 100
      const kind = (k + cells) % 3
      const d = kind === 0 ? oval(cx, 50, 16) : kind === 1 ? `M${cx},31L${cx + 19},65H${cx - 19}Z` : rr(cx - 15, 35, 30, 30, 6)
      parts.push(part(d, 0.54, 0.63, 1, c.darker, <path d={d} fill={c.light} stroke={c.dark} strokeWidth="2.5" strokeLinejoin="round" />))
    }
  }
  return { parts, shadow: body }
}

export const THEMES = [
  {
    id: 'harbor', name: 'Harbor', hero: 'tugboat', exit: 'open water', art: boat, motion: 'bob',
    page: '#D8F1F5', text: INK, floor: '#2E9BCB', frame: '#B9793F', frameDark: '#7C4D24',
    palette: ['#FF6A55', '#F3F5F8', '#2ED3A0', '#9B6BFF', '#FF7AC8', '#FF9F43', '#1B4F8F'],
  },
  {
    id: 'lot', name: 'Parking lot', hero: 'car', exit: 'the street', art: car,
    page: '#E6E9EF', text: INK, floor: '#4A5162', frame: '#DADFE8', frameDark: '#9AA3B5',
    palette: ['#57B8FF', '#2ED3A0', '#FF7AC8', '#9B6BFF', '#F3F5F8', '#FF6A55', '#5EEAD4'],
  },
  {
    id: 'rail', name: 'Rail yard', hero: 'engine', exit: 'the main line', art: train,
    page: '#F6E2CF', text: INK, floor: '#9A8166', frame: '#5B6478', frameDark: '#373E4E',
    palette: ['#3A86FF', '#2ED3A0', '#6D597A', '#F3F5F8', '#E63946', '#118AB2', '#8AC926'],
  },
  {
    id: 'space', name: 'Space hangar', hero: 'shuttle', exit: 'the launch door', art: ship, motion: 'hover',
    page: '#1D1B3F', text: '#FFFFFF', dark: true, floor: '#25224F', frame: '#8D93B8', frameDark: '#565B80',
    palette: ['#57B8FF', '#FF7AC8', '#2ED3A0', '#C8B6FF', '#F3F5F8', '#FF6A55', '#5EEAD4'],
  },
  {
    id: 'toys', name: 'Toy box', hero: 'star block', exit: 'the shelf', art: block,
    page: '#FFE9C9', text: INK, floor: '#E7C08A', frame: '#FF6A55', frameDark: '#B8402F',
    palette: ['#3A86FF', '#2ED3A0', '#9B6BFF', '#FF7AC8', '#118AB2', '#E63946', '#8AC926'],
  },
]
export const themeFor = (n) => THEMES[((n % THEMES.length) + THEMES.length) % THEMES.length]

// Unlockable paint jobs for the hero piece.
export const PAINTS = [
  { id: 'sunny', name: 'Sunny', cost: 0, stops: ['#FFC83D'] },
  { id: 'coral', name: 'Coral', cost: 60, stops: ['#FF6A55'] },
  { id: 'mint', name: 'Mint', cost: 60, stops: ['#2ED3A0'] },
  { id: 'grape', name: 'Grape', cost: 100, stops: ['#9B6BFF'] },
  { id: 'gum', name: 'Bubblegum', cost: 100, stops: ['#FF7AC8'] },
  { id: 'night', name: 'Midnight', cost: 150, stops: ['#3B4578'] },
  { id: 'gold', name: 'Solid gold', cost: 250, stops: ['#FFE98A', '#F5B700', '#FFE98A', '#C98A00'] },
  { id: 'rainbow', name: 'Rainbow', cost: 400, stops: ['#FF6A55', '#FFC83D', '#2ED3A0', '#57B8FF', '#9B6BFF'] },
]
export const paintById = (id) => PAINTS.find((p) => p.id === id) || PAINTS[0]

export const EFFECTS = [
  { id: 'confetti', name: 'Confetti', cost: 0 },
  { id: 'stars', name: 'Shooting stars', cost: 120 },
  { id: 'bubbles', name: 'Bubbles', cost: 120 },
  { id: 'fireworks', name: 'Fireworks', cost: 300 },
]

// Shared gradients, drawn once at the top of the app and referenced by every piece.
export function ArtDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        {/* soft light across the short side of a piece, so tops read as slightly rounded */}
        <linearGradient id="tsq-gloss" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity=".16" />
          <stop offset=".22" stopColor="#fff" stopOpacity=".3" />
          <stop offset=".5" stopColor="#fff" stopOpacity=".04" />
          <stop offset="1" stopColor="#000" stopOpacity=".22" />
        </linearGradient>
        {PAINTS.map((p) => (
          <linearGradient key={p.id} id={`tsq-paint-${p.id}`} x1="0" y1="0" x2="1" y2="0.6">
            {p.stops.map((s, i) => <stop key={i} offset={p.stops.length > 1 ? i / (p.stops.length - 1) : 0} stopColor={s} />)}
          </linearGradient>
        ))}
      </defs>
    </svg>
  )
}

// Work out the colors and parts for one piece.
export function buildPiece({ theme, len, color, hero, paint }) {
  const base = hero ? paint.stops[0] : color
  const c = { base, fill: hero ? `url(#tsq-paint-${paint.id})` : base, dark: shade(base, -0.3), darker: shade(base, -0.5), light: shade(base, 0.38) }
  return theme.art(len * 100, c, hero)
}
export const artTransform = (len, vertical, flip) => {
  const W = len * 100
  let tf = flip ? `translate(${W},0) scale(-1,1)` : ''
  if (vertical) tf = `translate(100,0) rotate(90) ${tf}`
  return { viewBox: vertical ? `0 0 100 ${W}` : `0 0 ${W} 100`, tf: tf || undefined }
}
export const PartTop = ({ p }) => (
  <>
    {p.top}
    {p.gloss && <path d={p.sil} fill="url(#tsq-gloss)" />}
  </>
)

// Flat top-down picture of a piece (used in the shop).
export function PieceArt({ theme, len, vertical, color, hero, paint, style, className }) {
  const { parts } = buildPiece({ theme, len, color, hero, paint })
  const { viewBox, tf } = artTransform(len, vertical, false)
  return (
    <svg viewBox={viewBox} className={className} style={style} aria-hidden="true">
      <g transform={tf}>{parts.map((p, i) => <PartTop key={i} p={p} />)}</g>
    </svg>
  )
}
