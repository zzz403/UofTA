import { createTrial, advanceTrial, USE } from '../src/trials.js'
import { record, JUMP, CALL, DASH, bytesPerFrame } from '../src/race.js'
import { directions, parkDistance, entrance } from '../src/city/life/exam-road.js'
import { roadX } from '../src/city/life/traffic.js'

// Reference runs operate the same input axes as the UI. No setting position,
// disabling collisions, skipping the approach or changing the course clock.
const clamp = (n, limit) => Math.max(-limit, Math.min(limit, n))
export function drive(track, observe = () => {}, strategy = 'foot', oldSteering = null) {
  const s = createTrial(track, oldSteering),
    tape = new Uint8Array(track.seconds * track.rate * bytesPerFrame)
  while (s.state === 'run') {
    let yaw = s.yaw,
      r = 0,
      f = 1,
      flags = DASH
    const d = s.driver
    if (d && s.vehicle) {
      const turn = directions[d.turn],
        distance = turn ? turn.start - d.at : Infinity
      const leader = s.road.cars.find((c) => c.dir === 1 && c.at - d.at > -5.6 && c.at - d.at < 22)
      const target = leader ? -1.03 : 0.7
      if ((distance < 21 && d.v > 11.7) || d.at > parkDistance - 17) flags |= JUMP
      if (distance < 13.27) r = turn.sign
      else r = clamp((target - d.side) * 0.88 - d.slide * 0.145, 0.8)
    } else if (d) {
      yaw = Math.atan2(entrance[0] - s.x, s.z - entrance[1])
      if (s.cool <= 0) flags |= CALL
    } else {
      const offset = s.x - roadX(s.z)
      if (strategy === 'foot') {
        yaw = Math.atan2(roadX(s.z) - 3.1 - s.x, 6)
        if (s.cool <= 0) flags |= CALL
      } else if (!s.vehicle) {
        const target = s.garage.target(s.x, s.z)
        if (strategy === 'bike') {
          if (target === s.garage.bikes[0]) flags |= USE
          yaw = 0
        } else {
          if (target?.dir === -1) flags |= USE
          yaw = Math.atan2(1.68 - offset, s.z - 166)
          f = Math.hypot(1.68 - offset, s.z - 166) > 0.14 ? 1 : 0
        }
      } else if (s.vehicle.motor) {
        const leader = s.road.cars.find(
          (c) => !c.occupied && c.dir === -1 && s.z - c.z > -5.6 && s.z - c.z < 23,
        )
        r = clamp(((leader ? 3.838 : 1.68) - offset) * 0.84 - s.vehicle.slide * 0.115, 0.87)
      } else {
        yaw = Math.atan2(-3.09 - offset, 6)
        if (s.vehicle.v < 1 && s.elapsed > 6) yaw = Math.atan2(-1.12 - offset, 1.64)
        if (s.tick % 24 === 0) flags |= CALL
      }
    }
    record(tape, s.tick, yaw, r, f, flags)
    advanceTrial(s, tape)
    observe(s, { yaw, r, f, flags })
  }
  return { s, tape: tape.slice(0, s.tick * bytesPerFrame) }
}
