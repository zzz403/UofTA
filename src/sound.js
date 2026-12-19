import { read, store } from './language.js'
import cue from './cue.js'

const volume = 0.72
let ctx, out, noise, bed, musicBuffer, loadingMusic, track
let enabled = read('sound') !== 'off'
let music = read('music') !== 'off'
let scene = null
let clock = () => 0
let notify = () => {}
let idleTimer, retryTimer
let startBell = false
let decodeFailed = false
let sessionType
// Positional music and the car stereo share the gesture-unlocked device,
// limiter and mute controls with the score. No extra AudioContext on mobile.
let channel=null, bedMix=1
export function musicBus() {
  return playing() && ready() && music ? {ctx,out} : null
}
export function musicStatus() {
  return enabled && music
}
export function foreground(source, mix=1) {
  if(channel!==source) channel?.stop()
  channel=source
  if(Math.abs(bedMix-mix)<.008&&mix!==0&&mix!==1||bedMix===mix)return
  bedMix=mix
  if(track&&ready())balance()
}
function balance(){
  const level = scene === 'roam' ? 0.19 : clock() >= 44.8 ? 0.23 : 0.47
  track.gain.gain.setTargetAtTime(level*bedMix, ctx.currentTime, 0.09)
}
const playing = () => enabled && scene && !document.hidden
const ready = () => ctx?.state === 'running'

function report() {
  notify({
    enabled,
    music: enabled && music && !decodeFailed,
    blocked: !!playing() && !ready(),
    unavailable: !!playing() && ready() && decodeFailed && music,
  })
}

// On supported mobile browsers, use the media session only while playing.
// Restore the page's previous category when leaving the game or muting.
function mediaSession(active) {
  try {
    const session = navigator.audioSession
    if (!session) return
    if (active && sessionType === undefined) {
      sessionType = session.type
      session.type = 'playback'
    } else if (!active && sessionType !== undefined) {
      session.type = sessionType
      sessionType = undefined
    }
  } catch {
    // Some embedded browsers expose a read-only audio session.
  }
}

function createEngine() {
  const Context = window.AudioContext || window.webkitAudioContext
  const audio = new Context()
  const master = audio.createGain()
  master.gain.value = volume
  const limiter = audio.createDynamicsCompressor()
  limiter.threshold.value = -8
  limiter.knee.value = 4
  limiter.ratio.value = 7
  limiter.attack.value = 0.004
  limiter.release.value = 0.15
  master.connect(limiter)
  limiter.connect(audio.destination)

  // One shared noise buffer for shoe impacts, water, cloth and wind.
  noise = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate)
  const ch = noise.getChannelData(0)
  for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1
  const wind = audio.createBufferSource()
  const low = audio.createBiquadFilter()
  bed = audio.createGain()
  bed.gain.value = 0
  low.type = 'lowpass'
  low.frequency.value = 610
  wind.buffer = noise
  wind.loop = true
  wind.connect(low)
  low.connect(bed)
  bed.connect(master)
  wind.start()
  out = master
  ctx = audio
  audio.onstatechange = () => {
    if (audio !== ctx) return
    if (ready()) running()
    else {
      stopTrack()
      foreground(null)
      report()
    }
  }
}

function decodeScore() {
  if (musicBuffer || loadingMusic || decodeFailed) return
  // The release build decodes the licensed cue only on demand.
  const raw = atob(cue.audio)
  const bytes = new Uint8Array(raw.length)
  for (let i = 0; i < bytes.length; i++) bytes[i] = raw.charCodeAt(i)
  loadingMusic = ctx
    .decodeAudioData(bytes.buffer)
    .then((buffer) => {
      musicBuffer = buffer
      loadingMusic = null
      startTrack()
    })
    .catch(() => {
      loadingMusic = null
      decodeFailed = true
      report()
    })
}

