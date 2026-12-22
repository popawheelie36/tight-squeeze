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
// These are drawn straight onto their squares (no rotating): one joined-up deck in the piece's color,
// something tall on each square to give it shape, and an arrow at each end showing which way it slides.
function outline(cells, m, r) {
  const has = new Set(cells.map(([a, b]) => `${a},${b}`))
  let d = ''
  for (const [dr, dc] of cells) {
    d += rr(dc * 100 + m, dr * 100 + m, 100 - 2 * m, 100 - 2 * m, r)
    if (has.has(`${dr},${dc + 1}`)) d += `M${dc * 100 + 50},${dr * 100 + m}h100v${100 - 2 * m}h-100z`
    if (has.has(`${dr + 1},${dc}`)) d += `M${dc * 100 + m},${dr * 100 + 50}h${100 - 2 * m}v100h${-(100 - 2 * m)}z`
  }
  return d
}
// What sits on each square: [outline, height, wall color(s), top face]
const MODULES = {
  cab: (x, y, c) => [rr(x - 28, y - 28, 56, 56, 12), 0.3, (t) => (t < 0.4 ? c.dark : GLASS), (
    <g key={`${x}${y}`}><path d={rr(x - 28, y - 28, 56, 56, 12)} fill={GLASS_TOP} /><path d={rr(x - 19, y - 19, 38, 38, 7)} fill={c.light} stroke={c.dark} strokeWidth="2.5" /></g>
  )],
  cabin: (x, y, c) => [rr(x - 28, y - 26, 56, 52, 10), 0.3, (t) => (t > 0.35 && t < 0.7 ? GLASS : '#DDE3EC'), (
    <g key={`${x}${y}`}><path d={rr(x - 28, y - 26, 56, 52, 10)} fill="#fff" stroke="#AEB8CA" strokeWidth="3" /><path d={rr(x - 19, y - 17, 38, 34, 6)} fill={c.light} stroke={c.dark} strokeWidth="2" /></g>
  )],
  box: (x, y, c) => [rr(x - 30, y - 30, 60, 60, 7), 0.28, shade(c.base, -0.12), (
    <g key={`${x}${y}`}><path d={rr(x - 30, y - 30, 60, 60, 7)} fill={c.light} stroke={c.dark} strokeWidth="3" />{[-14, 0, 14].map((o) => <path key={o} d={`M${x + o},${y - 25}v50`} stroke={c.dark} strokeWidth="2.5" opacity=".35" />)}</g>
  )],
  crate: (x, y) => [rr(x - 27, y - 27, 54, 54, 5), 0.24, '#7C4F26', (
    <g key={`${x}${y}`}><path d={rr(x - 27, y - 27, 54, 54, 5)} fill="#CF9453" stroke="#8A5A2B" strokeWidth="3" /><path d={`M${x - 19},${y - 19}l38,38m0,-38l-38,38`} stroke="#8A5A2B" strokeWidth="3" opacity=".7" /></g>
  )],
  dome: (x, y) => [oval(x, y, 27), 0.2, '#1F6E8C', (
    <g key={`${x}${y}`}><path d={oval(x, y, 27)} fill="#7FE7FF" stroke="#1F6E8C" strokeWidth="3" /><path d={`M${x - 15},${y - 8}q10,-12 24,-6`} fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" opacity=".85" /></g>
  )],
  mound: (x, y) => [oval(x, y, 31, 28), 0.18, '#5E3B1C', (
    <g key={`${x}${y}`}><path d={oval(x, y, 31, 28)} fill="#8B5A2E" />{[[-12, -6], [8, 8], [12, -10], [-4, 12]].map(([a, b]) => <circle key={a} cx={x + a} cy={y + b} r="4" fill="#B58A5A" />)}</g>
  )],
  office: (x, y) => [rr(x - 31, y - 27, 62, 54, 6), 0.3, (t) => (t > 0.35 && t < 0.72 ? GLASS : '#E3E8F0'), (
    <g key={`${x}${y}`}><path d={rr(x - 31, y - 27, 62, 54, 6)} fill="#F6F8FB" stroke="#AEB8CA" strokeWidth="3" /><rect x={x - 12} y={y - 9} width="24" height="18" rx="3" fill="#C3CAD8" stroke="#8791A8" strokeWidth="2" /></g>
  )],
}
const RIGS = {
  harbor: { z0: 0, z1: 0.28, lead: 'cabin', rest: 'crate', trim: '#F4F6FA' },
  lot: { z0: 0.08, z1: 0.3, lead: 'cab', rest: 'box', under: true },
  rail: { z0: 0.07, z1: 0.3, lead: 'cab', rest: 'mound', under: true },
  space: { z0: 0.12, z1: 0.36, lead: 'dome', rest: 'dome', glow: true },
  site: { z0: 0.08, z1: 0.3, lead: 'cab', rest: 'office', under: true },
}
export function buildRig({ theme, cells, dir, color }) {
  const c = { base: color, fill: color, dark: shade(color, -0.3), darker: shade(color, -0.5), light: shade(color, 0.38) }
  const style = RIGS[theme.id]
  const deck = outline(cells, 7, 17)
  const along = dir === 'h' ? 1 : 0
  const front = cells.reduce((a, b) => (b[along] > a[along] ? b : a))
  const back = cells.reduce((a, b) => (b[along] < a[along] ? b : a))
  const parts = []
  if (style.under) parts.push(part(outline(cells, 2, 13), 0, 0.15, 1, TIRE, <path d={outline(cells, 2, 13)} fill="#2A3049" />))
  if (style.glow) parts.push(part(deck, 0.012, 0.012, 0, null, <path d={outline(cells, 0, 22)} fill="#7FE7FF" opacity=".26" />))
  parts.push(part(deck, style.z0, style.z1, 3, (t) => (style.trim && t > 0.7 ? style.trim : t < 0.4 ? c.darker : c.dark), (
    <>
      <path d={deck} fill={c.fill} stroke={c.dark} strokeWidth="6" />
      <path d={deck} fill={c.fill} />
      {cells.map(([dr, dc]) => <path key={`${dr}${dc}`} d={rr(dc * 100 + 15, dr * 100 + 15, 70, 70, 11)} fill={c.light} opacity=".4" />)}
    </>
  ), true))
  const tops = new Map()
  const add = (kind, list) => {
    if (!list.length) return
    const made = list.map(([dr, dc]) => MODULES[kind](dc * 100 + 50, dr * 100 + 50, c))
    list.forEach(([dr, dc], k) => tops.set(`${dr},${dc}`, style.z1 + made[k][1]))
    parts.push(part(made.map((m) => m[0]).join(''), style.z1, style.z1 + made[0][1], 2, made[0][2], <>{made.map((m) => m[3])}</>))
  }
  add(style.lead, [front])
  add(style.rest, cells.filter((x) => x !== front))
  // direction arrows, sitting on top of whatever is on the end squares
  const arrow = ([dr, dc], sign) => {
    const x = dc * 100 + 50, y = dr * 100 + 50
    const d = dir === 'h' ? `M${x - 8 * sign},${y - 13}L${x + 10 * sign},${y}L${x - 8 * sign},${y + 13}Z` : `M${x - 13},${y - 8 * sign}L${x},${y + 10 * sign}L${x + 13},${y - 8 * sign}Z`
    const z = tops.get(`${dr},${dc}`) + 0.015
    return part(d, z, z, 0, null, <path d={d} fill="#fff" stroke={INK} strokeWidth="5" strokeLinejoin="round" />)
  }
  parts.push(arrow(front, 1), arrow(back, -1))
  return { parts, shadow: deck }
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

// Work out the colors and parts for one piece. Bent pieces (shape 'L' or 'U') use the rig artwork above.
export function buildPiece({ theme, len, color, hero, paint, variant = 0, piece }) {
  if (piece && piece.shape !== 'I') return buildRig({ theme, cells: piece.cells, dir: piece.dir, color })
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
