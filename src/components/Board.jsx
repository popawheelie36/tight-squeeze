import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { posOf, slideRange } from '../game/engine.js'
import { PartTop, artTransform, buildPiece } from '../game/themes.jsx'
import Surface, { frameGrain } from './Surface.jsx'
import { sfx } from '../game/audio.js'

const clamp = (v, a, b) => Math.min(b, Math.max(a, v))

// One sliding piece. Each part of it (wheels, body, cabin...) is a stack of flat slices at increasing heights
// with a detailed top face, so the browser's real 3D perspective gives it walls, height and parallax.
const Piece = memo(function Piece({ p, index, pos, cell, theme, paint, state, handlers, label, lite }) {
  const hero = index === 0
  const vertical = p.dir === 'v'
  const bent = p.shape !== 'I'
  const x = (vertical ? p.c : pos) * cell
  const y = (vertical ? pos : p.r) * cell
  const color = theme.palette[(index - 1) % theme.palette.length]
  const { parts, shadow, shadows, inner } = useMemo(
    () => buildPiece({ theme, len: p.len, color, hero, paint, variant: (index >> 1) % 2, piece: p }),
    [theme, p.len, p.cells, p.shape, p.dir, color, hero, paint, index],
  )
  // straight pieces are drawn facing right and turned to fit; bent ones are drawn directly on their squares
  const { viewBox, tf } = bent ? { viewBox: `0 0 ${p.w * 100} ${p.h * 100}` } : artTransform(p.len, vertical, !hero && index % 2 === 1)
  const moving = state === 'dragging'
  // a part can carry its own placement (bent pieces: the vehicle and its attachments sit in different spots)
  const slice = (key, z, q, children) => (
    <svg key={key} viewBox={viewBox} style={{ transform: `translateZ(${(z * cell).toFixed(2)}px)` }} aria-hidden="true">
      <g transform={(q.tf ?? tf) || undefined}>{q.inner ? <g transform={q.inner}>{children}</g> : children}</g>
    </svg>
  )
  const top = Math.max(...parts.map((q) => q.z1))
  // one touch target per square the piece covers (so the gap in a U stays free for whatever is parked in it)
  const pad = (z) => p.cells.map(([dr, dc]) => (
    <div key={`${z}-${dr}-${dc}`} className="pad" style={{ left: dc * cell, top: dr * cell, width: cell, height: cell, transform: `translateZ(${z}px)` }} />
  ))
  return (
    <div
      className={`piece ${state || ''} ${theme.motion || ''}`}
      style={{
        width: p.w * cell,
        height: p.h * cell,
        transform: `translate3d(${x}px, ${y}px, 2px)`, // sits just above the floor so touches always land on the piece
        transition: moving ? 'none' : state === 'exiting' ? 'transform 650ms cubic-bezier(.5,0,.9,.5)' : 'transform 170ms cubic-bezier(.2,.9,.3,1.25)',
        zIndex: moving ? 5 : 1,
        '--bob': `${-(index * 0.37) % 3}s`,
      }}
      role="button" tabIndex={state === 'locked' ? -1 : 0} aria-label={label}
      data-piece={index}
      onKeyDown={(e) => handlers.key(e, index)}
    >
      {pad(0)}
      <svg viewBox={viewBox} style={{ transform: `translate3d(${cell * 0.09}px, ${cell * 0.15}px, 0px)`, filter: `blur(${Math.max(2, cell * 0.07)}px)`, opacity: 0.38 }} aria-hidden="true">
        {shadows ? shadows.map((sh, k) => <path key={k} d={sh.d} transform={sh.tf} fill="#000" />) : <g transform={tf}><path d={shadow} transform={inner} fill="#000" /></g>}
      </svg>
      <div className="lift">
        {parts.map((q, i) => {
          const out = []
          const n = lite === 2 ? Math.min(q.n, 2) : lite === 1 ? Math.ceil(q.n * 0.67) : q.n // fewer wall slices on bigger boards, where squares are small
          for (let k = 1; k <= n; k++) {
            const t = k / (n + 1)
            const fill = typeof q.side === 'function' ? q.side(t) : q.side
            out.push(slice(`${i}-${k}`, q.z0 + (q.z1 - q.z0) * t, q, q.shapes ? q.shapes.map((sh, j) => <path key={j} d={sh.d} transform={sh.tf} fill={fill} />) : <path d={q.sil} fill={fill} />))
          }
          out.push(slice(`${i}-top`, q.z1, q, <PartTop p={q} />))
          return out
        })}
        {pad(top * cell + 1)}
      </div>
    </div>
  )
})

