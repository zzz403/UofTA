// Adjust only pixels and optional effects. Never feed a device's frame
// rate, selection or render scale back into race time or the input tape.
// Idle throttling applies to a quiet camera only. Translation can read zero
// while standing on a landing, pressing against a wall or turning in place.
export function roamActive(keys, movement, speed, now, lastLook) {
  return (
    speed >= 0.001 ||
    now - lastLook < 165 ||
    !!(movement.x || movement.z) ||
    keys.has('KeyW') ||
    keys.has('KeyA') ||
    keys.has('KeyS') ||
    keys.has('KeyD') ||
    keys.has('ArrowLeft') ||
    keys.has('ArrowRight') ||
    keys.has('ArrowUp') ||
    keys.has('ArrowDown')
  )
}

const modes = ['auto', 'smooth', 'high']
export function quality(initial = 'auto') {
  let mode = modes.includes(initial) ? initial : 'auto'
  // Observe the browser before interactive play. Some displays
  // deliver a steady 30 Hz even on an empty page. A busy game frame is
  // never allowed to lower the estimated refresh rate.
  let fastest = Infinity, observations = 0, cadence = 1
  function observe(dt) {
    if (!(dt > 0)) return
    fastest = Math.min(fastest, Math.max(1, dt * 60))
    if (++observations >= 8 && fastest < 2.1) cadence = Math.min(fastest, 2)
  }
  let step = 0,
    spent = 0,
    frames = 0,
    slow = 0,
    stable = 0,
    cooldown = 0.68
  function reset() {
    spent = frames = slow = 0
  }
  function select(value) {
    mode = modes.includes(value) ? value : 'auto'
    step = stable = 0
    reset()
    cooldown = 0.68
  }
  function sample(dt, playing) {
    if (mode !== 'auto') return false
    if (!playing || !(dt > 0)) {
      reset()
      return false
    }
    // A long frame is still load. Clamp its influence so one shader
    // compile cannot lower quality while sustained stalls get a response.
    // A faster screen (or leaving battery saver) can shorten the budget.
    if (dt < 0.014 * cadence) cadence = Math.max(1, dt * 60)
    dt = Math.min(0.09 * cadence, dt)
    if (cooldown > 0) {
      cooldown -= dt
      return false
    }
    spent += dt
    frames++
    if (dt > 0.026 * cadence) slow++
    const pressed = frames >= 9 && spent >= 0.405 && slow >= frames * 0.69
    if (spent < 1.48 && !pressed) return false
    const mean = spent / frames
    const underLoad = mean > 0.0208 * cadence || slow / frames > 0.18
    const steady = mean < 0.0179 * cadence && slow / frames < 0.018
    const previous = step
    stable = steady ? stable + spent : 0
    if (underLoad) step = Math.min(3, step + (mean > 0.043 * cadence ? 2 : 1))
    else if (stable > 23 && step > 0) step--
    reset()
    if (previous === step) return false
    stable = 0
    cooldown = step > previous ? 0.78 : 3.5
    return true
  }
  function scale(w, h, ratio, mobile, roaming = false) {
    const area = Math.max(1, w * h)
    if (mode === 'smooth')
      return Math.min(ratio, mobile ? 1.09 : 1.16, Math.sqrt((mobile ? 680000 : 1450000) / area))
    // Leave headroom for a reflected frame at Retina resolutions. High
    // retains the original pixel budget for a manually selected close-up.
    const pixels=roaming&&mode==='auto'?(mobile?1536000:2350000):(mobile?1800000:3200000)
    const full = Math.min(ratio, mobile ? 1.45 : 2, Math.sqrt(pixels / area))
    return Math.min(full, Math.max(Math.min(0.81, 760 / Math.max(w, h)), full * [1, 0.863, 0.742, 0.624][step]))
  }
  return {
    observe,
    sample,
    select,
    scale,
    get mode() {
      return mode
    },
    get economy() {
      return mode === 'smooth' || step >= 2
    },
    get reduced() {
      return mode === 'smooth' || step >= 3
    },
  }
}