function stopTrack() {
  if (!track) return
  const { node, gain } = track
  track = null
  // The audio clock freezes during a phone interruption. A scheduled fade
  // would play the old track over the new one when the device comes back.
  if (document.hidden || node.context.state !== 'running') {
    gain.disconnect()
    node.stop()
    return
  }
  const now = node.context.currentTime
  gain.gain.cancelScheduledValues(now)
  // Finish before the 110 ms suspend timer, even if blur preceded hiding.
  gain.gain.setTargetAtTime(0, now, 0.014)
  node.stop(now + 0.075)
}
function startTrack() {
  if (!cue || !playing() || !ready() || !music || track || decodeFailed) return
  if (!musicBuffer) return decodeScore()
  const roam = scene === 'roam'
  const length = Math.min(musicBuffer.duration, ((roam ? cue.roamBars : cue.bars) * 240) / cue.bpm)
  const offset = roam ? clock() % length : clock()
  if (offset >= length) return
  const node = ctx.createBufferSource()
  const gain = ctx.createGain()
  node.buffer = musicBuffer
  node.loop = roam
  if (roam) {
    node.loopEnd = length
    const soft = ctx.createBiquadFilter()
    soft.frequency.value = 2700
    node.connect(soft)
    soft.connect(gain)
  } else {
    node.connect(gain)
  }
  gain.gain.value = 0
  gain.connect(out)
  track = { node, gain }
  node.onended = () => {
    node.disconnect()
    gain.disconnect()
    if (track?.node === node) track = null
  }
  node.start(0, offset)
  ambient()
}

export function ambient(busy = 0) {
  if (!ready()) return
  const now = ctx.currentTime
  bed.gain.setTargetAtTime(playing() ? 0.082 + 0.06 * busy : 0, now, 0.12)
  if (track) {
    // Duck the beat for the closing countdown and keep free roam quiet.
    balance()
  }
}

function running() {
  if (!ready()) return
  clearTimeout(retryTimer)
  report()
  if (!playing()) return
  ambient()
  if (startBell) {
    if (clock() < 1.5) fx('start')
    startBell = false
  }
  startTrack()
}

// Call resume directly inside a gesture. Never wait on it to start a game:
// a mobile browser may leave that promise pending until the next interaction.
function wake() {
  if (!enabled || document.hidden) return
  clearTimeout(idleTimer)
  try {
    mediaSession(!!scene)
    if (!ctx || ctx.state === 'closed') createEngine()
    out.gain.setTargetAtTime(volume, ctx.currentTime, 0.012)
    if (ready()) return running()
    clearTimeout(retryTimer)
    retryTimer = setTimeout(report, 550)
    ctx.resume().then(running, report)
  } catch {
    report()
  }
}
function quiet() {
  if (voice) {
    voice.stop()
    voice = null
  }
  clearTimeout(retryTimer)
  stopTrack()
  foreground(null)
  if (document.hidden) mediaSession(false)
  if (ctx && ctx.state !== 'closed') {
    bed.gain.setTargetAtTime(0, ctx.currentTime, 0.04)
  }
  // Let a finish bell ring out, then release the audio device.
  clearTimeout(idleTimer)
  idleTimer = setTimeout(
    () => {
      if (playing()) return
      if (ready()) ctx.suspend().catch(() => {})
      mediaSession(false)
    },
    enabled && !document.hidden ? 1450 : 110,
  )
  report()
}

