// Animated scenery behind the board, one scene per theme: a harbor town, a city at night,
// golden-hour countryside, a little solar system, and a building site with a working crane.
// Every scene is drawn here as SVG on a 400 x 240 strip whose bottom edge is the horizon.
// Anything that moves is its own layer and only animates transform/opacity, so it stays cheap on phones.
import { memo, useLayoutEffect, useRef, useState } from 'react'
import { tile } from './Surface.jsx'

const rng = (seed) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296)
const L = ({ c = '', v, children }) => <svg viewBox="0 0 400 240" className={c} style={v} aria-hidden="true">{children}</svg>
const Cloud = ({ x, y, s = 1, fill = '#fff', o = 0.92 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} fill={fill} opacity={o}>
    <ellipse cx="0" cy="0" rx="28" ry="9" /><ellipse cx="-12" cy="-7" rx="13" ry="9" /><ellipse cx="9" cy="-10" rx="16" ry="12" />
  </g>
)
const Bird = ({ x, y, s = 1, stroke = '#1B2340' }) => (
  <path d={`M${x - 7 * s},${y}q${3.5 * s},${-5 * s} ${7 * s},0q${3.5 * s},${-5 * s} ${7 * s},0`} fill="none" stroke={stroke} strokeWidth="1.7" strokeLinecap="round" />
)
const clouds = (fill, o) => (
  <>
    <L c="bd-drift" v={{ '--d': '70s', '--delay': '-20s' }}><Cloud x={60} y={70} s={1.1} fill={fill} o={o} /><Cloud x={-60} y={120} s={0.7} fill={fill} o={o} /></L>
    <L c="bd-drift" v={{ '--d': '110s', '--delay': '-70s' }}><Cloud x={40} y={38} s={0.85} fill={fill} o={o} /></L>
  </>
)
const birds = (stroke) => (
  <L c="bd-glide" v={{ '--d': '26s', '--delay': '-6s' }}><Bird x={40} y={96} stroke={stroke} /><Bird x={58} y={88} s={0.8} stroke={stroke} /><Bird x={22} y={104} s={0.7} stroke={stroke} /></L>
)

// ---------- harbor: lighthouse, seaside town, a sailboat on the horizon ----------
function Harbor() {
  return (
    <>
      <L>
        <circle cx="330" cy="62" r="30" fill="#FFF6C9" opacity=".7" /><circle cx="330" cy="62" r="19" fill="#FFE27A" />
        <path d="M-160,240V214L0,204V240ZM400,190L560,202V240H400Z" fill="#7DB8A0" /><path d="M-160,240V214L0,204V240Z" fill="#6FAF9C" />
        <path d="M0,240V204Q34,176 78,196T150,226L176,240Z" fill="#6FAF9C" />
        <path d="M400,240V190Q356,172 318,200T238,240Z" fill="#7DB8A0" />
        <path d="M400,240V212Q372,200 340,216T286,240Z" fill="#5E9F8A" />
        {[[318, 204, '#FF8A70'], [338, 197, '#FFF3DC'], [357, 201, '#FFD27A'], [376, 194, '#FFF3DC']].map(([x, y, c]) => (
          <g key={x}><rect x={x} y={y} width="15" height="15" fill={c} /><path d={`M${x - 2},${y}l9.5,-8 9.5,8z`} fill="#C95B45" /><rect x={x + 5} y={y + 6} width="4" height="5" fill="#35507A" /></g>
        ))}
        <path d="M52,198L56,140H68L72,198Z" fill="#FFFFFF" /><path d="M53.3,180H70.7L69.6,164H54.4Z" fill="#E8503E" /><path d="M56,140H68L67.3,150H56.7Z" fill="#E8503E" />
        <rect x="54" y="129" width="16" height="11" rx="2" fill="#24325A" /><rect x="57" y="131" width="10" height="7" fill="#FFE27A" /><path d="M52,129h20l-10,-10z" fill="#E8503E" />
      </L>
      <L c="bd-sweep" v={{ '--d': '5s', '--ox': '15.5%', '--oy': '56%', '--a0': '-24deg', '--a1': '14deg' }}>
        <path d="M62,134.500L250,96V150Z" fill="#FFF3B0" opacity=".42" />
      </L>
      {clouds('#fff', 0.95)}
      <L c="bd-sway" v={{ '--d': '32s', '--from': '-22%', '--to': '10%' }}>
        <g className="bd-bob" style={{ transformOrigin: '56% 96%' }}>
          <path d="M214,231h28l-5,8h-18z" fill="#24325A" /><path d="M228,230V204l14,24z" fill="#fff" /><path d="M226,230V210l-10,18z" fill="#FF8A70" />
        </g>
      </L>
      {birds('#24325A')}
    </>
  )
}

