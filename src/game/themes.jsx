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

// ---------- construction machines ----------
const STEEL = '#C3CAD8'
const STEEL_DARK = '#59627A'
const TIRE = '#10142a'
// crawler tracks down both sides, with tread bars on top
function tracks(x, w) {
  const d = rr(x, 6, w, 21, 9) + rr(x, 73, w, 21, 9)
  const bars = []
  for (let k = x + 9; k < x + w - 5; k += 9) bars.push(k)
  return part(d, 0, 0.21, 2, TIRE, (
    <>
      <path d={d} fill="#2A3049" />
      {bars.map((k) => <path key={k} d={`M${k},8v17M${k},75v17`} stroke="#0B0F1F" strokeWidth="3" />)}
    </>
  ))
}
const tyres = (xs) => {
  const d = xs.map((x) => rr(x - 21, 5, 42, 17, 7) + rr(x - 21, 78, 42, 17, 7)).join('')
  return part(d, 0, 0.23, 2, TIRE, (
    <>
      <path d={d} fill="#2A3049" />
      {xs.map((x) => [-10, 0, 10].map((o) => <path key={`${x}${o}`} d={`M${x + o},7v13M${x + o},80v13`} stroke="#0B0F1F" strokeWidth="3" />))}
    </>
  ))
}
const truckCab = (W, c) => {
  const cab = rr(W - 94, 17, 68, 66, 13)
  return [
    part(cab, 0.3, 0.6, 3, (t) => (t < 0.4 ? c.dark : GLASS), (
      <>
        <path d={cab} fill={GLASS_TOP} />
        <path d={rr(W - 90, 22, 46, 56, 9)} fill={c.fill} stroke={c.dark} strokeWidth="2.5" />
        <path d={`M${W - 37},29q5,21 0,42`} fill="none" stroke="#fff" strokeWidth="2.5" opacity=".55" strokeLinecap="round" />
      </>
    ), true),
    part(oval(W - 67, 50, 7), 0.6, 0.69, 1, '#B85C00', <path d={oval(W - 67, 50, 7)} fill="#FF9F43" stroke="#B85C00" strokeWidth="2" />),
  ]
}
function machine(W, c, hero, variant = 0) {
  const long = W > 200
  // The piece to free: an excavator with its boom and bucket reaching forward.
  if (hero) {
    const deck = rr(16, 21, 118, 58, 13)
    const cab = rr(74, 24, 54, 30, 8)
    const boom = rr(98, 57, W - 142, 16, 6)
    const bucket = `M${W - 50},42H${W - 16}L${W - 6},50L${W - 16},58L${W - 6},66L${W - 16},74L${W - 6},82H${W - 50}Z`
    return {
      shadow: rr(6, 6, W - 46, 88, 12) + bucket,
      parts: [
        tracks(6, W - 46),
        part(deck, 0.14, 0.46, 3, walls(c), (
          <>
            <path d={deck} fill={c.fill} stroke={c.dark} strokeWidth="3" />
            <path d={rr(16, 21, 26, 58, 11)} fill={c.dark} opacity=".55" />
            {[56, 64, 72].map((y) => <path key={y} d={`M48,${y}h22`} stroke={c.dark} strokeWidth="2.5" opacity=".55" strokeLinecap="round" />)}
          </>
        ), true),
        part(cab, 0.46, 0.76, 3, (t) => (t < 0.3 ? c.dark : GLASS), (
          <>
            <path d={cab} fill={GLASS_TOP} />
            <path d={rr(78, 28, 38, 22, 5)} fill={c.fill} stroke={c.dark} strokeWidth="2.5" />
          </>
        ), true),
        part(boom, 0.46, 0.7, 3, c.dark, (
          <>
            <path d={boom} fill={c.fill} stroke={c.dark} strokeWidth="2.5" />
            <path d={`M108,65H${W - 60}`} stroke={STEEL} strokeWidth="4" strokeLinecap="round" />
          </>
        )),
        part(bucket, 0.05, 0.4, 3, STEEL_DARK, (
          <>
            <path d={bucket} fill={STEEL} stroke={STEEL_DARK} strokeWidth="3" strokeLinejoin="round" />
            <path d={oval(W - 34, 62, 13, 16)} fill="#7A4E27" />
            <circle cx={W - 38} cy="57" r="3" fill="#B58A5A" />
          </>
        )),
        starBadge(48, 0.465, 16),
      ],
    }
  }
  if (long && variant) {
    // cement mixer: striped drum on a truck
    const drum = rr(22, 15, W - 128, 70, 35)
    const stripes = []
    for (let x = 44; x < W - 120; x += 30) stripes.push(x)
    return {
      shadow: rr(8, 12, W - 16, 76, 10),
      parts: [
        tyres([52, 112, W - 62]),
        part(rr(8, 17, W - 16, 66, 8), 0.1, 0.3, 2, '#232A45', <path d={rr(8, 17, W - 16, 66, 8)} fill="#3A4366" stroke="#232A45" strokeWidth="3" />),
        part(drum, 0.3, 0.8, 6, (t) => (Math.round(t * 7) % 2 ? '#E9EDF4' : c.dark), (
          <>
            <path d={drum} fill={c.fill} stroke={c.dark} strokeWidth="3" />
            {stripes.map((x) => <path key={x} d={`M${x},18q16,32 0,64`} fill="none" stroke="#fff" strokeWidth="9" opacity=".8" />)}
          </>
        ), true),
        part(oval(16, 50, 12, 16), 0.3, 0.9, 3, STEEL_DARK, <path d={oval(16, 50, 12, 16)} fill={STEEL} stroke={STEEL_DARK} strokeWidth="3" />),
        ...truckCab(W, c),
      ],
    }
  }
  if (long) {
    // dump truck with a heaped load
    const bed = rr(9, 10, W - 110, 80, 8)
    return {
      shadow: rr(8, 10, W - 16, 80, 10),
      parts: [
        tyres([50, 110, W - 62]),
        part(rr(8, 17, W - 16, 66, 8), 0.1, 0.3, 2, '#232A45', <path d={rr(8, 17, W - 16, 66, 8)} fill="#3A4366" stroke="#232A45" strokeWidth="3" />),
        part(bed, 0.3, 0.72, 5, (t) => (t < 0.2 ? c.darker : Math.round(t * 6) % 2 ? c.dark : shade(c.base, -0.2)), (
          <>
            <path d={bed} fill={c.fill} stroke={c.dark} strokeWidth="3" />
            <path d={rr(19, 20, W - 130, 60, 5)} fill={c.darker} />
          </>
        ), true),
        part(oval(72, 50, 46, 25), 0.6, 0.8, 2, '#5E3B1C', (
          <>
            <path d={oval(72, 50, 46, 25)} fill="#8B5A2E" />
            {[[50, 44], [70, 58], [92, 46], [80, 38]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="4" fill="#B58A5A" />)}
          </>
        )),
        part(oval(134, 50, 40, 23), 0.6, 0.88, 3, '#5E3B1C', (
          <>
            <path d={oval(134, 50, 40, 23)} fill="#9C6B3E" />
            {[[120, 46], [140, 56], [150, 44]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="4" fill="#C9A273" />)}
          </>
        )),
        ...truckCab(W, c),
      ],
    }
  }
  if (variant) {
    // road roller: a big steel drum out front
    const drum = rr(W - 72, 11, 58, 78, 10)
    const body = rr(10, 21, W - 88, 58, 11)
    const canopy = rr(36, 25, 62, 50, 9)
    return {
      shadow: rr(8, 9, W - 20, 82, 10),
      parts: [
        tyres([40]),
        part(drum, 0, 0.4, 4, (t) => (t < 0.3 ? '#3C4458' : t > 0.75 ? '#8891A6' : STEEL_DARK), (
          <>
            <path d={drum} fill={STEEL} stroke={STEEL_DARK} strokeWidth="3" />
            <path d={`M${W - 58},13v74M${W - 43},13v74M${W - 28},13v74`} stroke={STEEL_DARK} strokeWidth="2.5" opacity=".45" />
          </>
        ), true),
        part(rr(W - 92, 38, 26, 24, 4), 0.1, 0.3, 1, STEEL_DARK, <path d={rr(W - 92, 38, 26, 24, 4)} fill={STEEL} stroke={STEEL_DARK} strokeWidth="2.5" />),
        part(body, 0.1, 0.44, 3, walls(c), (
          <>
            <path d={body} fill={c.fill} stroke={c.dark} strokeWidth="3" />
            {[30, 40, 60, 70].map((y) => <path key={y} d={`M16,${y}h14`} stroke={c.dark} strokeWidth="2.5" opacity=".55" strokeLinecap="round" />)}
          </>
        ), true),
        part(canopy, 0.44, 0.74, 3, (t) => (t < 0.3 ? c.dark : GLASS), (
          <>
            <path d={canopy} fill={c.fill} stroke={c.dark} strokeWidth="3" />
            <path d={rr(43, 32, 48, 36, 5)} fill="none" stroke="#fff" strokeWidth="2" opacity=".45" />
          </>
        ), true),
      ],
    }
  }
  // bulldozer: tracks, cab and a wide blade
  const body = rr(20, 23, W - 68, 54, 9)
  const cab = rr(28, 27, 62, 46, 8)
  const blade = `M${W - 30},7H${W - 16}Q${W - 6},50 ${W - 16},93H${W - 30}Q${W - 22},50 ${W - 30},7Z`
  const arms = rr(W - 54, 16, 30, 9, 3) + rr(W - 54, 75, 30, 9, 3)
  return {
    shadow: rr(8, 6, W - 44, 88, 12) + blade,
    parts: [
      tracks(8, W - 46),
      part(arms, 0.08, 0.26, 1, STEEL_DARK, <path d={arms} fill={STEEL} stroke={STEEL_DARK} strokeWidth="2" />),
      part(blade, 0.02, 0.42, 4, STEEL_DARK, <path d={blade} fill={STEEL} stroke={STEEL_DARK} strokeWidth="3" strokeLinejoin="round" />, true),
      part(body, 0.12, 0.42, 3, walls(c), (
        <>
          <path d={body} fill={c.fill} stroke={c.dark} strokeWidth="3" />
          {[0, 1, 2, 3].map((k) => <path key={k} d={`M${W - 92 + k * 10},30v40`} stroke={c.dark} strokeWidth="2.5" opacity=".5" strokeLinecap="round" />)}
        </>
      ), true),
      part(cab, 0.42, 0.72, 3, (t) => (t < 0.3 ? c.dark : GLASS), (
        <>
          <path d={cab} fill={GLASS_TOP} />
          <path d={rr(33, 32, 46, 36, 6)} fill={c.fill} stroke={c.dark} strokeWidth="2.5" />
        </>
      ), true),
      part(oval(W - 100, 36, 6), 0.42, 0.66, 2, INK, <path d={oval(W - 100, 36, 6)} fill={INK} />),
    ],
  }
}