export function bindSound(render) {
  notify = render
  report()
  const retry = (event) => {
    // The audio controls perform their own gesture handling. Let them decide
    // whether to resume or stay muted before touching the audio device.
    if (event.repeat || event.target.closest?.('#sound, #music, #audioRetry')) return
    if (playing() && !ready()) wake()
  }
  // A non-primary finger may not fire click. Retry on trusted gestures too.
  for (const name of ['touchend', 'keydown', 'click'])
    document.addEventListener(name, retry, { capture: true, passive: true })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) quiet()
    else if (playing()) wake()
  })
  window.addEventListener('pageshow', retry)
}
export function beginAudio(mode, seconds, continuing, waitForGesture = false) {
  scene = mode
  clock = seconds
  startBell = mode === 'run' && !continuing
  stopTrack()
  foreground(null)
  if (!waitForGesture) wake()
}
export function endAudio() {
  scene = null
  startBell = false
  quiet()
}
export function retryAudio() {
  decodeFailed = false
  if (scene) wake()
}
export function mute() {
  enabled = !enabled
  store('sound', enabled ? 'on' : 'off')
  if (enabled) {
    wake()
    fx('call')
    if (!scene) quiet()
  } else {
    if (out) out.gain.setTargetAtTime(0, ctx.currentTime, 0.012)
    quiet()
  }
  report()
}
export function toggleMusic() {
  if (!enabled) {
    enabled = music = true
    store('sound', 'on')
  } else {
    music = !music || decodeFailed
  }
  store('music', music ? 'on' : 'off')
  if (music) retryAudio()
  else {
    stopTrack()
    foreground(null)
  }
  report()
}
let voice
const voices = new Map()
export function playVoice(key, sampleRate, synthesize) {
  if (!enabled || !ready() || document.hidden) return
  if (!voices.has(key)) {
    const data = synthesize()
    const buffer = ctx.createBuffer(1, data.length, sampleRate)
    buffer.copyToChannel(data, 0)
    voices.set(key, buffer)
  }
  voice?.stop()
  const source = ctx.createBufferSource()
  source.buffer = voices.get(key)
  source.connect(out)
  source.onended = () => {
    source.disconnect()
    if (voice === source) voice = null
  }
  voice = source
  source.start()
}

export function play(freq, dur, gain, delay = 0, bend = freq, kind = 'sine') {
  if (!enabled || !ready() || document.hidden) return
  let t = ctx.currentTime + delay,
    src,
    g = ctx.createGain()
  if (kind === 'noise') {
    src = ctx.createBufferSource()
    src.buffer = noise
    let b = ctx.createBiquadFilter()
    b.type = 'bandpass'
    b.frequency.setValueAtTime(freq, t)
    b.frequency.exponentialRampToValueAtTime(bend, t + dur)
    src.connect(b)
    b.connect(g)
  } else {
    src = ctx.createOscillator()
    src.type = kind
    src.frequency.setValueAtTime(freq, t)
    src.frequency.exponentialRampToValueAtTime(bend, t + dur)
    src.connect(g)
  }
  g.gain.setValueAtTime(0.0001, t)
  g.gain.linearRampToValueAtTime(gain, t + 0.014)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  g.connect(out)
  src.start(t)
  src.stop(t + dur + 0.025)
}
export function fx(key) {
  const pitch = 0.94 + Math.random() * 0.12
  switch (key) {
    case 'step':
      play(171 * pitch, 0.15, 0.26, 0, 72)
      play(564 * pitch, 0.074, 0.114, 0, 178, 'triangle')
      play(1700 * pitch, 0.134, 0.22, 0.014, 480, 'noise')
      break
    case 'grass':
      play(148 * pitch, 0.17, 0.21, 0, 59)
      play(3080 * pitch, 0.24, 0.24, 0.012, 740, 'noise')
      play(1250 * pitch, 0.12, 0.17, 0.034, 1480, 'noise')
      break
    case 'splash':
      play(218, 0.11, 0.18, 0, 90)
      play(1040 * pitch, 0.28, 0.32, 0.01, 4600, 'noise')
      break
    case 'jump':
      play(688, 0.34, 0.23, 0, 2160, 'noise')
      break
    case 'water':
      play(800, 0.56, 0.44, 0, 4320, 'noise')
      play(176, 0.23, 0.27, 0, 65)
      for (let i = 0; i < 8; i++) play(443 + i * 47, 0.1, 0.041, i * 0.036, 850 + i * 80)
      break
    case 'call':
      play(522, 0.24, 0.124, 0, 587, 'triangle')
      play(784, 0.33, 0.15, 0.104, 784, 'triangle')
      break
    case 'clear':
      play(880, 0.23, 0.11)
      play(1319, 0.33, 0.11, 0.075)
      break
    case 'tick':
      play(932, 0.15, 0.16)
      break
    case 'start':
    case 'win':
    case 'late':
      ;(key === 'late' ? [393, 329, 247] : key === 'start' ? [659, 988] : [493, 622, 740, 988, 1244]).forEach(
        (f, i) => {
          play(f, 0.97, 0.162, i * 0.106)
          play(f * 2.001, 0.45, 0.032, i * 0.106)
        },
      )
      break
  }
}