// ---------- city at night: two rows of towers, windows that flick on and off, traffic, a passing plane ----------
function towers(seed, minH, maxH) {
  const r = rng(seed)
  const out = []
  for (let x = -160; x < 560; ) {
    const w = 22 + Math.floor(r() * 26)
    out.push({ x, w, h: minH + Math.floor(r() * (maxH - minH)), cap: r() })
    x += w + (r() < 0.3 ? 3 : 0)
  }
  return out
}
const FAR = towers(11, 70, 150)
const NEAR = towers(5, 36, 112)
const WINDOWS = (() => {
  const r = rng(99)
  const groups = [[], [], []]
  for (const b of NEAR)
    for (let cx = b.x + 4; cx + 4 < b.x + b.w - 2; cx += 7)
      for (let cy = 240 - b.h + 6; cy + 5 < 236; cy += 9) {
        const k = r()
        if (k < 0.34) continue
        groups[k < 0.7 ? 0 : k < 0.85 ? 1 : 2].push(<rect key={`${cx}-${cy}`} x={cx} y={cy} width="4" height="5" fill={r() < 0.25 ? '#9BE4F5' : '#FFD76A'} />)
      }
  return groups
})()
const NIGHT_STARS = (() => { const r = rng(3); return Array.from({ length: 46 }, (_, i) => <circle key={i} cx={r() * 400} cy={r() * 130} r={0.6 + r() * 0.9} fill="#fff" opacity={0.4 + r() * 0.6} />) })()
function City() {
  return (
    <>
      <L c="bd-twinkle" v={{ '--d': '4s', '--low': 0.45 }}>{NIGHT_STARS}</L>
      <L>
        <circle cx="322" cy="48" r="17" fill="#FFF3C4" /><circle cx="315" cy="43" r="15" fill="#1F2156" />
        {FAR.map((b) => <rect key={b.x} x={b.x} y={240 - b.h} width={b.w} height={b.h} fill="#34377A" />)}
        {NEAR.map((b) => (
          <g key={b.x} fill="#14173A">
            <rect x={b.x} y={240 - b.h} width={b.w} height={b.h} />
            {b.cap < 0.3 && <rect x={b.x + b.w / 2 - 1} y={240 - b.h - 14} width="2" height="14" />}
            {b.cap > 0.7 && <rect x={b.x + 4} y={240 - b.h - 5} width={b.w - 8} height="5" />}
          </g>
        ))}
        {WINDOWS[0]}
        <rect x="-160" y="233" width="720" height="7" fill="#0C0E26" />
      </L>
      <L c="bd-blink" v={{ '--d': '9s' }}>{WINDOWS[1]}</L>
      <L c="bd-blink" v={{ '--d': '13s', '--delay': '-4s' }}>{WINDOWS[2]}</L>
      <L c="bd-drift" v={{ '--d': '13s', '--from': '-100%', '--to': '0%' }}>
        {Array.from({ length: 14 }, (_, i) => <rect key={i} x={i * 58 + (i % 3) * 9} y="234.5" width="5" height="2.5" rx="1" fill="#FFF3B0" />)}
      </L>
      <L c="bd-drift" v={{ '--d': '17s', '--from': '0%', '--to': '-100%' }}>
        {Array.from({ length: 13 }, (_, i) => <rect key={i} x={i * 64 + (i % 4) * 7} y="237" width="5" height="2.5" rx="1" fill="#FF5A5A" />)}
      </L>
      <L c="bd-drift" v={{ '--d': '46s', '--delay': '-12s', '--from': '125%', '--to': '-45%' }}>
        <path d="M60,78h26l5,3-5,3H60l-6,-8h4zM70,81l8,-9h4l-4,9zM70,84l8,8h4l-4,-8z" fill="#C8CCF0" />
        <circle className="bd-blink" style={{ '--d': '1.4s' }} cx="57" cy="77" r="2" fill="#FF5A5A" />
      </L>
    </>
  )
}

