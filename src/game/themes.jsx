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

// -- vehicles used only for bent pieces (drawn facing right, like the others). `both` = attachments at both ends --
function motorbike(W, c) {
  const wheels = rr(8, 40, 50, 20, 9) + rr(W - 58, 40, 50, 20, 9)
  const bags = rr(26, 23, 42, 14, 5) + rr(26, 63, 42, 14, 5)
  const body = `M30,36H118Q148,29 160,38L167,50L160,62Q148,71 118,64H30Q19,64 19,50Q19,36 30,36Z`
  const fender = rr(W - 52, 39, 36, 22, 10)
  const JACKET = '#2A2F45'
  return {
    shadow: rr(8, 26, W - 16, 48, 16),
    parts: [
      part(wheels, 0, 0.3, 2, TIRE, (
        <>
          <path d={wheels} fill="#2A3049" />
          <path d={`M20,42v16M32,42v16M44,42v16M${W - 46},42v16M${W - 34},42v16M${W - 22},42v16`} stroke="#0B0F1F" strokeWidth="3" />
        </>
      )),
      part('M18,20h56v6h-56zM18,74h56v6h-56z', 0.13, 0.13, 0, null, <path d="M20,23H72M20,77H72" stroke={STEEL} strokeWidth="6" strokeLinecap="round" />),
      part(bags, 0.1, 0.34, 1, '#151929', (
        <>
          <path d={bags} fill="#3A3F5C" stroke="#151929" strokeWidth="2.5" />
          <path d="M47,24v12M47,64v12" stroke="#C3CAD8" strokeWidth="3" />
        </>
      )),
      part(body, 0.12, 0.4, 2, walls(c), (
        <>
          <path d={body} fill={c.fill} stroke={c.dark} strokeWidth="3" />
          <rect x="19" y="44" width="7" height="12" rx="3" fill="#FF4D4D" />
          <path d={rr(40, 38, 52, 24, 11)} fill={JACKET} />
          <ellipse cx="120" cy="50" rx="22" ry="11" fill={c.light} opacity=".75" />
          <circle cx="160" cy="50" r="6.5" fill="#FFF3B0" stroke={c.dark} strokeWidth="2" />
        </>
      ), true),
      part(fender, 0.3, 0.36, 1, c.dark, <path d={fender} fill={c.fill} stroke={c.dark} strokeWidth="2.5" />),
      part(oval(94, 50, 17, 23), 0.4, 0.56, 1, '#151929', <path d={oval(94, 50, 17, 23)} fill={JACKET} stroke="#151929" strokeWidth="2.5" />),
      // arms reaching to the handlebars, the bars, grips and mirrors
      part('M96,26h56v8h-56zM96,66h56v8h-56z', 0.57, 0.57, 0, null, (
        <>
          <path d="M150,17Q159,50 150,83" fill="none" stroke={STEEL_DARK} strokeWidth="6" strokeLinecap="round" />
          <circle cx="160" cy="13" r="5.5" fill={STEEL} stroke={STEEL_DARK} strokeWidth="2" /><circle cx="160" cy="87" r="5.5" fill={STEEL} stroke={STEEL_DARK} strokeWidth="2" />
          <path d="M98,33Q124,20 147,20M98,67Q124,80 147,80" fill="none" stroke="#151929" strokeWidth="13" strokeLinecap="round" />
          <path d="M98,33Q124,20 147,20M98,67Q124,80 147,80" fill="none" stroke={JACKET} strokeWidth="9" strokeLinecap="round" />
          <circle cx="149" cy="19" r="6" fill={INK} /><circle cx="149" cy="81" r="6" fill={INK} />
        </>
      )),
      part(oval(106, 50, 14), 0.56, 0.76, 2, c.dark, (
        <>
          <path d={oval(106, 50, 14)} fill={c.light} stroke={c.dark} strokeWidth="2.5" />
          <path d="M96,50h14" stroke={c.dark} strokeWidth="4" strokeLinecap="round" opacity=".6" />
          <path d="M114,41q7,9 0,18" fill="none" stroke={GLASS} strokeWidth="6" strokeLinecap="round" />
        </>
      )),
    ],
  }
}
function sweeper(W, c) {
  const body = rr(5, 14, W - 10, 72, 16)
  const axles = [56, W - 72]
  const wheels = axles.map((x) => rr(x - 20, 6, 40, 16, 6) + rr(x - 20, 78, 40, 16, 6)).join('')
  const hopper = rr(36, 18, W - 146, 64, 24)
  const hx = 36 + (W - 146) / 2
  const cab = rr(W - 102, 18, 76, 64, 14)
  return {
    shadow: body + wheels,
    parts: [
      part(wheels, 0, 0.2, 2, TIRE, <path d={wheels} fill="#2A3049" />),
      part(body, 0.08, 0.32, 3, walls(c), (
        <>
          <path d={body} fill={c.fill} stroke={c.dark} strokeWidth="3" />
          <path d={rr(9, 20, 20, 60, 8)} fill="#FFC83D" />
          <path d="M11,36l16,-12M11,52l16,-12M11,68l16,-12M13,80l14,-10" stroke={INK} strokeWidth="5" />
          <rect x={W - 14} y="23" width="8" height="13" rx="3" fill="#FFF3B0" stroke={c.dark} strokeWidth="1.5" />
          <rect x={W - 14} y="64" width="8" height="13" rx="3" fill="#FFF3B0" stroke={c.dark} strokeWidth="1.5" />
        </>
      ), true),
      part(hopper, 0.32, 0.7, 4, (t) => (t < 0.25 ? c.darker : t > 0.8 ? c.base : c.dark), (
        <>
          <path d={hopper} fill={c.fill} stroke={c.dark} strokeWidth="3" />
          <path d={`M${hx - 44},24v52M${hx + 44},24v52`} stroke={c.dark} strokeWidth="3" opacity=".4" />
          <circle cx={hx} cy="50" r="21" fill={c.light} stroke={c.dark} strokeWidth="3" />
          <path d={`M${hx - 12},50h24`} stroke={c.dark} strokeWidth="4" strokeLinecap="round" />
        </>
      ), true),
      part(cab, 0.32, 0.6, 3, (t) => (t < 0.35 ? c.dark : GLASS), (
        <>
          <path d={cab} fill={GLASS_TOP} />
          <path d={rr(W - 98, 24, 46, 52, 9)} fill={c.fill} stroke={c.dark} strokeWidth="2.5" />
          <path d={`M${W - 40},29q6,21 0,42`} fill="none" stroke="#fff" strokeWidth="2.5" opacity=".6" strokeLinecap="round" />
        </>
      ), true),
      part(oval(W - 76, 50, 7), 0.6, 0.7, 1, '#B85C00', <path d={oval(W - 76, 50, 7)} fill="#FF9F43" stroke="#B85C00" strokeWidth="2" />),
    ],
  }
}
function craneCar(W, c, hero, variant, both) {
  const couplers = rr(0, 43, 9, 14, 2) + rr(W - 9, 43, 9, 14, 2)
  const frame = rr(6, 17, W - 12, 66, 9)
  const trucks = (W > 200 ? [48, W / 2, W - 48] : [48, W - 48]).map((x) => rr(x - 24, 8, 48, 13, 5) + rr(x - 24, 79, 48, 13, 5)).join('')
  const turrets = both ? [50, W - 50] : [50]
  const round = turrets.map((t) => oval(t, 50, 31)).join('')
  const parts = [
    part(trucks, 0, 0.16, 2, TIRE, <path d={trucks} fill="#2A3049" />),
    part(frame + couplers, 0.06, 0.28, 2, '#232A45', (
      <>
        <path d={frame + couplers} fill="#3A4366" stroke="#232A45" strokeWidth="3" />
        <path d={`M14,26H${W - 14}M14,74H${W - 14}`} stroke="#232A45" strokeWidth="2" opacity=".6" />
      </>
    )),
    part(round, 0.28, 0.6, 3, (t) => (t > 0.4 && t < 0.8 ? GLASS : c.dark), (
      <>
        <path d={round} fill={c.fill} stroke={c.dark} strokeWidth="3" />
        {turrets.map((t) => <circle key={t} cx={t} cy="50" r="19" fill={c.light} opacity=".55" />)}
      </>
    ), true),
  ]
  if (!both) {
    const box = rr(96, 25, W - 116, 50, 8)
    const slats = []
    for (let x = 110; x < W - 26; x += 13) slats.push(x)
    parts.push(part(box, 0.28, 0.5, 2, walls(c), (
      <>
        <path d={box} fill={c.fill} stroke={c.dark} strokeWidth="3" />
        {slats.map((x) => <path key={x} d={`M${x},33v34`} stroke={c.dark} strokeWidth="4" opacity=".4" strokeLinecap="round" />)}
      </>
    ), true))
  }
  return { parts, shadow: frame + trucks }
}
function sideDigger(W, c, hero, variant, both) {
  const mounts = both ? [50, W - 50] : [50]
  const hw = both && W === 200 ? 44 : 50
  const houses = mounts.map((t) => rr(t - hw + 6, 21, hw * 2 - 4, 58, 13)).join('')
  // each cab sits on the far side of its boom from the end of the machine
  const cabs = mounts.map((t, k) => rr(k ? t - 52 : t + 16, 25, 36, 30, 8)).join('')
  const roofs = mounts.map((t, k) => rr(k ? t - 47 : t + 21, 30, 26, 20, 5))
  const parts = [
    tracks(6, W - 12),
    part(rr(16, 20, W - 32, 60, 10), 0.14, 0.3, 1, '#232A45', <path d={rr(16, 20, W - 32, 60, 10)} fill="#3A4366" stroke="#232A45" strokeWidth="3" />),
    part(houses, 0.3, 0.5, 2, walls(c), (
      <>
        <path d={houses} fill={c.fill} stroke={c.dark} strokeWidth="3" />
        {mounts.map((t, k) => [0, 1, 2].map((j) => <path key={`${t}${j}`} d={`M${(k ? t - 44 : t + 22) + j * 9},62v12`} stroke={c.dark} strokeWidth="3" opacity=".5" strokeLinecap="round" />))}
      </>
    ), true),
    part(cabs, 0.5, 0.78, 2, (t) => (t < 0.3 ? c.dark : GLASS), (
      <>
        <path d={cabs} fill={GLASS_TOP} />
        {roofs.map((d, k) => <path key={k} d={d} fill={c.light} stroke={c.dark} strokeWidth="2" />)}
      </>
    )),
  ]
  if (!both) {
    const deck = rr(108, 25, W - 128, 50, 8)
    parts.push(part(deck, 0.3, 0.44, 1, c.darker, (
      <>
        <path d={deck} fill={c.dark} stroke={c.darker} strokeWidth="3" />
        {Array.from({ length: Math.floor((W - 150) / 12) }, (_, j) => <path key={j} d={`M${120 + j * 12},33v34`} stroke={c.darker} strokeWidth="4" strokeLinecap="round" />)}
        <circle cx={W - 34} cy="38" r="6" fill={INK} />
      </>
    )))
  }
  return { parts, shadow: rr(6, 6, W - 12, 88, 12) }
}

