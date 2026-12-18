import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { createRace, advanceRace, JUMP, record, bytesPerFrame, maxTicks } from '../src/race.js'
import { createTrial, advanceTrial } from '../src/trials.js'
import { trackById } from '../src/tracks.js'
import { footView, jumpClock, runnerLegs, stepPose, Travel } from '../src/footwork.js'
import { trainerGeometry, ankleHeight } from '../src/trainers.js'

const close = (a, b, tol = 1e-7) => assert.ok(Math.abs(a - b) < tol, `${a} vs ${b}`)

test('the same leap matches classic, St. George and roam heights, including a rejected second press', () => {
  for (const classic of [true, false]) {
    const race = classic ? createRace() : createTrial(trackById('george'))
    const cycle = jumpClock()
    const tape = new Uint8Array(maxTicks * bytesPerFrame)
    const rate = classic ? 60 : race.track.rate
    let lead = 0,
      changes = 0,
      peak = 0
    for (let i = 0; i <= rate; i++) {
      record(tape, race.tick, race.yaw || 0, 0, 0, i === 0 || i === rate * 0.3 ? JUMP : 0)
      if (classic) advanceRace(race, tape)
      else advanceTrial(race, tape)
      const events = classic ? race.events : race.feedback
      if (events & JUMP) {
        changes++
        cycle.launch(race.elapsed - 1 / rate, race.phase, race.speed)
        lead = cycle.pose(race.elapsed).lead
      }
      const p = cycle.pose(race.elapsed)
      if (race.air > 0) {
        assert.equal(p.lead, lead)
        assert(!cycle.available(race.elapsed))
        peak = Math.max(peak, race.air)
      }
      close(cycle.height(race.elapsed), race.air, 1e-5)
    }
    assert.equal(changes, 1)
    assert.ok(peak > 0.75)
    assert(cycle.available(1))
    assert.equal(cycle.pose(1), null)
    cycle.launch(1, 0, 0)
    assert.equal(cycle.pose(1.13).lead, -lead)
    cycle.reset()
    assert.equal(cycle.pose(1.12), null)
    assert.equal(cycle.height(1.12), 0)
    assert(cycle.available(0))
  }
})

test('idle, forward, lateral and backward steps keep two fixed bone lengths without crossing', () => {
  const travel = new Travel()
  for (const [dx, dz] of [
    [0, -1],
    [0, 1],
    [1, 0],
    [-1, 0],
    [1, -1],
    [-1, 1],
  ]) {
    travel.track(dx, dz, 0, 2)
    const clock = jumpClock()
    for (const speed of [0, 1.85, 3.49, 5.98, 8.4, 10.57]) {
      clock.launch(0.61, speed, speed)
      for (let i = 0; i < 216; i++) {
        const t = i / 120,
          phase = speed * t * 2.24,
          j = clock.pose(t)
        const bob = j?.rise > 0 ? 0 : 0.032 * Math.min(speed / 4, 1) * Math.cos(2 * phase)
        for (const side of [-1, 1]) {
          const p = stepPose(side, phase, speed, bob, j, travel)
          close(p.root.distanceTo(p.knee), 0.443)
          close(p.knee.distanceTo(p.ankle), 0.436)
          assert(p.ankle.x >= 0.08 && p.knee.x > 0.065)
          assert(p.ankle.y >= -1.65 - bob + ankleHeight - 1e-6)
          assert(Number.isFinite(p.roll + p.toe + p.bank))
          if (speed === 0 && !j) close(p.ankle.y - ankleHeight, -1.65)
        }
      }
    }
  }
  travel.track(0, 1, 0, 2)
  assert(stepPose(-1, 0, 5, 0, null, travel).ankle.z > 0)
  travel.track(1, 0, Math.PI / 2, 2)
  assert(stepPose(-1, 0, 5, 0, null, travel).ankle.z < 0)
  travel.reset()
  close(travel.forward, 1)
  close(travel.right, 0)
})