// ---------- countryside at golden hour: hills, a windpump turning, a small train crossing ----------
function Country() {
  return (
    <>
      <L>
        <circle cx="300" cy="196" r="58" fill="#FFE9A8" opacity=".55" /><circle cx="300" cy="196" r="36" fill="#FFF1B8" />
        <path d="M-160,240V176L-96,140L-40,170L0,178V240ZM400,188L452,152L506,184L560,160V240H400Z" fill="#D49A78" />
        <path d="M0,240V178L46,138L84,172L128,122L186,186L238,150L296,196L352,160L400,188V240Z" fill="#D49A78" />
        <path d="M128,122L146,142L132,140L120,150ZM46,138L58,151L47,149L38,158Z" fill="#F4D9C2" />
        <path d="M-160,240V200Q-80,186 0,206V240ZM400,196Q480,184 560,204V240H400Z" fill="#A9AE60" />
        <path d="M0,240V206Q56,176 118,202T250,200T400,196V240Z" fill="#A9AE60" />
      </L>
      <L c="bd-drift" v={{ '--d': '34s', '--delay': '-8s', '--from': '-45%', '--to': '115%' }}>
        <g fill="#4A3B3B">
          <path d="M92,204h20v9H92zM70,206h19v7H70zM48,206h19v7H48zM26,206h19v7H26z" /><rect x="104" y="198" width="6" height="7" /><rect x="96" y="200" width="3" height="5" />
        </g>
        <circle cx="94" cy="194" r="4" fill="#fff" opacity=".85" /><circle cx="85" cy="188" r="5.5" fill="#fff" opacity=".65" /><circle cx="73" cy="182" r="7" fill="#fff" opacity=".4" />
      </L>
      <L>
        <path d="M-160,214H560" stroke="#6B5B4B" strokeWidth="2" />
        <path d="M-160,240V218H0V240ZM400,214H560V240H400Z" fill="#8C9A4E" />
        <path d="M0,240V218Q90,204 190,220T400,214V240Z" fill="#8C9A4E" />
        <path d="M331,222L336,176h4l5,46z" fill="none" stroke="#5A4634" strokeWidth="2.5" /><path d="M333,206h10M334.5,192h7" stroke="#5A4634" strokeWidth="2" />
        {[40, 150, 250].map((x) => <g key={x} stroke="#5A4634" strokeWidth="2"><path d={`M${x},214V196M${x - 6},199H${x + 6}`} /></g>)}
        <g fill="#6F8440"><ellipse cx="96" cy="216" rx="15" ry="11" /><ellipse cx="112" cy="219" rx="11" ry="8" /><ellipse cx="216" cy="221" rx="13" ry="9" /></g>
      </L>
      <L c="bd-spin" v={{ '--d': '7s', '--ox': '84.5%', '--oy': '72.5%' }}>
        <g fill="#F4EAD8" stroke="#5A4634" strokeWidth="1.2">
          {[0, 60, 120, 180, 240, 300].map((a) => <path key={a} d="M338,174l-4,-19h8z" transform={`rotate(${a} 338 174)`} />)}
        </g>
        <circle cx="338" cy="174" r="3" fill="#5A4634" />
      </L>
      {clouds('#FFFAF0', 0.8)}
      {birds('#5A4634')}
    </>
  )
}

