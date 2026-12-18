// A second finger can send pointer events without ever producing a click.
// The stick and sprint button each own one pointer until it lifts or is cancelled.
const tapMs = 300
const tapSlop = 16

// Allow a thumb to stray a little below horizontal while steering with
// Gas held. A deliberate pull back still wins, even with Gas latched.
export function gasAxis(forward, right) {
  const margin = .08 + .25 * Math.min(1, Math.abs(right))
  return forward >= -margin ? 1 : forward
}

// Pointer Events drive play. A cancelled pointerdown alone does not consume
// WebKit's independent native tap / two-finger gesture recognition. Listen on
// the play surfaces only, never on the document or the map, menus and forms.
export function guardPlaySurface(surface, enabled) {
  const consume = (event) => {
    if (event.cancelable && enabled()) event.preventDefault()
  }
  for (const name of [
    'touchstart',
    'touchmove',
    'touchend',
    'gesturestart',
    'gesturechange',
    'gestureend',
    'dblclick',
  ])
    surface.addEventListener(name, consume, { passive: false, capture: true })
}

// Fire on the first frame, even for a third finger held alongside the
// stick and sprint. Pointer capture keeps the release on the same control.
export function bindAction(button, action) {
  button.onpointerdown = (event) => {
    if (event.button !== 0) return
    event.preventDefault()
    button.setPointerCapture(event.pointerId)
    action()
  }
  button.onclick = (event) => {
    if (event.detail === 0 && !event.pointerType) action()
  }
}

// Keep the native primary click. Changing the menu on primary pointerup
// can send WebKit's following click to whichever button moved underneath.
export function bindTap(button, action) {
  button.onclick = action
  button.onpointerup = (e) => {
    if (e.pointerType !== 'touch' || e.isPrimary) return
    if (button.contains(button.ownerDocument.elementFromPoint(e.clientX, e.clientY))) action()
  }
}

export function bindMovement(joy, sprint, enabled) {
  let stickId = null
  let press = null
  const movement = { x: 0, z: 0, sprint: false, reset }

  function center() {
    stickId = null
    movement.x = movement.z = 0
    joy.firstElementChild.style.transform = ''
  }
  function setSprint(on) {
    movement.sprint = on
    sprint.setAttribute('aria-pressed', String(on))
  }
  function reset() {
    center()
    press = null
    setSprint(false)
  }

  function steer(e) {
    if (e.pointerId !== stickId) return
    const r = joy.getBoundingClientRect()
    const x = e.clientX - r.left - r.width / 2
    const z = e.clientY - r.top - r.height / 2
    const length = Math.max(36, Math.hypot(x, z))
    movement.x = x / length
    movement.z = z / length
    joy.firstElementChild.style.transform = 'translate(' + movement.x * 34 + 'px,' + movement.z * 34 + 'px)'
  }
  joy.onpointerdown = (e) => {
    if (!enabled() || stickId !== null || e.button !== 0) return
    e.preventDefault()
    joy.setPointerCapture(e.pointerId)
    stickId = e.pointerId
    steer(e)
  }
  joy.onpointermove = steer
  joy.onpointerup =
    joy.onpointercancel =
    joy.onlostpointercapture =
      (e) => {
        if (e.pointerId === stickId) center()
      }

  sprint.onpointerdown = (e) => {
    if (!enabled() || press || e.button !== 0) return
    e.preventDefault()
    sprint.setPointerCapture(e.pointerId)
    press = { id: e.pointerId, time: e.timeStamp, x: e.clientX, y: e.clientY, wasOn: movement.sprint }
    setSprint(true)
  }
  sprint.onpointerup = (e) => {
    if (press?.id !== e.pointerId) return
    // A short tap frees the aiming thumb. A hold runs only until release.
    const tap =
      e.timeStamp - press.time < tapMs && Math.hypot(e.clientX - press.x, e.clientY - press.y) < tapSlop
    setSprint(tap && !press.wasOn)
    press = null
  }
  sprint.onpointercancel = sprint.onlostpointercapture = (e) => {
    if (press?.id !== e.pointerId) return
    press = null
    setSprint(false)
  }
  // Keep keyboard and accessibility activation, ignoring clicks synthesized after a tap.
  sprint.onclick = (e) => {
    if (enabled() && !press && e.detail === 0 && !e.pointerType) setSprint(!movement.sprint)
  }
  return movement
}