// Use the same 40-degree lens as avatar() and a point on the front cap.
// Values here are normalised screen coordinates with the origin at top left.
function toeOnScreen(side, leg, frame, aspect) {
  const p = new T.Vector3(-0.01, -0.054, -0.209)
  p.applyEuler(new T.Euler(leg.roll, -leg.toe, leg.bank, 'YXZ')).add(leg.ankle)
  p.applyAxisAngle(new T.Vector3(1, 0, 0), frame.angle)
  const height = 2 * (frame.depth - p.z) * Math.tan(Math.PI / 9)
  return [0.5 + (p.x * side + frame.offset) / (height * aspect), 0.5 - p.y / height]
}
test('a level gaze catches the toe during the jump and leaves the centre and thumb controls clear', () => {
  const jump = jumpClock()
  for (const aspect of [0.39, 0.46, 0.75, 1, 1.65, 2.16]) {
    for (const speed of [0, 3.49, 5.98]) {
      for (const launch of [0, Math.PI]) {
        jump.launch(0, launch, speed)
        for (const pitch of [0, -0.097, -0.081]) {
          assert(!footView(pitch, null, aspect).visible)
          let frames = 0
          for (let i = 0; i < 48; i++) {
            const pose = jump.pose(i / 60),
              frame = footView(pitch, pose, aspect)
            const leg = stepPose(pose.lead, launch + i * 0.22, speed, 0, pose)
            const [x, y] = toeOnScreen(pose.lead, leg, frame, aspect)
            if (!frame.visible || y >= 1) continue
            assert(y > 0.62)
            assert(x > 0.26 && x < 0.74)
            if (aspect < 0.5 && y < 0.83) assert(x > 0.42 && x < 0.58)
            frames++
          }
          assert(frames >= 19 && frames < 36, `frames ${frames} at ${aspect} ${speed} ${pitch}`)
        }
      }
    }
  }
  assert(!footView(0.8, jump.pose(0.38), 1.6).visible)
  assert(footView(-1.47, null, 1.6).visible)
})

test('a shared, indexed trainer fits an adult foot, and both skinned legs resolve at their ankles', () => {
  const shoe = trainerGeometry()
  shoe.computeBoundingBox()
  const span = shoe.boundingBox.getSize(new T.Vector3())
  assert(span.x > 0.11 && span.x < 0.15 && span.z > 0.28 && span.z < 0.33)
  close(shoe.boundingBox.min.y, -ankleHeight)
  assert(shoe.index.count / 3 < 7500)
  for (const attribute of Object.values(shoe.attributes)) assert(attribute.array.every(Number.isFinite))
  const scene = new T.Scene(),
    draw = runnerLegs(scene),
    jump = jumpClock()
  jump.launch(0, 2.31, 5.6)
  draw(true, -0.09, 1.78, 0, 0, 0, null, 0)
  const rig = scene.children[0]
  assert(!rig.visible)
  const groups = rig.children.filter((g) => g.isGroup)
  assert.equal(groups.length, 2)
  const [[left, leftShoe], [right, rightShoe]] = groups.map((g) => g.children)
  assert(left.isSkinnedMesh && right.isSkinnedMesh)
  assert.equal(left.geometry, right.geometry)
  assert.equal(leftShoe.geometry, rightShoe.geometry)
  assert.equal(leftShoe.material, rightShoe.material)
  assert.notEqual(left.skeleton, right.skeleton)
  assert.equal(groups[0].scale.x, -groups[1].scale.x)
  const positions = new T.Vector3()
  for (const t of [0.13, 0.27, 0.396, 0.65, 0.8, 1.1]) {
    draw(true, -1.3, 0.46, t * 11, 5.6, 0, jump.pose(t), 0)
    assert(rig.visible)
    scene.updateMatrixWorld()
    for (const {
      children: [leg, shoe],
    } of groups) {
      leg.skeleton.update()
      const shin = leg.skeleton.bones[1]
      positions.set(0, -0.436, 0).applyMatrix4(shin.matrixWorld)
      close(positions.distanceTo(shoe.getWorldPosition(new T.Vector3())), 0)
    }
  }
  draw(false, -1.3, 1.78, 0, 0, 0, jump.pose(0.35), 0)
  assert(!rig.visible)
})