// ---------- space: a ringed planet with a moon, a mini solar system, a slow galaxy, shooting stars ----------
const starTile = (seed, n) => {
  const r = rng(seed)
  return Array.from({ length: n }, () => `radial-gradient(circle at ${(r() * 100).toFixed(1)}% ${(r() * 100).toFixed(1)}%, #fff 0 ${(0.6 + r() * 0.9).toFixed(1)}px, transparent ${(1.4 + r()).toFixed(1)}px)`).join(',')
}
const STARS_A = starTile(21, 16)
const STARS_B = starTile(57, 12)
function Space() {
  return (
    <>
      <L c="bd-spin" v={{ '--d': '120s', '--ox': '40%', '--oy': '20%' }}>
        <g opacity=".5" fill="none" strokeLinecap="round">
          <path d="M160,48q16,-18 34,-6M160,48q-16,18 -34,6" stroke="#C8B6FF" strokeWidth="6" /><path d="M160,48q22,-4 26,16M160,48q-22,4 -26,-16" stroke="#7FE7FF" strokeWidth="4" opacity=".7" />
        </g>
        <circle cx="160" cy="48" r="6" fill="#FFF3C4" opacity=".85" />
      </L>
      <L>
        <circle cx="76" cy="150" r="30" fill="#FFB347" opacity=".16" /><circle cx="76" cy="150" r="12" fill="#FFD76A" />
        <circle cx="76" cy="150" r="26" fill="none" stroke="#fff" strokeOpacity=".2" strokeDasharray="2 4" /><circle cx="76" cy="150" r="44" fill="none" stroke="#fff" strokeOpacity=".16" strokeDasharray="2 5" />
        <ellipse cx="312" cy="172" rx="80" ry="15" fill="none" stroke="#F4D9A0" strokeWidth="7" opacity=".5" transform="rotate(-16 312 172)" />
        <circle cx="312" cy="172" r="46" fill="#3FB5A8" />
        <path d="M268,160q44,-14 88,0M267,178q45,-12 90,0M274,196q38,-9 76,0" fill="none" stroke="#2A8F9A" strokeWidth="7" strokeLinecap="round" opacity=".7" />
        <circle cx="296" cy="154" r="30" fill="#fff" opacity=".1" />
        <path d="M233.8,194.400A80,15 -16 0 0 390.2,149.6" fill="none" stroke="#F4D9A0" strokeWidth="7" strokeLinecap="round" />
      </L>
      <L c="bd-spin" v={{ '--d': '9s', '--ox': '19%', '--oy': '62.5%' }}><circle cx="102" cy="150" r="4" fill="#57B8FF" /></L>
      <L c="bd-spin" v={{ '--d': '21s', '--ox': '19%', '--oy': '62.5%' }}><circle cx="76" cy="106" r="6" fill="#FF7AC8" /><circle cx="74" cy="104" r="2" fill="#fff" opacity=".5" /></L>
      <L c="bd-spin" v={{ '--d': '30s', '--ox': '78%', '--oy': '71.7%' }}><circle cx="312" cy="104" r="8" fill="#E9E6F7" /><circle cx="309" cy="102" r="2.5" fill="#B9B3D6" /><circle cx="315" cy="107" r="1.5" fill="#B9B3D6" /></L>
      <L c="bd-shoot" v={{ '--d': '9s' }}><path d="M330,30l34,-20" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" opacity=".9" /><circle cx="330" cy="30" r="2.5" fill="#fff" /></L>
      <L c="bd-shoot" v={{ '--d': '14s', '--delay': '-5s' }}><path d="M210,70l28,-16" stroke="#7FE7FF" strokeWidth="2" strokeLinecap="round" opacity=".9" /><circle cx="210" cy="70" r="2" fill="#fff" /></L>
    </>
  )
}

