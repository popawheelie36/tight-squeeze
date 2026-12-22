import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useApp } from '../App.jsx'
import Board from '../components/Board.jsx'
import WinModal from '../components/WinModal.jsx'
import Backdrop from '../components/Backdrop.jsx'
import { isSolved, solve, withPos } from '../game/engine.js'
import { CAMPAIGN, dailyLevel } from '../game/levels.js'
import { paintById } from '../game/themes.jsx'
import { HINT_COST, recordWin, threeStarMoves, twoStarMoves } from '../game/scoring.js'
import { Coins, CoinIcon, DifficultyTag, Icon, Stars } from '../components/ui.jsx'
import { sfx } from '../game/audio.js'

export default function Game({ mode, index }) {
  const { profile, setProfile, go, store, route } = useApp()
  const level = useMemo(() => (mode === 'daily' ? dailyLevel() : CAMPAIGN[index]), [mode, index])
  const theme = level.theme
  const [pieces, setPieces] = useState(level.pieces)
  const [history, setHistory] = useState([])
  const [hint, setHint] = useState(null)
  const [exiting, setExiting] = useState(false)
  const [reward, setReward] = useState(null)
  const [toast, setToast] = useState(null)
  // Where the scenery's horizon goes: just behind the top edge of the board, wherever the board ends up on this screen.
  const root = useRef(null)
  const area = useRef(null)
  const [horizon, setHorizon] = useState(0)
  useLayoutEffect(() => {
    const measure = () => {
      const a = area.current.getBoundingClientRect()
      const size = Math.min(a.width, a.height - 16)
      setHorizon(Math.round(a.top - root.current.getBoundingClientRect().top + a.height / 2 - size / 2 + size * 0.13))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(area.current)
    return () => ro.disconnect()
  }, [])
  // Lock the page while a level is showing. Phones decide whether a swipe scrolls the page from where they think
  // the finger landed, and on a board tilted in 3D they can get that wrong (more so near the edges), so marking
  // only the pieces as "don't scroll" is not enough. Here the whole screen refuses to scroll or bounce.
  useEffect(() => {
    const el = root.current
    const stop = (e) => { if (e.cancelable) e.preventDefault() }
    el.addEventListener('touchmove', stop, { passive: false })
    document.documentElement.classList.add('game-lock')
    return () => {
      el.removeEventListener('touchmove', stop)
      document.documentElement.classList.remove('game-lock')
    }
  }, [])
  const latest = useRef(profile)
  latest.current = profile
  const moves = history.length

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 2600)
    return () => clearTimeout(t)
  }, [toast])

  const onMove = (i, to) => {
    const next = pieces.slice()
    next[i] = withPos(pieces[i], to)
    setHistory((h) => [...h, pieces])
    setPieces(next)
    setHint(null)
    sfx.drop()
    if (isSolved(next, level.size)) {
      setExiting(true)
      const made = moves + 1
      setTimeout(() => {
        const result = recordWin(latest.current, { mode, index, moves: made, optimal: level.optimal })
        setProfile(result.profile)
        setReward(result.reward)
        sfx.win()
      }, 620)
    }
  }
  const undo = () => {
    if (!history.length || exiting) return
    sfx.undo()
    setPieces(history[history.length - 1])
    setHistory((h) => h.slice(0, -1))
    setHint(null)
  }
  const restart = () => {
    if (exiting) return
    sfx.undo()
    setPieces(level.pieces)
    setHistory([])
    setHint(null)
  }
  const showHint = () => {
    if (exiting || hint) return
    if (profile.coins < HINT_COST) { setToast(`A hint costs ${HINT_COST} coins. Earn coins by collecting stars.`); sfx.bump(); return }
    const path = solve(pieces, level.size)
    if (!path?.length) return
    setProfile({ ...profile, coins: profile.coins - HINT_COST })
    setHint(path[0])
    sfx.hint()
  }

  const three = threeStarMoves(level.optimal)
  const two = twoStarMoves(level.optimal)
  const onTrack = moves <= three ? 3 : moves <= two ? 2 : 1
  const title = mode === 'daily' ? "Today's puzzle" : `Level ${index + 1}`
  const hasNext = mode === 'campaign' && index + 1 < CAMPAIGN.length
  const plate = `plate ${theme.dark ? 'dark' : ''}`
  const bent = level.pieces.some((p) => p.shape !== 'I')

  return (
    <div ref={root} className="game-root relative overflow-hidden" style={{ background: theme.page, color: theme.text }}>
      <Backdrop theme={theme} horizon={horizon} />
      <div className="screen !h-dvh relative z-10">
        <div className="flex items-center gap-3">
          <button className="btn btn-icon" onClick={() => { sfx.tap(); go(mode === 'daily' ? 'home' : 'levels') }} aria-label="Back"><Icon name="back" /></button>
          <div className="flex-1 min-w-0"><div className={plate}>
            <h1 className="h-display text-[26px] truncate">{title}</h1>
            <div className="text-[14px] -mt-0.5 flex items-center gap-2">
              <DifficultyTag d={level.difficulty} />
              <span className="opacity-80 truncate">{theme.name}</span>
            </div>
          </div></div>
          <span style={{ color: '#1B2340' }}><Coins n={profile.coins} /></span>
        </div>

        <div className="flex items-end justify-between mt-3">
          <div className={plate}>
            <div className="text-[14px] opacity-80">Moves</div>
            <div className="h-display text-[44px] leading-none" aria-live="polite">{moves}</div>
          </div>
          <div className={`${plate} text-right`}>
            <Stars n={onTrack} size={24} />
            <div className="text-[14px] opacity-80">
              {onTrack === 3 ? `3 stars in ${three} moves or fewer` : onTrack === 2 ? `2 stars in ${two} moves or fewer` : 'Finish for 1 star'}
            </div>
          </div>
        </div>

        <div ref={area} className="flex-1 min-h-0 py-2">
          <Board pieces={pieces} size={level.size} theme={theme} paint={paintById(profile.paint)} tilt={store.settings.tilt} hint={hint} exiting={exiting} locked={exiting} onMove={onMove} />
        </div>

        <p className="text-center text-[15px] leading-snug min-h-[22px] mb-3 opacity-90">
          {hint ? 'Slide the bobbing piece to the dashed spot.' : `Get the ${theme.hero} with the star to ${theme.exit}.${bent ? ' Wide pieces still only drive forwards and backwards.' : ''}`}
        </p>

        <div className="grid grid-cols-3 gap-3" style={{ color: '#1B2340' }}>
          <button className="btn flex-col !gap-1 !py-2 !text-[16px]" onClick={undo} disabled={!moves || exiting}><Icon name="undo" size={24} />Undo</button>
          <button className="btn flex-col !gap-1 !py-2 !text-[16px]" onClick={restart} disabled={!moves || exiting}><Icon name="restart" size={24} />Restart</button>
          <button className="btn btn-sun flex-col !gap-1 !py-2 !text-[16px]" onClick={showHint} disabled={exiting || !!hint} aria-label={`Hint, costs ${HINT_COST} coins`}>
            <Icon name="bulb" size={24} /><span className="inline-flex items-center gap-1">Hint<CoinIcon size={16} />{HINT_COST}</span>
          </button>
        </div>
      </div>

      {toast && <div className="toast card px-4 py-3 text-[15px]" style={{ color: '#1B2340' }} role="status">{toast}</div>}
      {reward && (
        <WinModal
          reward={reward} mode={mode} profile={profile} levelNumber={index + 1}
          onNext={hasNext ? () => go('game', { mode: 'campaign', index: index + 1 }) : null}
          onReplay={() => go('game', { mode, index, n: (route.n || 0) + 1 })}
          onHome={() => go(mode === 'daily' ? 'home' : 'levels')}
        />
      )}
    </div>
  )
}
