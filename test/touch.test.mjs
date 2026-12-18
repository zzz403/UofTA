import { test } from 'node:test'
import assert from 'node:assert/strict'
import { bindMovement, bindTap, bindAction, guardPlaySurface, gasAxis } from '../src/touch.js'
import { advanceRace, bytesPerFrame, createRace, DASH, rate, record } from '../src/race.js'

function pad(enabled = () => true) {
  const element = () => ({
    firstElementChild: { style: {} },
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 106, height: 106 }),
    setPointerCapture(id) {
      this.captured = id
    },
    setAttribute(key, value) {
      this[key] = value
    },
  })
  const joy = element()
  const sprint = element()
  return { joy, sprint, state: bindMovement(joy, sprint, enabled) }
}
function touch(pointerId, timeStamp = 0, clientX = 53, clientY = 10) {
  return {
    pointerId,
    timeStamp,
    clientX,
    clientY,
    button: 0,
    isPrimary: pointerId === 1,
    pointerType: 'touch',
    preventDefault() {},
  }
}
function oneSecond({ x, z, sprint }) {
  const s = createRace()
  const tape = new Uint8Array(rate * bytesPerFrame)
  for (let i = 0; i < rate; i++) {
    record(tape, i, -1.697, x, -z, sprint ? DASH : 0)
    advanceRace(s, tape)
  }
  return s
}

test('Gas tolerates shallow steering arcs but never overrides a deliberate pull back', () => {
  for(const side of [-1,1]){
    assert.equal(gasAxis(-.24,side*.86),1)
    assert.equal(gasAxis(-.46,side*.82),-.46)
    assert.equal(gasAxis(-.18,side*.07),-.18)
  }
  assert.equal(gasAxis(-1,0),-1)
  assert.equal(gasAxis(0,0),1)
})

test('a second finger sprints immediately while steering, even without a click', () => {
  const { joy, sprint, state } = pad()
  joy.onpointerdown(touch(1))
  const walking = oneSecond(state)
  sprint.onpointerdown(touch(2))
  assert.equal(joy.captured, 1)
  assert.equal(sprint.captured, 2)
  assert.equal(sprint['aria-pressed'], 'true')
  const running = oneSecond(state)
  assert.ok(running.distance > walking.distance && running.stamina < walking.stamina)
  joy.onpointermove(touch(1, 310, 88))
  assert.ok(state.x > 0 && state.z < 0)
  sprint.onpointerup(touch(2, 470, 220, 300))
  assert.ok(!state.sprint && state.z < 0)
  joy.onpointerup(touch(1))
  assert.deepEqual([state.x, state.z, joy.firstElementChild.style.transform], [0, 0, ''])
})

test('sprint can be held first, and other fingers cannot steal or release the controls', () => {
  const { joy, sprint, state } = pad()
  sprint.onpointerdown(touch(1))
  joy.onpointerdown(touch(2))
  joy.onpointerdown(touch(3, 60, 100, 53))
  sprint.onpointerdown(touch(3))
  joy.onpointercancel(touch(3))
  sprint.onpointerup(touch(3, 500))
  assert.deepEqual([state.x, state.z, state.sprint], [0, -1, true])
  joy.onlostpointercapture(touch(2))
  assert.equal(state.z, 0)
  assert.ok(state.sprint)
  sprint.onpointercancel(touch(1))
  assert.equal(state.sprint, false)
})

test('a tap latches once, a drag does not latch, and keyboard activation is preserved', () => {
  const { sprint, state } = pad()
  for (const on of [true, false]) {
    sprint.onpointerdown(touch(1))
    sprint.onpointerup(touch(1, 120))
    sprint.onlostpointercapture(touch(1))
    sprint.onclick({ detail: 1, pointerType: 'touch' })
    assert.equal(state.sprint, on)
  }
  sprint.onpointerdown(touch(1))
  sprint.onpointerup(touch(1, 90, 110))
  assert.equal(state.sprint, false)
  sprint.onclick({ detail: 0 })
  assert.equal(state.sprint, true)
})

test('pausing cancels both touches and ignores pending releases', () => {
  let playing = true
  const { joy, sprint, state } = pad(() => playing)
  joy.onpointerdown(touch(1))
  sprint.onpointerdown(touch(2))
  playing = false
  state.reset()
  joy.onpointermove(touch(1))
  sprint.onpointerup(touch(2, 70))
  sprint.onpointerdown(touch(3))
  assert.deepEqual([state.x, state.z, state.sprint], [0, 0, false])
  assert.equal(sprint['aria-pressed'], 'false')
})

test('secondary taps activate HUD buttons on release inside, primary taps use only native clicks', () => {
  let count = 0
  const icon = {}
  const button = {
    ownerDocument: { elementFromPoint: (x) => (x < 100 ? icon : null) },
    contains: (node) => node === icon,
  }
  bindTap(button, () => count++)
  button.onpointerup(touch(1))
  assert.equal(count, 0)
  button.onclick()
  button.onpointerup(touch(2, 25, 110))
  assert.equal(count, 1)
  button.onpointerup(touch(2))
  assert.equal(count, 2)
})

test('rapid jump taps cancel native gestures and leave steering and sprint held', () => {
  const { joy, sprint, state } = pad()
  const jump = new EventTarget()
  jump.setPointerCapture = (id) => (jump.captured = id)
  let fired = 0,
    playing = true
  guardPlaySurface(jump, () => playing)
  bindAction(jump, () => fired++)
  joy.onpointerdown(touch(1))
  sprint.onpointerdown(touch(2))
  const native = (name) => jump.dispatchEvent(new Event(name, { cancelable: true }))
  for (let id of [3, 4]) {
    const e = touch(id)
    e.preventDefault = () => (e.consumed = true)
    jump.onpointerdown(e)
    assert.equal(e.consumed, true)
    assert.equal(jump.captured, id)
    for (const type of ['touchstart', 'touchmove', 'touchend']) assert.equal(native(type), false)
    jump.onclick({ detail: id - 2, pointerType: 'touch' })
  }
  for (const type of ['gesturestart', 'gesturechange', 'gestureend', 'dblclick'])
    assert.equal(native(type), false)
  assert.equal(fired, 2)
  assert.equal(state.sprint, true)
  assert.equal(state.z, -1)
  jump.onclick({ detail: 0 })
  assert.equal(fired, 3)
  playing = false
  assert.equal(native('touchstart'), true)
  assert.equal(native('dblclick'), true)
})