// ---------- building site: a tower crane carrying a load along its jib, a half-built frame ----------
function Site() {
  const lattice = []
  for (let y = 232; y > 84; y -= 12) lattice.push(`M262,${y}l12,-6l-12,-6`)
  const jib = []
  for (let x = 176; x < 352; x += 12) jib.push(`M${x},78l6,-8l6,8`)
  return (
    <>
      <L>
        <circle cx="58" cy="54" r="28" fill="#FFF6C9" opacity=".8" /><circle cx="58" cy="54" r="18" fill="#FFDF6B" />
        <path d="M0,240V196h22v-18h20v26h18v-34h24v40h20v-20h18v50zM300,240V204h20v-22h22v30h20v-18h18v-20h20v66z" fill="#A9CDE8" />
        <path d="M-160,240V204h28v-18h24v26h30v-30h28v34h26v-20h24v48zM400,240V186h24v22h30v-28h26v32h30v-16h28v-18h22v62z" fill="#A9CDE8" />
      </L>
      {clouds('#fff', 0.95)}
      <L>
        <g stroke="#D9772E" strokeWidth="3" fill="none">
          <path d="M96,240V132M126,240V132M156,240V132M186,240V132M96,132H186M96,160H186M96,188H186M96,216H186" />
          <path d="M96,160L126,132M126,188L156,160M156,216L186,188" strokeWidth="1.5" opacity=".7" />
        </g>
        <path d="M98,190h56v24H98zM98,218h86v22H98zM128,162h56v24h-56z" fill="#D5DAE2" />
        <g fill="#7F8CA6"><rect x="106" y="196" width="9" height="12" /><rect x="124" y="196" width="9" height="12" /><rect x="108" y="224" width="9" height="12" /><rect x="138" y="224" width="9" height="12" /><rect x="160" y="224" width="9" height="12" /><rect x="140" y="168" width="9" height="12" /><rect x="162" y="168" width="9" height="12" /></g>
        <g stroke="#E0A21A" strokeWidth="2.5" fill="none" strokeLinejoin="round">
          <path d="M262,240V70M274,240V84" /><path d={lattice.join('')} strokeWidth="1.6" />
          <path d="M176,78H352M176,78L268,54L352,78" /><path d={jib.join('')} strokeWidth="1.4" /><path d="M268,54V78M268,54L236,78" strokeWidth="1.6" />
          <path d="M262,70L268,54L274,84" />
        </g>
        <rect x="330" y="78" width="20" height="14" fill="#5B6478" /><rect x="258" y="84" width="20" height="15" rx="2" fill="#F2B01E" stroke="#A87200" strokeWidth="1.5" /><rect x="262" y="87" width="8" height="7" fill="#31477A" />
        <circle className="bd-blink" style={{ '--d': '1.6s' }} cx="268" cy="51" r="3" fill="#FF4D4D" />
        <rect x="-160" y="235" width="720" height="5" fill="#B98A55" />
        <path d="M0,240v-9q30,-9 58,0t54,-3v12z" fill="#B98A55" /><path d="M214,240q22,-20 44,-6t40,-2v8z" fill="#A87946" />
        {[0, 1, 2, 3, 4, 5].map((k) => <rect key={k} x={300 + k * 17} y="228" width="15" height="6" fill={k % 2 ? '#fff' : '#FF6A1A'} />)}
        <path d="M302,234v6M399,234v6M350,234v6" stroke="#5B6478" strokeWidth="2" />
      </L>
      <L c="bd-sway" v={{ '--d': '11s', '--from': '-11%', '--to': '13%' }}>
        <rect x="232" y="78" width="14" height="6" rx="1.5" fill="#5B6478" /><path d="M239,84V150" stroke="#3C4458" strokeWidth="1.4" /><path d="M239,150l-10,10M239,150l10,10" stroke="#3C4458" strokeWidth="1.2" />
        <rect x="224" y="160" width="30" height="9" fill="#D9772E" stroke="#9A4E18" strokeWidth="1.2" /><path d="M234,160v9M244,160v9" stroke="#9A4E18" strokeWidth="1.2" />
      </L>
      {birds('#3C4458')}
    </>
  )
}

