import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { SIZE, posOf, slideRange } from '../game/engine.js'
import { PartTop, artTransform, buildPiece } from '../game/themes.jsx'
import Surface, { frameGrain } from './Surface.jsx'
import { sfx } from '../game/audio.js'

const clamp = (v, a, b) => Math.min(b, Math.max(a, v))

// One sliding piece. Each part of it (wheels, body, cabin...) is a stack of flat slices at increasing heights
// with a detailed top face, so the browser's real 3D perspective gives it walls, height and parallax.
const Piece = memo(function Piece({ p, index, pos, cell, theme, paint, state, handlers, label }) {
  const hero = index === 0
  const vertical = p.dir === 'v'
  const x = (vertical ? p.c : pos) * cell
  const y = (vertical ? pos : p.r) * cell
  const color = theme.palette[(index - 1) % theme.palette.length]
  const { parts, shadow } = useMemo(() => buildPiece({ theme, len: p.len, color, hero, paint, variant: (index >> 1) % 2 }), [theme, p.len, color, hero, paint, index])
  const { viewBox, tf } = artTransform(p.len, vertical, !hero && index % 2 === 1)
  const moving = state === 'dragging'
  const slice = (key, z, children, style) => (
    <svg key={key} viewBox={viewBox} style={{ transform: `translateZ(${(z * cell).toFixed(2)}px)`, ...style }} aria-hidden="true">
      <g transform={tf}>{children}</g>
    </svg>
  )
  const top = Math.max(...parts.map((q) => q.z1))
  return (
    <div
      className={`piece ${state || ''} ${theme.motion || ''}`}
      style={{
        width: (vertical ? 1 : p.len) * cell,
        height: (vertical ? p.len : 1) * cell,
        transform: `translate3d(${x}px, ${y}px, 2px)`, // sits just above the floor so touches always land on the piece
        transition: moving ? 'none' : state === 'exiting' ? 'transform 650ms cubic-bezier(.5,0,.9,.5)' : 'transform 170ms cubic-bezier(.2,.9,.3,1.25)',
        zIndex: moving ? 5 : 1,
        '--bob': `${-(index * 0.37) % 3}s`,
      }}
      role="button" tabIndex={state === 'locked' ? -1 : 0} aria-label={label}
      data-piece={index}
      onPointerDown={(e) => handlers.start(e, index)}
      onKeyDown={(e) => handlers.key(e, index)}
    >
      <svg viewBox={viewBox} style={{ transform: `translate3d(${cell * 0.09}px, ${cell * 0.15}px, 0px)`, filter: `blur(${Math.max(2, cell * 0.07)}px)`, opacity: 0.38 }} aria-hidden="true">
        <g transform={tf}><path d={shadow} fill="#000" /></g>
      </svg>
      <div className="lift">
        {parts.map((q, i) => {
          const out = []
          for (let k = 1; k <= q.n; k++) {
            const t = k / (q.n + 1)
            out.push(slice(`${i}-${k}`, q.z0 + (q.z1 - q.z0) * t, <path d={q.sil} fill={typeof q.side === 'function' ? q.side(t) : q.side} />))
          }
          out.push(slice(`${i}-top`, q.z1, <PartTop p={q} />))
          return out
        })}
        <div className="absolute inset-0" style={{ transform: `translateZ(${top * cell + 1}px)` }} />
      </div>
    </div>
  )
})

export default function Board({ pieces, theme, paint, tilt = 15, hint, exiting, locked, onMove }) {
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
  const cell = Math.max(0, Math.floor((size - rim * 3) / SIZE))
  const heroRow = pieces[0].r

  // Handlers read the latest props through a ref so they stay stable and untouched pieces don't re-render mid-drag.
  const live = useRef({})
  live.current = { pieces, locked, onMove }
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
  const start = useCallback((e, i) => {
    if (live.current.locked) return
    // A drag can be left hanging if the phone interrupts the touch (a notification, a system gesture, switching apps)
    // and never reports the finger lifting. A new touch always clears it, so the board can never get stuck.
    if (drag.current && finish(true)) return
    const { pieces } = live.current
    const rect = floor.current.getBoundingClientRect()
    const p = pieces[i]
    const [min, max] = slideRange(pieces, i)
    drag.current = {
      i, id: e.pointerId, x: e.clientX, y: e.clientY, from: posOf(p), pos: posOf(p), min, max,
      unit: (p.dir === 'h' ? rect.width : rect.height) / SIZE, horizontal: p.dir === 'h', lastCell: posOf(p), bumped: false,
    }
    // Follow the finger from the window, so the drag still ends properly if the touch leaves the piece.
    window.addEventListener('pointermove', move, true)
    window.addEventListener('pointerup', end, true)
    window.addEventListener('pointercancel', end, true)
    try { e.currentTarget.setPointerCapture?.(e.pointerId) } catch { /* not essential */ }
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
    const { pieces, locked, onMove } = live.current
    if (locked) return
    const p = pieces[i]
    const step = p.dir === 'h' ? (e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0) : e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0
    if (!step) return
    e.preventDefault()
    const [min, max] = slideRange(pieces, i)
    const to = posOf(p) + step
    if (to < min || to > max) sfx.bump()
    else onMove(i, to)
  }, [])
  const handlers = useRef({ start, key }).current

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
            <div ref={floor} className="floor" style={{ width: cell * SIZE, height: cell * SIZE, '--cell': `${cell}px` }}>
              <Surface theme={theme} cell={cell} />
              {/* the exit: a gap in the right wall on the hero's row */}
              <div
                className="absolute flex items-center justify-center exit-chevrons"
                style={{
                  left: cell * SIZE - 2, top: heroRow * cell + 3, width: rim * 2 + 2, height: cell - 6,
                  background: theme.floor, borderRadius: `0 ${rim}px ${rim}px 0`,
                  boxShadow: `0 ${Math.round(rim * 0.7)}px 0 rgba(0,0,0,.28)`,
                  color: '#fff', fontFamily: 'var(--font-display)', fontSize: cell * 0.42, letterSpacing: -2,
                }}
                aria-label="Exit"
              >
                <span>›</span><span>›</span>
              </div>
              {hintPiece && (
                <div
                  className="ghost"
                  style={{
                    left: (hintPiece.dir === 'h' ? hint.to : hintPiece.c) * cell + 4,
                    top: (hintPiece.dir === 'v' ? hint.to : hintPiece.r) * cell + 4,
                    width: (hintPiece.dir === 'h' ? hintPiece.len : 1) * cell - 8,
                    height: (hintPiece.dir === 'v' ? hintPiece.len : 1) * cell - 8,
                  }}
                />
              )}
              {pieces.map((p, i) => {
                const isDrag = dragging?.i === i
                const state = locked && !(exiting && i === 0) ? 'locked' : exiting && i === 0 ? 'exiting' : isDrag ? 'dragging' : hint?.i === i ? 'hinted' : ''
                return (
                  <Piece
                    key={i} p={p} index={i} cell={cell} theme={theme} paint={paint} state={state}
                    pos={exiting && i === 0 ? SIZE + 1.5 : isDrag ? dragging.pos : posOf(p)}
                    label={`${i === 0 ? `Your ${theme.hero}` : `Piece ${i}`}, slides ${p.dir === 'h' ? 'left and right' : 'up and down'}`}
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
