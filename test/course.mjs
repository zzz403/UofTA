// A test driver follows the very same centre lines as the in-game phone.
// It only supplies legal player actions. It cannot move or teleport the avatar.
import {
  createRace,
  record,
  advanceRace,
  flooded,
  traction,
  maxTicks,
  bytesPerFrame,
  DASH,
  JUMP,
  CALL,
} from '../src/race.js'
export function follow(route, { hop = true, excuse = true } = {}) {
  const tape = new Uint8Array(maxTicks * bytesPerFrame)
  const s = createRace()
  let next = 1
  while (s.state === 'run') {
    const [a, b] = route[next]
    const yaw = Math.atan2(a - s.x, s.z - b)
    const vx = Math.sin(yaw),
      vz = -Math.cos(yaw)
    const jump = hop && flooded(s.x + vx * 0.63, s.z + vz * 0.63) && !s.wasWet && !s.air
    const call = excuse && traction(s, vx, vz) < 0.64 && s.cool <= 0
    record(tape, s.tick, yaw, 0, 1, DASH | (jump ? JUMP : 0) | (call ? CALL : 0))
    if (Math.hypot(s.x - a, s.z - b) < 0.215 && next < route.length - 1) next++
    advanceRace(s, tape)
  }
  const bytes = tape.slice(0, s.tick * bytesPerFrame)
  return { s, bytes, commands: Buffer.from(bytes).toString('base64') }
}
