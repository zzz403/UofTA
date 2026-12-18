const clamp = (v, a, b) => Math.min(Math.max(a, v), b)
const approach = (value, goal, rate) => value + clamp(goal - value, -rate, rate)
const TAU = 2 * Math.PI
const diff = (a) => Math.atan2(Math.sin(a), Math.cos(a))

// The rider occupies the wheelbase, not just the point below the camera.
// Re-test at 6 cm intervals to catch railings even on a slow frame.
export function bicycle(nav, free) {
  let lastYaw = 0,
    reverse = 0
  const bike = {
    on: false,
    steer: 0,
    lean: 0,
    v: 0,
    spin: 0,
    crank: 0,
    ring: 0,
    braking: false,
    metres: 0,
    impact: 0,
    step,
    mount(yaw) {
      stop()
      bike.on = true
      lastYaw = yaw
    },
    stop,
    reset,
    ringBell,
  }
  function stop() {
    reverse = bike.v = bike.lean = bike.steer = bike.ring = bike.impact = 0
    bike.braking = false
  }
  function reset() {
    stop()
    bike.on = false
  }
  function ringBell() {
    if (!bike.on || bike.ring > 0.33) return false
    bike.ring = 1
    return true
  }
  function step(dt, x, z, yaw, r, f, sprint, brake, boost = false) {
    const surface = nav.surface(x, z)
    const grass = surface === 0 || surface === 6 || surface === 7
    const asphalt = surface === 1 || surface === 2 || surface === 10
    const speed = Math.abs(bike.v)
    bike.ring = Math.max(0, bike.ring - dt)
    bike.impact = Math.max(0, bike.impact - dt)
    const turn = clamp(r, -1, 1) * (bike.v < -0.28 ? -1 : 1)
    const angle = turn * dt * (1.91 - 0.068 * speed)
    yaw += angle
    const rate = clamp(diff(yaw - lastYaw) / dt, -2.38, 2.38)
    lastYaw = yaw
    bike.steer += (rate * 0.142 - bike.steer) * (1 - Math.exp(-dt * 12))
    bike.lean += (clamp(rate * speed * 0.019, -0.225, 0.225) - bike.lean) * (1 - Math.exp(-dt * 5.8))
    const cruise = grass ? 7.9 : asphalt ? 10.25 : 9.2
    const top = (boost ? 16.5 : sprint ? cruise * 1.305 : cruise) * (1 - Math.abs(bike.lean) * 1.21)
    bike.braking = brake || (f < -0.08 && bike.v > 0)
    if (f < -0.15 && bike.v <= 0.02 && !brake) reverse += dt
    else reverse = 0
    const pedalling = f > 0.06 && !brake
    const target = pedalling ? top * Math.min(f, 1) : reverse > 0.42 ? -0.97 : 0
    const decel = brake ? 11.6 : bike.braking ? 8.75 : pedalling ? 4.35 : grass ? 3.2 : 1.57
    bike.v = approach(
      bike.v,
      target,
      dt * (target > bike.v && bike.v >= 0 ? (boost ? 10.5 : sprint ? 4.83 : 3.58) : decel),
    )
    const travel = bike.v * dt
    let moved = 0
    if (travel) {
      const steps = Math.max(1, Math.ceil(Math.abs(travel) / 0.06))
      const dx = Math.sin(yaw),
        dz = -Math.cos(yaw)
      const nose = bike.v >= 0 ? 0.81 : -0.62
      const test = (a, b) => {
        // The uphill step check prevents a fast bicycle climbing a flight
        // like a ramp. Backing out and dismounting always remain possible.
        if (!free(a, b, x, z)) return false
        if (Math.abs(nav.groundY(a, b) - nav.groundY(x, z)) > 0.123) return false
        for (let i = 1; i <= 3; i++) {
          const shift = (nose * i) / 3,
            fx = dx * shift,
            fz = dz * shift
          if (!free(a + fx, b + fz, x + fx, z + fz)) return false
        }
        return true
      }
      for (let i = 0; i < steps; i++) {
        const a = x + (dx * travel) / steps,
          b = z + (dz * travel) / steps
        if (test(a, b)) {
          x = a
          z = b
          moved += travel / steps
          continue
        }
        // Shed the blocked component on shallow glances. Test both wheels
        // again on the projection, so a narrow post cannot be cut through.
        if (Math.abs(dx) > 0.55 && test(a, z)) {
          x = a
          moved += (Math.abs(dx) * travel) / steps
        } else if (Math.abs(dz) > 0.55 && test(x, b)) {
          z = b
          moved += (Math.abs(dz) * travel) / steps
        } else {
          if (speed > 3.2) bike.impact = 0.3
          bike.v = 0
          break
        }
        bike.v *= 1 - Math.min(0.1, dt * 1.5) / steps
      }
    }
    bike.spin = (bike.spin + moved / 0.344) % TAU
    if (pedalling) bike.crank = (bike.crank + moved / (0.844 + speed * 0.061)) % TAU
    bike.metres += Math.abs(moved)
    return { x, z, yaw, moved: Math.abs(moved) }
  }
  return bike
}