// ---------- bent pieces (L and U shapes) ----------
// A bent piece is a real vehicle running along its long side, with something sticking out sideways at one end
// (L) or both ends (U): a fishing boat with its net out, a motorbike and sidecar, a street sweeper spraying,
// a crane car swinging a load, a ship with an alien latched on, a pipelayer carrying pipe.
// The vehicle shows which way the piece drives, exactly like the straight ones.

// -- vehicles used only for bent pieces (drawn facing right, like the others) --
function motorbike(W, c) {
  const wheels = rr(14, 41, 46, 18, 8) + rr(W - 60, 41, 46, 18, 8)
  const body = rr(50, 35, W - 104, 30, 14)
  return {
    shadow: rr(14, 34, W - 28, 32, 14),
    parts: [
      part(wheels, 0, 0.3, 2, TIRE, (
        <>
          <path d={wheels} fill="#2A3049" />
          <path d={`M26,43v14M38,43v14M50,43v14M${W - 48},43v14M${W - 36},43v14M${W - 24},43v14`} stroke="#0B0F1F" strokeWidth="3" />
        </>
      )),
      part(body, 0.12, 0.38, 2, walls(c), (
        <>
          <path d={body} fill={c.fill} stroke={c.dark} strokeWidth="3" />
          <path d={rr(54, 39, 38, 22, 9)} fill="#2A2F45" />
          <path d={`M${W - 74},24L${W - 66},50L${W - 74},76`} fill="none" stroke={STEEL_DARK} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx={W - 52} cy="50" r="7" fill="#FFF3B0" stroke={c.dark} strokeWidth="2" />
          <rect x="45" y="44" width="7" height="12" rx="3" fill="#FF4D4D" />
        </>
      ), true),
      part(oval(100, 50, 15, 21), 0.38, 0.52, 1, '#1B2033', <path d={oval(100, 50, 15, 21)} fill="#2A2F45" stroke="#1B2033" strokeWidth="2.5" />),
      part(oval(113, 50, 12), 0.52, 0.7, 2, c.dark, (
        <>
          <path d={oval(113, 50, 12)} fill={c.light} stroke={c.dark} strokeWidth="2.5" />
          <path d="M120,43q5,7 0,14" fill="none" stroke={GLASS} strokeWidth="5" strokeLinecap="round" />
        </>
      )),
    ],
  }
}
function sweeper(W, c) {
  const v = car(W, c, false)
  const hatch = rr(40, 30, W - 168, 40, 8)
  v.parts.push(
    part(hatch, 0.74, 0.8, 1, c.darker, <path d={hatch} fill={c.fill} stroke={c.dark} strokeWidth="2.5" />),
    part(oval(W - 68, 50, 7), 0.58, 0.68, 1, '#B85C00', <path d={oval(W - 68, 50, 7)} fill="#FF9F43" stroke="#B85C00" strokeWidth="2" />),
  )
  return v
}
function craneCar(W, c) {
  const long = W > 200
  const couplers = rr(0, 43, 9, 14, 2) + rr(W - 9, 43, 9, 14, 2)
  const frame = rr(6, 17, W - 12, 66, 9)
  const trucks = (long ? [48, W / 2, W - 48] : [48, W - 48]).map((x) => rr(x - 24, 8, 48, 13, 5) + rr(x - 24, 79, 48, 13, 5)).join('')
  const house = rr(20, 23, W - 40, 54, 9)
  const vents = []
  for (let x = 40; x < W - 40; x += 26) vents.push(x)
  return {
    shadow: frame + trucks,
    parts: [
      part(trucks, 0, 0.16, 2, TIRE, <path d={trucks} fill="#2A3049" />),
      part(frame + couplers, 0.06, 0.28, 2, '#232A45', <path d={frame + couplers} fill="#3A4366" stroke="#232A45" strokeWidth="3" />),
      part(house, 0.28, 0.58, 3, (t) => (t > 0.45 && t < 0.8 ? GLASS : c.dark), (
        <>
          <path d={house} fill={c.fill} stroke={c.dark} strokeWidth="3" />
          {vents.map((x) => <path key={x} d={`M${x},32v36`} stroke={c.dark} strokeWidth="4" opacity=".4" strokeLinecap="round" />)}
        </>
      ), true),
    ],
  }
}
function carrier(W, c) {
  if (W > 200) {
    const deck = rr(12, 15, W - 110, 70, 8)
    return {
      shadow: rr(8, 10, W - 16, 80, 10),
      parts: [
        tyres([50, 110, W - 62]),
        part(rr(8, 17, W - 16, 66, 8), 0.1, 0.3, 2, '#232A45', <path d={rr(8, 17, W - 16, 66, 8)} fill="#3A4366" stroke="#232A45" strokeWidth="3" />),
        part(deck, 0.3, 0.48, 2, walls(c), (
          <>
            <path d={deck} fill={c.fill} stroke={c.dark} strokeWidth="3" />
            <path d={rr(24, 27, 62, 46, 7)} fill={c.dark} opacity=".6" />
            <path d={rr(100, 32, 44, 36, 10)} fill={STEEL} stroke={STEEL_DARK} strokeWidth="2.5" />
            <path d="M111,34v32M122,34v32M133,34v32" stroke={STEEL_DARK} strokeWidth="2" opacity=".6" />
          </>
        ), true),
        ...truckCab(W, c),
      ],
    }
  }
  const body = rr(18, 22, W - 36, 56, 10)
  const cab = rr(W - 98, 27, 62, 46, 8)
  return {
    shadow: rr(8, 6, W - 16, 88, 12),
    parts: [
      tracks(8, W - 16),
      part(body, 0.12, 0.42, 3, walls(c), (
        <>
          <path d={body} fill={c.fill} stroke={c.dark} strokeWidth="3" />
          {[0, 1, 2, 3].map((k) => <path key={k} d={`M${30 + k * 10},30v40`} stroke={c.dark} strokeWidth="2.5" opacity=".5" strokeLinecap="round" />)}
        </>
      ), true),
      part(cab, 0.42, 0.72, 3, (t) => (t < 0.3 ? c.dark : GLASS), (
        <>
          <path d={cab} fill={GLASS_TOP} />
          <path d={rr(W - 92, 32, 46, 36, 6)} fill={c.fill} stroke={c.dark} strokeWidth="2.5" />
        </>
      ), true),
      part(oval(84, 36, 6), 0.42, 0.66, 2, INK, <path d={oval(84, 36, 6)} fill={INK} />),
    ],
  }
}

