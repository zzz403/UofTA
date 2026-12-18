// Replay-only steering for existing tabs that omit the controls field.
// Fixed against the previously published input tapes. Both generations
// still use the server's measured roads, traffic, collisions and clock.
const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
const approach = (a, b, s) => a + clamp(b - a, -s, s)

export function steeringV1(d, next, turnIn, r, f, reversing, dt) {
  const inBend = turnIn <= 20
  const choose = inBend && Math.abs(r) > 0.12
  if (choose && r * next.sign > 0.12 && f >= -0.09) d.committed = true
  d.waiting = turnIn <= 1.05 && !d.committed
  if (!d.committed && turnIn <= 11) d.v = Math.min(d.v, Math.sqrt(Math.max(0, 34 * (turnIn - 0.83))))
  if (d.waiting) d.v = Math.min(0, d.v)
  if (turnIn < 0.33 && d.committed && d.skid <= 0 && d.v > 12.5) {
    // Rushing a corner costs the exit speed and briefly pushes out.
    d.skid = 1.46
    d.spoiled = true
    d.v = 5.06
    d.drift = -next.sign * 1.24
  }
  if (turnIn < 0) d.v = Math.min(11.75, d.v)
  const input = clamp(r * 1.27, -1, 1)
  // Once a turn is chosen, a held direction steers through the bend.
  // Ease into the exit lane with speed, including a stop mid-corner.
  const aligning = inBend && d.committed && !reversing
  const steer = aligning ? clamp((0.94 - d.side) * 0.85 - d.slide * 0.1, -0.64, 0.64) : input
  const steeringSpeed = 4.08 + Math.min(1, d.v / 15) * 1.32
  const sideRate = steer * (aligning ? Math.min(steeringSpeed, 0.86 * Math.max(0, d.v)) : steeringSpeed)
  const sway = d.skid > 0.66 ? d.drift : 0
  d.slide = approach(d.slide, sideRate + sway, dt * 18.924)
  d.steer = approach(d.steer, (inBend && d.committed ? next.sign * 0.89 : input) * 0.461, dt * 1.37)
  d.lean = approach(d.lean, d.steer * d.v * 0.007, dt * 0.37)
}
