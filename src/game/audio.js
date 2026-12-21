// Tiny synthesized sound effects (no audio files).
let ctx = null
let on = true
let buzz = true
export const setAudio = (sound, haptics) => { on = sound; buzz = haptics }

function tone(freq, dur, type = 'triangle', gain = 0.07, delay = 0) {
  if (!on) return
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)()
    if (ctx.state !== 'running') ctx.resume().catch(() => {}) // phones pause audio for calls and notifications
    const t = ctx.currentTime + delay
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.type = type
    o.frequency.setValueAtTime(freq, t)
    g.gain.setValueAtTime(gain, t)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    o.connect(g).connect(ctx.destination)
    o.start(t)
    o.stop(t + dur + 0.02)
  } catch { /* no audio available */ }
}
const vibrate = (ms) => { if (buzz) try { navigator.vibrate?.(ms) } catch { /* unsupported */ } }

export const sfx = {
  tick: () => { tone(540, 0.035, 'triangle', 0.04); vibrate(5) },
  drop: () => { tone(310, 0.07); tone(210, 0.1, 'sine', 0.06, 0.03); vibrate(10) },
  bump: () => { tone(120, 0.08, 'square', 0.03); vibrate(20) },
  tap: () => tone(680, 0.03, 'triangle', 0.04),
  undo: () => { tone(420, 0.05); tone(320, 0.07, 'triangle', 0.05, 0.04) },
  hint: () => { tone(880, 0.08, 'sine', 0.06); tone(1175, 0.14, 'sine', 0.06, 0.08) },
  coin: () => { tone(988, 0.06, 'square', 0.03); tone(1319, 0.14, 'square', 0.03, 0.06) },
  win: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.2, 'triangle', 0.08, i * 0.09)); vibrate([20, 40, 20, 40, 60]) },
}