// -- what sticks out the side. Drawn in a 100 x 100 square whose top edge (y = 0) touches the vehicle;
//    negative y reaches back over the vehicle so the two visibly join. x runs along the vehicle, front at +x. --
const ring = (cx, cy, r, n) => Array.from({ length: n }, (_, i) => [cx + r * Math.cos((i / n) * 2 * Math.PI), cy + r * Math.sin((i / n) * 2 * Math.PI)])
function fishingNet(c) {
  const cx = 50, cy = 56, r = 40
  const mesh = []
  for (const d of [-30, -20, -10, 0, 10, 20, 30]) {
    const h = Math.sqrt(r * r - d * d) * 0.7071, o = d * 0.7071
    mesh.push(`M${cx + o - h},${cy - o - h}L${cx + o + h},${cy - o + h}`, `M${cx + o - h},${cy + o + h}L${cx + o + h},${cy + o - h}`)
  }
  const floats = ring(cx, cy, r, 14)
  const pole = rr(47, -34, 6, 56, 3)
  const fish = (x, y, a) => <g key={x} transform={`translate(${x},${y}) rotate(${a})`}><path d="M-9,0Q0,-6 8,0Q0,6 -9,0ZM-9,0l-6,-5v10z" fill="#DCE6F2" stroke="#7F8CA6" strokeWidth="1.2" /></g>
  return [
    part(oval(cx, cy, r), 0.03, 0.03, 0, null, (
      <>
        <path d={oval(cx, cy, r)} fill="#E6F8FC" opacity=".62" />
        <path d={mesh.join('')} stroke="#fff" strokeWidth="2" opacity=".95" />
        {fish(36, 50, 20)}{fish(62, 70, -150)}{fish(60, 42, 70)}{fish(40, 74, -30)}
      </>
    )),
    part(floats.map(([x, y]) => oval(x, y, 5.5)).join(''), 0.03, 0.13, 1, '#24325A', <>{floats.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="5.5" fill={i % 2 ? '#fff' : c.base} stroke="#24325A" strokeWidth="1.8" />)}</>),
    part(pole, 0.36, 0.42, 1, '#5A3D25', (
      <>
        <path d="M50,20L20,34M50,20L80,34M50,20V28" stroke="#F4EAD8" strokeWidth="2.5" />
        <path d={pole} fill="#9A6B3F" stroke="#5A3D25" strokeWidth="2" />
      </>
    )),
  ]
}
function sidecar(c) {
  const tub = 'M22,16H60Q90,16 92,40Q90,64 60,64H22Q10,64 10,40Q10,16 22,16Z'
  const wheel = rr(34, 68, 38, 15, 6)
  return [
    part(wheel, 0, 0.26, 1, TIRE, <><path d={wheel} fill="#2A3049" /><path d="M44,70v11M53,70v11M62,70v11" stroke="#0B0F1F" strokeWidth="3" /></>),
    part('M28,-38h6v60h-6zM62,-38h6v60h-6z', 0.2, 0.2, 0, null, <path d="M31,-38V22M65,-38V22" stroke={STEEL_DARK} strokeWidth="6" strokeLinecap="round" />),
    part(tub, 0.07, 0.36, 2, walls(c), (
      <>
        <path d={tub} fill={c.fill} stroke={c.dark} strokeWidth="3" />
        <path d={rr(24, 26, 38, 28, 11)} fill="#2A2F45" />
        <path d="M66,24q10,16 0,32" fill="none" stroke={GLASS_TOP} strokeWidth="5" strokeLinecap="round" />
        <path d="M74,40h12" stroke={c.dark} strokeWidth="3" opacity=".5" strokeLinecap="round" />
      </>
    ), true),
    part(oval(42, 40, 11), 0.36, 0.52, 1, '#8791A8', (
      <>
        <path d={oval(42, 40, 11)} fill="#F3F5F8" stroke="#8791A8" strokeWidth="2.5" />
        <path d="M49,34q4,6 0,12" fill="none" stroke={GLASS} strokeWidth="4.5" strokeLinecap="round" />
      </>
    )),
  ]
}
function sprayBrush(c) {
  const brush = oval(50, 30, 24)
  const bristles = ring(50, 30, 22, 12)
  return [
    part('M26,46L6,96Q50,106 94,96L74,46Z', 0.025, 0.025, 0, null, (
      <>
        <path d="M30,40L4,92Q50,108 96,92L70,40Z" fill="#8FE0F5" opacity=".72" />
        <path d="M30,40L4,92Q50,108 96,92L70,40" fill="none" stroke="#DFF8FF" strokeWidth="2.5" opacity=".9" />
        <path d="M34,58Q50,64 66,58M24,74Q50,84 76,74M15,90Q50,101 85,90" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" opacity=".95" strokeDasharray="7 7" />
        {[[30, 66], [50, 72], [70, 66], [40, 86], [62, 88]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3" fill="#fff" opacity=".9" />)}
      </>
    )),
    part(brush, 0.02, 0.15, 1, '#3C4458', (
      <>
        <path d={brush} fill="#6B7390" stroke="#3C4458" strokeWidth="2.5" />
        {bristles.map(([x, y], i) => <path key={i} d={`M50,30L${x},${y}`} stroke="#C3CAD8" strokeWidth="3" strokeLinecap="round" />)}
        <circle cx="50" cy="30" r="8" fill={c.base} stroke={c.dark} strokeWidth="2.5" />
      </>
    )),
    part(rr(45, -22, 10, 52, 4), 0.17, 0.22, 1, STEEL_DARK, <path d={rr(45, -22, 10, 52, 4)} fill={STEEL} stroke={STEEL_DARK} strokeWidth="2" />),
  ]
}
function craneLoad(c) {
  const crate = rr(16, 30, 68, 62, 6)
  const boom = rr(42, -44, 6, 92, 2) + rr(52, -44, 6, 92, 2)
  const rungs = []
  for (let y = -36; y < 44; y += 12) rungs.push(`M45,${y}L55,${y + 6}L45,${y + 12}`)
  return [
    part(crate, 0, 0.36, 2, '#7C4F26', (
      <>
        <path d={crate} fill="#CF9453" stroke="#8A5A2B" strokeWidth="3" />
        <path d="M26,40l48,42m0,-42l-48,42" stroke="#8A5A2B" strokeWidth="3" opacity=".55" />
        <path d="M16,61H84" stroke={c.base} strokeWidth="10" />
        <path d="M16,56H84M16,66H84" stroke={c.dark} strokeWidth="1.5" />
      </>
    )),
    part(oval(50, 50, 5), 0.36, 0.6, 1, '#3C4458', <circle cx="50" cy="50" r="5" fill="#3C4458" />),
    part(boom, 0.6, 0.67, 1, '#8A6A00', (
      <>
        <path d={boom} fill="#F2B01E" stroke="#A87200" strokeWidth="1.5" />
        <path d={rungs.join('')} fill="none" stroke="#A87200" strokeWidth="2" />
        <rect x="41" y="42" width="18" height="10" rx="2" fill="#5B6478" />
      </>
    )),
  ]
}
function alien() {
  const body = 'M50,24C76,24 88,44 84,64C81,82 66,94 50,94C34,94 19,82 16,64C12,44 24,24 50,24Z'
  const eyes = oval(36, 50, 9, 10) + oval(64, 50, 9, 10) + oval(50, 38, 7, 8)
  const arms = 'M34,42Q20,8 36,-28M50,36Q58,4 50,-34M66,42Q82,10 64,-26'
  return [
    part(oval(50, 60, 42, 40), 0.012, 0.012, 0, null, <path d={oval(50, 60, 42, 40)} fill="#8CFF6A" opacity=".22" />),
    part(body, 0.12, 0.46, 3, '#35892A', (
      <>
        <path d={body} fill="#7BE05A" stroke="#2F7A20" strokeWidth="3" />
        {[[30, 74, 6], [70, 76, 7], [50, 84, 5], [24, 58, 4], [78, 60, 4]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill="#4FB83A" />)}
        <path d="M40,66q10,8 20,0" fill="none" stroke="#2F7A20" strokeWidth="3.5" strokeLinecap="round" />
      </>
    )),
    part(eyes, 0.46, 0.55, 1, '#2F7A20', (
      <>
        <path d={eyes} fill="#fff" stroke="#2F7A20" strokeWidth="2.5" />
        <circle cx="36" cy="46" r="4" fill={INK} /><circle cx="64" cy="46" r="4" fill={INK} /><circle cx="50" cy="35" r="3.2" fill={INK} />
      </>
    )),
    part(arms, 0.47, 0.47, 0, null, (
      <>
        <path d={arms} fill="none" stroke="#2F7A20" strokeWidth="13" strokeLinecap="round" />
        <path d={arms} fill="none" stroke="#7BE05A" strokeWidth="8" strokeLinecap="round" />
        {[[26, 14], [30, -8], [55, 8], [53, -14], [76, 16], [72, -6]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="2.6" fill="#C9FFB8" />)}
      </>
    )),
  ]
}
function pipeBoom(c) {
  const pipe = rr(5, 44, 90, 46, 21)
  const boom = 'M27,-32h9L55,40h-9zM73,-32h-9L45,40h9z'
  return [
    part(pipe, 0, 0.34, 2, (t) => (t < 0.4 ? '#59627A' : '#8891A6'), (
      <>
        <path d={pipe} fill={STEEL} stroke={STEEL_DARK} strokeWidth="3" />
        <path d="M22,56H78" stroke="#fff" strokeWidth="6" opacity=".45" strokeLinecap="round" />
        <path d="M30,45v44M70,45v44" stroke={c.base} strokeWidth="9" />
        <path d="M25.5,45v44M34.5,45v44M65.5,45v44M74.5,45v44" stroke={c.dark} strokeWidth="1.5" />
        <ellipse cx="10" cy="67" rx="4.5" ry="16" fill="#2A3049" /><ellipse cx="90" cy="67" rx="4.5" ry="16" fill="#2A3049" />
      </>
    )),
    part(oval(50, 44, 4), 0.34, 0.48, 1, '#3C4458', <circle cx="50" cy="44" r="4" fill="#3C4458" />),
    part(boom, 0.48, 0.55, 1, '#8A6A00', <path d={boom} fill="#F2B01E" stroke="#A87200" strokeWidth="2" strokeLinejoin="round" />),
  ]
}

// Which vehicle and which attachment each theme uses, and whether the attachment goes by the front or the back.
const BENT = {
  harbor: () => ({ vehicle: boat, extra: fishingNet, at: 'back', cast: null }),
  lot: (len) => (len === 2 ? { vehicle: motorbike, extra: sidecar, at: 'back', cast: rr(10, 16, 82, 66, 22) } : { vehicle: sweeper, extra: sprayBrush, at: 'front', cast: oval(50, 30, 24) }),
  rail: () => ({ vehicle: craneCar, extra: craneLoad, at: 'back', cast: rr(16, 30, 68, 62, 6) }),
  space: () => ({ vehicle: ship, extra: alien, at: 'back', cast: oval(50, 60, 34) }),
  site: () => ({ vehicle: carrier, extra: pipeBoom, at: 'back', cast: rr(5, 44, 90, 46, 21) }),
}
export function buildBent({ theme, piece, color, variant }) {
  const c = { base: color, fill: color, dark: shade(color, -0.3), darker: shade(color, -0.5), light: shade(color, 0.38) }
  const horizontal = piece.dir === 'h'
  const len = piece.len
  const W = len * 100
  // the vehicle runs along the line of squares that is `len` long; everything else is a side square
  const line = horizontal ? 0 : 1
  const count = {}
  for (const cell of piece.cells) count[cell[line]] = (count[cell[line]] || 0) + 1
  const spine = Number(Object.keys(count).find((k) => count[k] === len))
  const sides = piece.cells.filter((cell) => cell[line] !== spine)
  const { vehicle, extra, at, cast } = BENT[theme.id](len)
  const end = sides[0][horizontal ? 1 : 0] // 0 or len - 1: which end of the vehicle the side square is next to
  const flipped = sides.length === 1 && (at === 'front' ? end === 0 : end === len - 1)
  let vtf = horizontal ? `translate(0,${spine * 100})` : `translate(${spine * 100 + 100},0) rotate(90)`
  if (flipped) vtf += ` translate(${W},0) scale(-1,1)`
  const v = vehicle(W, c, false, variant)
  const parts = v.parts.map((p) => ({ ...p, tf: vtf }))

  const placed = sides.map(([r, col]) => {
    let tf, mirror
    if (horizontal && r > spine) { tf = `translate(${col * 100},${r * 100})`; mirror = flipped }
    else if (horizontal) { tf = `translate(${col * 100 + 100},${r * 100 + 100}) rotate(180)`; mirror = !flipped }
    else if (col > spine) { tf = `translate(${col * 100},${r * 100 + 100}) rotate(-90)`; mirror = !flipped }
    else { tf = `translate(${col * 100 + 100},${r * 100}) rotate(90)`; mirror = flipped }
    return { tf: mirror ? `${tf} translate(100,0) scale(-1,1)` : tf, parts: extra(c) }
  })
  // the same part of each attachment shares one set of layers
  placed[0].parts.forEach((p0, k) => {
    parts.push({
      ...p0, sil: null, tf: '', gloss: false,
      shapes: placed.map((a) => ({ d: a.parts[k].sil, tf: a.tf })),
      top: <>{placed.map((a, j) => <g key={j} transform={a.tf}>{a.parts[k].top}</g>)}</>,
    })
  })
  return { parts, shadows: [{ d: v.shadow, tf: vtf }, ...(cast ? placed.map((a) => ({ d: cast, tf: a.tf })) : [])] }
}

export const THEMES = [
  {
    id: 'harbor', name: 'Harbor', hero: 'tugboat', exit: 'open water', art: boat, motion: 'bob',
    page: '#CFEFF6', text: INK, floor: '#2E9BCB', frame: '#B9793F', frameDark: '#7C4D24',
    palette: ['#FF6A55', '#F3F5F8', '#2ED3A0', '#9B6BFF', '#FF7AC8', '#FF9F43', '#1B4F8F'],
  },
  {
    id: 'lot', name: 'Parking lot', hero: 'car', exit: 'the street', art: car,
    page: '#1B1D40', text: '#FFFFFF', dark: true, floor: '#4A5162', frame: '#DADFE8', frameDark: '#9AA3B5',
    palette: ['#57B8FF', '#2ED3A0', '#FF7AC8', '#9B6BFF', '#F3F5F8', '#FF6A55', '#5EEAD4'],
  },
  {
    id: 'rail', name: 'Rail yard', hero: 'engine', exit: 'the main line', art: train,
    page: '#F3E6B8', text: INK, floor: '#9A8166', frame: '#5B6478', frameDark: '#373E4E',
    palette: ['#3A86FF', '#2ED3A0', '#6D597A', '#F3F5F8', '#E63946', '#118AB2', '#8AC926'],
  },
  {
    id: 'space', name: 'Space hangar', hero: 'shuttle', exit: 'the launch door', art: ship, motion: 'hover',
    page: '#1D1B3F', text: '#FFFFFF', dark: true, floor: '#25224F', frame: '#8D93B8', frameDark: '#565B80',
    palette: ['#57B8FF', '#FF7AC8', '#2ED3A0', '#C8B6FF', '#F3F5F8', '#FF6A55', '#5EEAD4'],
  },
  {
    id: 'site', name: 'Construction site', hero: 'digger', exit: 'the gate', art: machine,
    page: '#F4E4C6', text: INK, floor: '#96683C', frame: '#F2B01E', frameDark: '#A87200',
    palette: ['#FF7A3D', '#F3F5F8', '#3A86FF', '#2ED3A0', '#E63946', '#7C8AA8', '#8AC926'],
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

// Work out the colors and parts for one piece. Bent pieces (shape 'L' or 'U') are a vehicle plus attachments.
export function buildPiece({ theme, len, color, hero, paint, variant = 0, piece }) {
  if (piece && piece.shape !== 'I') return buildBent({ theme, piece, color, variant })
  const base = hero ? paint.stops[0] : color
  const c = { base, fill: hero ? `url(#tsq-paint-${paint.id})` : base, dark: shade(base, -0.3), darker: shade(base, -0.5), light: shade(base, 0.38) }
  return theme.art(len * 100, c, hero, variant)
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
export function PieceArt({ theme, len, vertical, color, hero, paint, variant, style, className }) {
  const { parts } = buildPiece({ theme, len, color, hero, paint, variant })
  const { viewBox, tf } = artTransform(len, vertical, false)
  return (
    <svg viewBox={viewBox} className={className} style={style} aria-hidden="true">
      <g transform={tf}>{parts.map((p, i) => <PartTop key={i} p={p} />)}</g>
    </svg>
  )
}