const SEA = tile(120, 60, `<path d='M0 16q15 -9 30 0t30 0 30 0 30 0' fill='none' stroke='#fff' stroke-opacity='.55' stroke-width='2.4' stroke-linecap='round'/><path d='M-30 46q15 -8 30 0t30 0 30 0 30 0 30 0' fill='none' stroke='#fff' stroke-opacity='.3' stroke-width='2'/>`)

const SCENES = {
  harbor: { Scene: Harbor, sky: 'linear-gradient(#BDE7F6, #E8F7FA)', ground: 'linear-gradient(#49AFDA, #A9E0EF 55%, #D3F1F6)', waves: true },
  lot: { Scene: City, sky: 'linear-gradient(#14163A 0%, #2A2A6C 55%, #6E4690 84%, #E5876A 100%)', ground: 'linear-gradient(#0C0E26, #1B1D40 30%)' },
  rail: { Scene: Country, sky: 'linear-gradient(#FFF4DC, #FFE0A8 60%, #FFBC80)', ground: 'linear-gradient(#8C9A4E, #C9C680 45%, #EADFAE)' },
  space: { Scene: Space, sky: 'radial-gradient(ellipse 70% 40% at 25% 18%, #46308F 0%, transparent 70%), radial-gradient(ellipse 60% 35% at 85% 70%, rgba(31,110,160,.55) 0%, transparent 70%), linear-gradient(#0B0A24, #19154A)', full: true },
  site: { Scene: Site, sky: 'linear-gradient(#BFE4FF, #EAF6FF)', ground: 'linear-gradient(#B98A55, #DDBB85 40%, #F4E4C6)' },
}

// `horizon` is how far down (px) the horizon sits; the scenery stands on it, just behind the top of the board.
export default memo(function Backdrop({ theme, horizon, clear = 60 }) {
  const s = SCENES[theme.id]
  const box = useRef(null)
  const [width, setWidth] = useState(0)
  useLayoutEffect(() => {
    const measure = () => setWidth(box.current.getBoundingClientRect().width)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(box.current)
    return () => ro.disconnect()
  }, [])
  if (!s) return null
  const { Scene } = s
  // The tallest scenery uses about 80% of the strip. Keep its top clear of the header on short screens.
  const stripHeight = Math.min(width, 620) * 0.6
  const scale = stripHeight ? Math.min(1, Math.max(0.58, (horizon - clear) / (stripHeight * 0.8))) : 1
  return (
    <div ref={box} className="bd" aria-hidden="true">
      <div className="bd-sky" style={{ height: s.full ? '100%' : horizon, background: s.sky }}>
        {s.full && (
          <>
            <div className="bd-fill bd-twinkle" style={{ backgroundImage: STARS_A, backgroundSize: '230px 230px', '--d': '3.4s', '--low': 0.35 }} />
            <div className="bd-fill bd-twinkle" style={{ backgroundImage: STARS_B, backgroundSize: '170px 170px', '--d': '5.2s', '--delay': '-2s', '--low': 0.2 }} />
          </>
        )}
        <div className="bd-clip" style={{ height: horizon }}>
          {width > 0 && horizon > 0 && <div className="bd-strip" style={{ transform: `translateX(-50%) scale(${scale.toFixed(3)})` }}><Scene /></div>}
        </div>
      </div>
      {!s.full && (
        <div className="bd-ground" style={{ top: horizon, background: s.ground }}>
          {s.waves && <div className="bd-waves" style={{ backgroundImage: SEA }} />}
        </div>
      )}
    </div>
  )
})
