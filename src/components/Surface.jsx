// The textured playing surface for each theme: rippling water, speckled asphalt, track ballast,
// steel deck plates and churned dirt. Textures are small generated SVG tiles, so there are no image files.
const svgUrl = (svg) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`

// Seamless speckle / grain. rgb is "r g b" in 0..1, gain and cut shape how sparse the specks are.
const noise = (freq, rgb, gain, cut, octaves = 2, size = 220) => {
  const [r, g, b] = rgb.split(' ')
  return svgUrl(
    `<svg xmlns='http://www.w3.org/2000/svg' width='${size}' height='${size}'><filter id='n' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='${octaves}' seed='7' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 ${r} 0 0 0 0 ${g} 0 0 0 0 ${b} ${gain} 0 0 0 ${cut}'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>`,
  )
}
export const tile = (w, h, body) => svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${body}</svg>`)

const WAVES = tile(120, 44, `<path d='M0 12q15 -9 30 0t30 0 30 0 30 0' fill='none' stroke='#fff' stroke-opacity='.5' stroke-width='2.4' stroke-linecap='round'/><path d='M-30 34q15 -8 30 0t30 0 30 0 30 0 30 0' fill='none' stroke='#fff' stroke-opacity='.26' stroke-width='2'/>`)
const SWELL = tile(200, 90, `<path d='M0 24q25 -14 50 0t50 0 50 0 50 0' fill='none' stroke='#0B5E8E' stroke-opacity='.35' stroke-width='7' stroke-linecap='round'/><path d='M-50 68q25 -12 50 0t50 0 50 0 50 0 50 0' fill='none' stroke='#9BE4F5' stroke-opacity='.3' stroke-width='5'/>`)
const BUOYS = tile(100, 100, `<circle cx='0' cy='0' r='5' fill='#fff' fill-opacity='.75'/><circle cx='100' cy='0' r='5' fill='#fff' fill-opacity='.75'/><circle cx='0' cy='100' r='5' fill='#fff' fill-opacity='.75'/><circle cx='100' cy='100' r='5' fill='#fff' fill-opacity='.75'/>`)

const BAYS = tile(100, 100, `<path d='M0 0H100M0 0V100' stroke='#F4F1E4' stroke-opacity='.75' stroke-width='5' stroke-dasharray='30 8 46 16'/><path d='M38 50h20m-8 -8l8 8-8 8' fill='none' stroke='#F4F1E4' stroke-opacity='.16' stroke-width='5' stroke-linecap='round' stroke-linejoin='round'/>`)
const STAINS = tile(300, 300, `<ellipse cx='70' cy='210' rx='34' ry='22' fill='#000' fill-opacity='.2'/><ellipse cx='222' cy='84' rx='24' ry='30' fill='#000' fill-opacity='.16'/><path d='M130 20q30 40 10 90t30 110' fill='none' stroke='#000' stroke-opacity='.22' stroke-width='2'/><path d='M20 120q60 10 90 -20' fill='none' stroke='#000' stroke-opacity='.18' stroke-width='2'/>`)

const sleepersH = [8, 30, 70, 92].map((x) => `<rect x='${x - 5}' y='24' width='10' height='52' rx='2' fill='#5A3D25'/>`).join('')
const sleepersV = [8, 30, 70, 92].map((y) => `<rect x='24' y='${y - 5}' width='52' height='10' rx='2' fill='#5A3D25'/>`).join('')
const TRACKS = tile(100, 100, `${sleepersH}${sleepersV}<path d='M0 35H100M0 65H100M35 0V100M65 0V100' stroke='#3C4252' stroke-width='6'/><path d='M0 34H100M0 64H100M34 0V100M64 0V100' stroke='#C9D0DE' stroke-width='2'/>`)

const PLATES = tile(100, 100, `<rect x='3' y='3' width='94' height='94' rx='7' fill='#34306B'/><path d='M3 90V10a7 7 0 017-7h80' fill='none' stroke='#6F6BB8' stroke-opacity='.8' stroke-width='2'/><path d='M97 10v80a7 7 0 01-7 7H10' fill='none' stroke='#0F0D2A' stroke-opacity='.8' stroke-width='2'/><g fill='#8E8AD6' fill-opacity='.8'><circle cx='13' cy='13' r='2.6'/><circle cx='87' cy='13' r='2.6'/><circle cx='13' cy='87' r='2.6'/><circle cx='87' cy='87' r='2.6'/></g><path d='M24 50h52M50 24v52' stroke='#7FE7FF' stroke-opacity='.14' stroke-width='2' stroke-dasharray='5 7'/>`)
const GLOWGRID = tile(100, 100, `<path d='M0 0H100M0 0V100' stroke='#7FE7FF' stroke-opacity='.7' stroke-width='3'/>`)

const GROOVES = tile(100, 100, `<path d='M0 0H100M0 0V100' stroke='#8A5A2B' stroke-opacity='.55' stroke-width='5'/><path d='M0 3.5H100M3.5 0V100' stroke='#fff' stroke-opacity='.4' stroke-width='2'/>`)
const KNOTS = tile(300, 300, `<g fill='none' stroke='#8A5A2B' stroke-opacity='.3' stroke-width='2'><ellipse cx='80' cy='60' rx='16' ry='7'/><ellipse cx='80' cy='60' rx='30' ry='14'/><ellipse cx='220' cy='210' rx='12' ry='6'/><ellipse cx='220' cy='210' rx='26' ry='13'/></g><path d='M0 150H300' stroke='#8A5A2B' stroke-opacity='.35' stroke-width='3'/>`)

// construction site: tyre and track marks pressed into the dirt, a puddle, and spray-painted survey crosses
const TREADS = tile(300, 300, `<g fill='none' stroke='#4A2E14' stroke-opacity='.42' stroke-width='11' stroke-dasharray='4 5'><path d='M-10 60Q120 20 310 90'/><path d='M-10 88Q120 48 310 118'/><path d='M70 -10Q110 150 40 310'/><path d='M98 -10Q138 150 68 310'/><path d='M180 310Q230 220 310 200'/></g><ellipse cx='214' cy='236' rx='40' ry='20' fill='#3E2A16' fill-opacity='.55'/><ellipse cx='214' cy='234' rx='33' ry='15' fill='#7FA9BF' fill-opacity='.75'/><path d='M192 230q18 -8 36 -2' fill='none' stroke='#fff' stroke-opacity='.6' stroke-width='2.5' stroke-linecap='round'/><g fill='#C9A273' fill-opacity='.8'><circle cx='40' cy='180' r='4'/><circle cx='150' cy='150' r='5'/><circle cx='250' cy='40' r='4'/><circle cx='130' cy='270' r='3.5'/><circle cx='20' cy='20' r='3.5'/></g><g fill='#5A3A1C' fill-opacity='.7'><circle cx='170' cy='60' r='4'/><circle cx='270' cy='150' r='4.5'/><circle cx='60' cy='250' r='4'/></g>`)
const cross = (x, y) => `<path d='M${x - 10} ${y}H${x + 10}M${x} ${y - 10}V${y + 10}'/>`
const SURVEY = tile(100, 100, `<g stroke='#FF6A1A' stroke-opacity='.9' stroke-width='4.5' stroke-linecap='round'>${cross(0, 0)}${cross(100, 0)}${cross(0, 100)}${cross(100, 100)}</g>`)
const HAZARD = tile(40, 40, `<path d='M-20 20L20 -20M0 40L40 0M20 60L60 20' stroke='#1B2340' stroke-width='14'/>`)

const layer = (image, size, extra) => ({ backgroundImage: image, backgroundSize: size, ...extra })

export default function Surface({ theme, cell }) {
  const c = `${cell}px ${cell}px`
  const big = `${cell * 3}px ${cell * 3}px`
  let layers
  if (theme.id === 'harbor') {
    layers = [
      { background: 'linear-gradient(160deg, #3DB4DE 0%, #2A93C6 55%, #1F7FB4 100%)' },
      layer(noise('0.012 0.03', '1 1 1', 1.6, -0.55, 2, 300), big, { opacity: 0.55 }),
      { className: 'drift-b', ...layer(SWELL, `${cell * 2}px ${cell * 0.9}px`, { left: -cell * 2, right: 0 }) },
      { className: 'drift-a', ...layer(WAVES, `${cell * 1.2}px ${cell * 0.44}px`, { left: 0, right: -cell * 1.2 }) },
      layer(BUOYS, c),
    ]
  } else if (theme.id === 'lot') {
    layers = [
      { background: 'linear-gradient(170deg, #565E70, #434A5B)' },
      layer(noise(1.1, '1 1 1', 3.2, -1.75), `${cell * 2.2}px ${cell * 2.2}px`, { opacity: 0.55 }),
      layer(noise(0.9, '0 0 0', 3.4, -1.7), `${cell * 2.6}px ${cell * 2.6}px`, { opacity: 0.6 }),
      layer(noise(0.03, '0 0 0', 1.8, -0.75, 3, 300), big, { opacity: 0.4 }),
      layer(STAINS, big),
      layer(BAYS, c),
    ]
  } else if (theme.id === 'rail') {
    layers = [
      { background: '#A08A70' },
      layer(noise(0.85, '0.22 0.16 0.1', 3.6, -1.6), `${cell * 2.2}px ${cell * 2.2}px`, { opacity: 0.75 }),
      layer(noise(1.2, '1 0.95 0.85', 3.4, -1.8), `${cell * 2.7}px ${cell * 2.7}px`, { opacity: 0.6 }),
      layer(TRACKS, c),
    ]
  } else if (theme.id === 'space') {
    layers = [
      { background: '#16143A' },
      layer(PLATES, c),
      layer(noise(0.9, '1 1 1', 2.6, -1.5), `${cell * 2.4}px ${cell * 2.4}px`, { opacity: 0.12 }),
      { className: 'glow-pulse', ...layer(GLOWGRID, c) },
      { background: 'radial-gradient(circle at 50% 45%, rgba(127,231,255,.16), transparent 65%)' },
    ]
  } else {
    layers = [
      { background: 'linear-gradient(165deg, #A9794A, #8A5F35)' },
      layer(noise(0.025, '0.2 0.11 0.04', 2.0, -0.8, 3, 300), big, { opacity: 0.7 }),
      layer(noise(1.0, '0.16 0.09 0.03', 3.4, -1.6), `${cell * 2.3}px ${cell * 2.3}px`, { opacity: 0.7 }),
      layer(noise(1.25, '1 0.9 0.74', 3.4, -1.85), `${cell * 2.8}px ${cell * 2.8}px`, { opacity: 0.6 }),
      layer(TREADS, big),
      layer(SURVEY, c),
    ]
  }
  return (
    <div className="surface" aria-hidden="true">
      {layers.map(({ className = '', ...style }, i) => <div key={i} className={`surface-layer ${className}`} style={style} />)}
      <div className="surface-layer" style={{ boxShadow: 'inset 0 9px 0 rgba(0,0,0,.26), inset 5px 0 0 rgba(0,0,0,.1), inset -5px 0 0 rgba(0,0,0,.1), inset 0 0 0 2px rgba(0,0,0,.2)', borderRadius: 10 }} />
    </div>
  )
}

// Finish for the tray's frame: wood, concrete or steel grain, or hazard stripes on the construction site.
const GRAIN = {
  harbor: noise('0.01 0.5', '0.25 0.12 0.02', 2.2, -0.8, 3, 300),
  lot: noise(1.0, '0 0 0', 2.6, -1.3),
  rail: noise(0.6, '0 0 0', 2.4, -1.1),
  space: noise(0.5, '0 0 0', 2.2, -1.0),
}
export const frameGrain = (theme, cell) =>
  theme.id === 'site'
    ? { backgroundImage: HAZARD, backgroundSize: `${Math.round(cell * 0.5)}px ${Math.round(cell * 0.5)}px` }
    : { backgroundImage: GRAIN[theme.id], backgroundSize: `${cell * 3}px ${cell * 3}px` }