// -- what sticks out the side. Drawn in a 100 x 100 square whose top edge (y = 0) touches the vehicle;
//    negative y reaches back over the vehicle so the two are solidly joined. x runs along the vehicle, front at +x. --
const ring = (cx, cy, r, n) => Array.from({ length: n }, (_, i) => [cx + r * Math.cos((i / n) * 2 * Math.PI), cy + r * Math.sin((i / n) * 2 * Math.PI)])
const cubic = (p, t) => [0, 1].map((k) => (1 - t) ** 3 * p[0][k] + 3 * (1 - t) ** 2 * t * p[1][k] + 3 * (1 - t) * t * t * p[2][k] + t ** 3 * p[3][k])
// The net hangs straight off the hull and bellies out; its rim is strung with floats.
export const NET = 'M12,-12H88C104,34 96,98 50,98C4,98 -4,34 12,-12Z'
const NET_FLOATS = [
  ...[0, 0.2, 0.4, 0.6, 0.8].map((t) => cubic([[88, -12], [104, 34], [96, 98], [50, 98]], t)),
  ...[0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => cubic([[50, 98], [4, 98], [-4, 34], [12, -12]], t)),
]
const NET_MESH = (() => { let d = ''; for (let k = -120; k <= 220; k += 11) d += `M${k},-14l116,116M${k},-14l-116,116`; return d })()
function fishingNet(c) {
  const spar = rr(45, -54, 10, 112, 4)
  const fish = (x, y, a) => <g key={`${x}${y}`} transform={`translate(${x},${y}) rotate(${a})`}><path d="M-10,0Q0,-7 9,0Q0,7 -10,0ZM-10,0l-7,-6v12z" fill="#DCE6F2" stroke="#6F7C96" strokeWidth="1.3" /></g>
  return [
    part(NET, 0.03, 0.03, 0, null, (
      <>
        <path d={NET} fill="#E9F9FC" opacity=".6" />
        <g clipPath="url(#tsq-net)"><path d={NET_MESH} stroke="#fff" strokeWidth="1.8" opacity=".95" /></g>
        {fish(34, 40, 25)}{fish(64, 62, -150)}{fish(62, 28, 80)}{fish(38, 74, -25)}{fish(52, 50, 190)}
        <path d={NET} fill="none" stroke="#fff" strokeWidth="2.5" />
      </>
    )),
    part(NET_FLOATS.map(([x, y]) => oval(x, y, 5.5)).join(''), 0.03, 0.14, 1, '#24325A', <>{NET_FLOATS.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="5.5" fill={i % 2 ? '#fff' : c.base} stroke="#24325A" strokeWidth="1.8" />)}</>),
    part(oval(50, -50, 7), 0.33, 0.52, 1, '#5A3D25', <circle cx="50" cy="-50" r="7" fill="#5A3D25" />),
    part(spar, 0.52, 0.59, 1, '#5A3D25', (
      <>
        <path d="M50,56L16,34M50,56L84,34M50,56V92" stroke="#F4EAD8" strokeWidth="2.2" />
        <path d={spar} fill="#B07A45" stroke="#5A3D25" strokeWidth="2.5" />
        <rect x="43" y="50" width="14" height="10" rx="3" fill="#5A3D25" />
      </>
    )),
  ]
}
function sidecar(c) {
  const tub = 'M16,6H58Q92,6 96,36Q92,66 58,66H16Q5,66 5,36Q5,6 16,6Z'
  const wheel = rr(30, 74, 46, 19, 8)
  const guard = rr(25, 69, 56, 16, 8)
  const plate = rr(20, -32, 58, 52, 6)
  return [
    part(wheel, 0, 0.28, 1, TIRE, <path d={wheel} fill="#2A3049" />),
    part(plate, 0.1, 0.17, 1, '#232A45', <><path d={plate} fill="#3A4366" stroke="#232A45" strokeWidth="2.5" /><path d="M30,-26V14M49,-26V14M68,-26V14" stroke="#232A45" strokeWidth="2" opacity=".7" /></>),
    part(guard, 0.28, 0.34, 1, c.dark, <path d={guard} fill={c.fill} stroke={c.dark} strokeWidth="2.5" />),
    part(tub, 0.08, 0.4, 2, walls(c), (
      <>
        <path d={tub} fill={c.fill} stroke={c.dark} strokeWidth="3" />
        <path d="M18,13H57Q84,14 89,36Q84,58 57,59H18Q12,59 12,36Q12,13 18,13Z" fill="none" stroke={c.light} strokeWidth="2.5" opacity=".8" />
        <path d={rr(20, 20, 46, 32, 14)} fill="#2A2F45" />
        <path d="M70,20q11,16 0,32" fill="none" stroke={GLASS_TOP} strokeWidth="6" strokeLinecap="round" />
        <circle cx="89" cy="36" r="4" fill="#FFF3B0" stroke={c.dark} strokeWidth="1.5" />
      </>
    ), true),
    part(oval(42, 36, 12), 0.4, 0.58, 1, '#8791A8', (
      <>
        <path d={oval(42, 36, 12)} fill="#F3F5F8" stroke="#8791A8" strokeWidth="2.5" />
        <path d="M33,36h13" stroke="#8791A8" strokeWidth="3.5" strokeLinecap="round" opacity=".7" />
        <path d="M50,29q5,7 0,14" fill="none" stroke={GLASS} strokeWidth="5" strokeLinecap="round" />
      </>
    )),
  ]
}
function sprayBrush(c) {
  const brush = oval(50, 26, 31)
  const spokes = ring(50, 26, 28, 16)
  const arm = 'M34,-22H66L60,26H40Z'
  const puddle = 'M20,50C0,66 4,100 30,97C44,102 58,102 70,97C98,100 100,66 80,50C66,40 34,40 20,50Z'
  return [
    part(puddle, 0.022, 0.022, 0, null, (
      <>
        <path d={puddle} fill="#7FD6F0" opacity=".72" />
        <path d="M28,58C16,70 18,88 34,88C46,92 56,92 66,88C84,88 84,70 72,58C62,52 38,52 28,58Z" fill="#C9F1FB" opacity=".7" />
        {[[26, 76], [50, 84], [74, 76], [40, 66], [62, 68], [50, 96], [14, 62], [88, 62]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="3" fill="#fff" />)}
      </>
    )),
    part(brush, 0.02, 0.16, 1, '#2A3049', (
      <>
        <path d={brush} fill="#59627A" stroke="#2A3049" strokeWidth="3" />
        {spokes.map(([x, y], i) => <path key={i} d={`M50,26L${x},${y}`} stroke="#C3CAD8" strokeWidth="3.5" strokeLinecap="round" />)}
        <circle cx="50" cy="26" r="10" fill={c.base} stroke={c.dark} strokeWidth="2.5" />
      </>
    )),
    part('M20,10h60v70h-60z', 0.17, 0.17, 0, null, <path d="M38,2L18,72M50,4V84M62,2L82,72" fill="none" stroke="#E9FAFF" strokeWidth="4" strokeLinecap="round" strokeDasharray="3 9" />),
    part(arm, 0.18, 0.25, 1, STEEL_DARK, <><path d={arm} fill={STEEL} stroke={STEEL_DARK} strokeWidth="2.5" strokeLinejoin="round" /><circle cx="50" cy="20" r="5" fill={STEEL_DARK} /></>),
  ]
}
function craneLoad(c) {
  const crate = rr(15, 32, 70, 62, 6)
  const boom = rr(38, -56, 24, 118, 6)
  const lattice = []
  for (let y = -50; y < 44; y += 16) lattice.push(`M41,${y}L59,${y + 16}M59,${y}L41,${y + 16}`)
  return [
    part(crate, 0, 0.36, 2, '#7C4F26', (
      <>
        <path d={crate} fill="#CF9453" stroke="#8A5A2B" strokeWidth="3" />
        <path d="M24,40l52,46m0,-46l-52,46" stroke="#8A5A2B" strokeWidth="3" opacity=".5" />
        <path d="M15,74H85" stroke={c.base} strokeWidth="10" />
        <path d="M15,69H85M15,79H85" stroke={c.dark} strokeWidth="1.5" />
      </>
    )),
    part(oval(50, 54, 7), 0.36, 0.62, 1, '#232A45', <circle cx="50" cy="54" r="7" fill="#232A45" />),
    part(boom, 0.62, 0.7, 1, c.darker, (
      <>
        <path d={boom} fill={c.base} stroke={c.dark} strokeWidth="3" />
        <path d={lattice.join('')} stroke={c.dark} strokeWidth="2.5" opacity=".75" />
        <path d={rr(40, 46, 20, 14, 4)} fill="#3A4366" stroke="#232A45" strokeWidth="2" />
      </>
    )),
  ]
}
function alien() {
  const body = 'M50,22C78,22 91,44 87,66C84,84 67,97 50,97C33,97 16,84 13,66C9,44 22,22 50,22Z'
  const eyes = oval(35, 52, 10, 11) + oval(65, 52, 10, 11) + oval(50, 38, 8, 9)
  const arms = 'M32,42Q16,6 36,-32M50,34Q60,2 50,-38M68,42Q84,8 64,-30'
  return [
    part(oval(50, 60, 44, 42), 0.012, 0.012, 0, null, <path d={oval(50, 60, 44, 42)} fill="#8CFF6A" opacity=".22" />),
    part(body, 0.12, 0.46, 3, '#35892A', (
      <>
        <path d={body} fill="#7BE05A" stroke="#2F7A20" strokeWidth="3" />
        {[[28, 78, 6], [72, 80, 7], [50, 88, 5], [21, 62, 4], [80, 62, 4]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill="#4FB83A" />)}
        <path d="M39,70q11,9 22,0" fill="none" stroke="#2F7A20" strokeWidth="3.5" strokeLinecap="round" />
      </>
    )),
    part(eyes, 0.46, 0.55, 1, '#2F7A20', (
      <>
        <path d={eyes} fill="#fff" stroke="#2F7A20" strokeWidth="2.5" />
        <circle cx="35" cy="48" r="4.5" fill={INK} /><circle cx="65" cy="48" r="4.5" fill={INK} /><circle cx="50" cy="35" r="3.6" fill={INK} />
      </>
    )),
    part(arms, 0.47, 0.47, 0, null, (
      <>
        <path d={arms} fill="none" stroke="#2F7A20" strokeWidth="16" strokeLinecap="round" />
        <path d={arms} fill="none" stroke="#7BE05A" strokeWidth="10.5" strokeLinecap="round" />
        {[[24, 14], [29, -10], [56, 6], [53, -18], [78, 14], [73, -8]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="3" fill="#C9FFB8" />)}
      </>
    )),
  ]
}
function diggerArm(c) {
  const bucket = 'M22,58H78L84,97L71,90L61,99L50,90L39,99L29,90L16,97Z'
  const boom = 'M39,-52H61L58,18L56,66H44L42,18Z'
  return [
    part(bucket, 0, 0.36, 2, STEEL_DARK, (
      <>
        <path d={bucket} fill={STEEL} stroke={STEEL_DARK} strokeWidth="3" strokeLinejoin="round" />
        <path d="M28,64H72" stroke={STEEL_DARK} strokeWidth="3" opacity=".5" />
        <path d={oval(50, 76, 19, 9)} fill="#7A4E27" /><circle cx="44" cy="74" r="3" fill="#B58A5A" /><circle cx="57" cy="78" r="3" fill="#B58A5A" />
      </>
    )),
    part(oval(50, 62, 8), 0.36, 0.5, 1, '#232A45', <circle cx="50" cy="62" r="8" fill="#232A45" />),
    part(boom, 0.5, 0.62, 2, c.darker, (
      <>
        <path d={boom} fill={c.base} stroke={c.dark} strokeWidth="3" strokeLinejoin="round" />
        <path d="M50,-38V12" stroke={STEEL} strokeWidth="6" strokeLinecap="round" />
        <path d="M50,-38V-12" stroke={STEEL_DARK} strokeWidth="9" strokeLinecap="round" />
        <circle cx="50" cy="-46" r="6" fill="#232A45" /><circle cx="50" cy="18" r="6" fill="#232A45" /><circle cx="50" cy="60" r="5" fill="#232A45" />
      </>
    ), true),
  ]
}

// Which vehicle and which attachment each theme uses, whether the attachment goes by the front or the back,
// and the shadow it casts (nets and spray lie flat, so they cast none).
const BENT = {
  harbor: () => ({ vehicle: boat, extra: fishingNet, at: 'back', cast: null }),
  lot: (len) => (len === 2 ? { vehicle: motorbike, extra: sidecar, at: 'back', cast: rr(5, 6, 91, 80, 22) } : { vehicle: sweeper, extra: sprayBrush, at: 'front', cast: oval(50, 26, 31) }),
  rail: () => ({ vehicle: craneCar, extra: craneLoad, at: 'back', cast: rr(15, 32, 70, 62, 6) }),
  space: () => ({ vehicle: ship, extra: alien, at: 'back', cast: oval(50, 60, 36) }),
  site: () => ({ vehicle: sideDigger, extra: diggerArm, at: 'back', cast: 'M22,58H78L84,97H16Z' }),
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
  const v = vehicle(W, c, false, variant, sides.length > 1)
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
        <clipPath id="tsq-net"><path d={NET} /></clipPath>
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