export default function Board({ pieces, size: N = 6, theme, paint, tilt = 15, hint, exiting, locked, onMove }) {
  const wrap = useRef(null)
  const floor = useRef(null)
  const drag = useRef(null)
  const [size, setSize] = useState(0)
  const [dragging, setDragging] = useState(null) // { i, pos }

  useLayoutEffect(() => {
    const measure = () => {
      const r = wrap.current.getBoundingClientRect()
      setSize(Math.floor(Math.min(r.width, r.height)))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(wrap.current)
    return () => ro.disconnect()
  }, [])

  const rim = Math.max(8, Math.round(size * 0.04))
  const cell = Math.max(0, Math.floor((size - rim * 3) / N))
  const heroRow = pieces[0].r

  // Handlers read the latest props through a ref so they stay stable and untouched pieces don't re-render mid-drag.
  const live = useRef({})
  live.current = { pieces, locked, onMove, N }
  // Ends the current drag. `commit` snaps the piece to the nearest square and counts the move.
  // Returns true if the board changed.
  const finish = useCallback((commit) => {
    const d = drag.current
    if (!d) return false
    drag.current = null
    window.removeEventListener('pointermove', move, true)
    window.removeEventListener('pointerup', end, true)
    window.removeEventListener('pointercancel', end, true)
    setDragging(null)
    const to = Math.round(d.pos)
    if (!commit || to === d.from) return false
    live.current.onMove(d.i, to)
    return true
  }, [])
  const move = useCallback((e) => {
    const d = drag.current
    if (!d || e.pointerId !== d.id) return
    const raw = d.from + (d.horizontal ? e.clientX - d.x : e.clientY - d.y) / d.unit
    const pos = clamp(raw, d.min, d.max)
    if (Math.abs(raw - pos) > 0.3 && !d.bumped) { d.bumped = true; sfx.bump() }
    if (Math.abs(raw - pos) < 0.1) d.bumped = false
    const c = Math.round(pos)
    if (c !== d.lastCell) { d.lastCell = c; sfx.tick() }
    d.pos = pos
    setDragging({ i: d.i, pos })
  }, [])
  const end = useCallback((e) => {
    if (drag.current && e.pointerId === drag.current.id) finish(true)
  }, [])
  // Every touch on the board comes through here. Normally it lands straight on a piece. As a safety net, if the
  // browser reports the surface underneath instead (it can, briefly, while layers are animating), look through
  // everything under the finger for a piece before giving up.
  const press = useCallback((e) => {
    let el = e.target.closest?.('[data-piece]')
    if (!el) el = document.elementsFromPoint(e.clientX, e.clientY).map((x) => x.closest('[data-piece]')).find(Boolean)
    if (el && floor.current.contains(el)) start(e, Number(el.dataset.piece))
  }, [])
  const start = useCallback((e, i) => {
    if (live.current.locked) return
    // A drag can be left hanging if the phone interrupts the touch (a notification, a system gesture, switching apps)
    // and never reports the finger lifting. A new touch always clears it, so the board can never get stuck.
    if (drag.current && finish(true)) return
    const { pieces, N } = live.current
    const rect = floor.current.getBoundingClientRect()
    const p = pieces[i]
    const [min, max] = slideRange(pieces, i, N)
    drag.current = {
      i, id: e.pointerId, x: e.clientX, y: e.clientY, from: posOf(p), pos: posOf(p), min, max,
      unit: (p.dir === 'h' ? rect.width : rect.height) / N, horizontal: p.dir === 'h', lastCell: posOf(p), bumped: false,
    }
    // Follow the finger from the window, so the drag still ends properly if the touch leaves the piece.
    window.addEventListener('pointermove', move, true)
    window.addEventListener('pointerup', end, true)
    window.addEventListener('pointercancel', end, true)
    setDragging({ i, pos: posOf(p) })
  }, [])
  // Also drop the piece in place whenever the game loses the screen or focus mid-drag.
  useEffect(() => {
    const release = () => finish(true)
    const hidden = () => { if (document.hidden) finish(true) }
    window.addEventListener('blur', release)
    window.addEventListener('pagehide', release)
    document.addEventListener('visibilitychange', hidden)
    return () => {
      window.removeEventListener('blur', release)
      window.removeEventListener('pagehide', release)
      document.removeEventListener('visibilitychange', hidden)
      finish(false)
    }
  }, [])
  const key = useCallback((e, i) => {
    const { pieces, locked, onMove, N } = live.current
    if (locked) return
    const p = pieces[i]
    const step = p.dir === 'h' ? (e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0) : e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0
    if (!step) return
    e.preventDefault()
    const [min, max] = slideRange(pieces, i, N)
    const to = posOf(p) + step
    if (to < min || to > max) sfx.bump()
    else onMove(i, to)
  }, [])
  const handlers = useRef({ key }).current

  const hintPiece = hint && pieces[hint.i]
  return (
    <div ref={wrap} className="w-full h-full flex items-center justify-center">
      {cell > 0 && (
        <div className="scene">
          <div
            className="tray"
            style={{
              padding: rim, marginRight: rim, backgroundColor: theme.frame, ...frameGrain(theme, cell),
              transform: `rotateX(${tilt}deg)`,
              boxShadow: `0 ${Math.round(rim * 1.1)}px 0 ${theme.frameDark}, 0 ${rim * 2.4}px ${rim * 1.6}px rgba(0,0,0,.28)`,
            }}
          >
            <div ref={floor} className="floor" onPointerDown={press} style={{ width: cell * N, height: cell * N, '--cell': `${cell}px` }}>
              <Surface theme={theme} cell={cell} />
              {/* the exit: a gap in the right wall on the hero's row */}
              <div
                className="absolute flex items-center justify-center exit-chevrons"
                style={{
                  left: cell * N - 2, top: heroRow * cell + 3, width: rim * 2 + 2, height: cell - 6,
                  background: theme.floor, borderRadius: `0 ${rim}px ${rim}px 0`,
                  boxShadow: `0 ${Math.round(rim * 0.7)}px 0 rgba(0,0,0,.28)`,
                  color: '#fff', fontFamily: 'var(--font-display)', fontSize: cell * 0.42, letterSpacing: -2,
                }}
                aria-label="Exit"
              >
                <span>›</span><span>›</span>
              </div>
              {hintPiece && hintPiece.cells.map(([dr, dc]) => (
                <div
                  key={`${dr}-${dc}`} className="ghost"
                  style={{
                    left: ((hintPiece.dir === 'h' ? hint.to : hintPiece.c) + dc) * cell + 4,
                    top: ((hintPiece.dir === 'v' ? hint.to : hintPiece.r) + dr) * cell + 4,
                    width: cell - 8, height: cell - 8,
                  }}
                />
              ))}
              {pieces.map((p, i) => {
                const isDrag = dragging?.i === i
                const state = locked && !(exiting && i === 0) ? 'locked' : exiting && i === 0 ? 'exiting' : isDrag ? 'dragging' : hint?.i === i ? 'hinted' : ''
                return (
                  <Piece
                    key={i} p={p} index={i} cell={cell} theme={theme} paint={paint} state={state}
                    pos={exiting && i === 0 ? N + 1.5 : isDrag ? dragging.pos : posOf(p)}
                    lite={N >= 8 ? 2 : N === 7 ? 1 : 0}
                    label={`${i === 0 ? `Your ${theme.hero}` : p.shape === 'I' ? `Piece ${i}` : `${p.shape}-shaped piece ${i}`}, slides ${p.dir === 'h' ? 'left and right' : 'up and down'}`}
                    handlers={handlers}
                  />
                )
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
