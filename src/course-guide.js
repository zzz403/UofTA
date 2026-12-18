import { directions, entrance, parkDistance, examPoint } from './city/life/exam-road.js'
import { roadX } from './city/life/traffic.js'
// Both trials use three beats before the scoring clock starts. Count simulation
// ticks, so rounding cannot add a frame to a beat or postpone GO.
const beatSeconds = 0.8
export const countInTicks = (track) => 3 * Math.round(track.rate * beatSeconds)
export function startCue(track, seconds, elapsed) {
  const count = seconds > 0 ? Math.ceil(seconds / beatSeconds) : elapsed < 0.54 ? 'GO' : ''
  // DOMTokenList.toggle treats undefined as an instruction to invert the
  // class on each frame. Only the Jackman opening can use this layout.
  return { count, departing: track.exam === true && seconds > 0.74 }
}

// Aim at the road after the bend. St. George already curves east before
// College, and the bearing crosses ±π on the approach to McCaul.
export function turnBearing(turn, yaw) {
  const delta = examPoint(turn.end).yaw - yaw
  const angle = Math.atan2(Math.sin(delta), Math.cos(delta))
  return turn.sign * Math.max(0, Math.min(Math.PI / 2, turn.sign * angle))
}

export function guide(run, x = run.x, z = run.z) {
  const t = run.track
  if (t.open) {
    const [dx, dz] = t.path.at(-1)
    const distance = Math.ceil(Math.max(0, z - dz))
    return { dx, dz, edge: t.width - Math.abs(roadX(z) - x), remaining: distance, gateDistance: distance }
  }
  if (!run.vehicle) {
    const [dx, dz] = entrance
    const distance = Math.ceil(Math.hypot(dx - x, dz - z))
    return { dx, dz, edge: 6, remaining: distance, gateDistance: distance }
  }
  const driver = run.driver
  const turn = directions[driver.turn]
  const target = examPoint(Math.min(parkDistance, driver.at + 21))
  return {
    dx: target.x,
    dz: target.z,
    turn,
    edge: 6,
    gateDistance: Math.max(0, Math.ceil((turn?.start ?? parkDistance) - driver.at)),
    remaining: Math.round(Math.max(0, parkDistance - driver.at) + 9),
  }
}
