import { test } from 'node:test'
import assert from 'node:assert/strict'
import { countInTicks, startCue, guide, turnBearing } from '../src/course-guide.js'
import { directions, examPoint } from '../src/city/life/exam-road.js'
import { trackById } from '../src/tracks.js'

const street = trackById('george')
const exam = trackById('exam')

test('the Finals arrow unwinds to straight ahead on each of the four arcs', () => {
  for (const turn of directions) {
    let prior = Math.PI / 2
    for (let k = 0; k <= 80; k++) {
      const yaw = examPoint(turn.start + ((turn.end - turn.start) * k) / 80).yaw
      const angle = turnBearing(turn, yaw) * turn.sign
      assert.ok(angle >= 0 && angle <= prior + 1e-8, turn.name)
      if (k === 0) assert.ok(angle > (turn.name === 'College St' ? 1.21 : 1.54))
      assert.ok(Math.abs(turnBearing(turn, yaw + 2 * Math.PI) * turn.sign - angle) < 1e-8)
      prior = angle
    }
    assert.ok(prior < 0.0001)
  }
})

test('St. George keeps the finish arrow visible from the first frame through the race', () => {
  const run = { track: street, x: street.start[0], z: street.start[1] }
  for (let step = countInTicks(street); step >= -street.seconds * street.rate; step--) {
    const seconds = Math.max(0, step) / street.rate
    const elapsed = Math.max(0, -step) / street.rate
    // toggle(className, undefined) flips the class instead of clearing it.
    // Strict equality matters even on a track that omits the exam flag.
    assert.equal(startCue(street, seconds, elapsed).departing, false)
  }
  const [dx, dz] = street.path.at(-1)
  for (const offset of [-10, 0, 10]) {
    let previous = Infinity
    for (let z = run.z; z >= dz; z -= 0.5) {
      const marker = guide(run, dx + offset, z)
      assert.deepEqual([marker.dx, marker.dz], [dx, dz])
      assert.ok(marker.remaining <= previous)
      previous = marker.remaining
    }
    assert.equal(previous, 0)
  }
})

test('count-in is three equal beats and GO, with exactly one Jackman-to-road transition', () => {
  for (const track of [street, exam]) {
    const ticks = countInTicks(track)
    assert.equal(ticks / track.rate, 2.4)
    let changes = 0
    let prior = track === exam
    for (let i = 0; i <= ticks; i++) {
      const seconds = (ticks - i) / track.rate
      const signal = startCue(track, seconds, 0)
      assert.equal(signal.count, [3, 2, 1, 'GO'][Math.floor(i / 16)])
      assert.equal(signal.departing, track === exam && seconds > 0.74)
      // Redrawing between fixed simulation ticks, including resume, cannot flip the layout.
      assert.deepEqual(startCue(track, seconds, 0), signal)
      if (signal.departing !== prior) changes++
      prior = signal.departing
    }
    assert.equal(changes, track === exam ? 1 : 0)
    assert.equal(startCue(track, 0, 0.5).count, 'GO')
    assert.equal(startCue(track, 0, 0.55).count, '')
  }
})
