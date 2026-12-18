import { play } from '../../sound.js'

// All one-shots go through the existing gesture-unlocked effects bus.
export function ding() {
  for (const t of [0, 0.117]) {
    play(1482, 0.92, 0.072, t, 1480)
    play(2237, 0.69, 0.04, t, 2228)
    play(3685, 0.41, 0.026, t, 3674)
    play(4115, 0.11, 0.036, t, 3900, 'noise')
  }
}
export function honk(pitch = 1) {
  for (const h of [1, 2, 3]) {
    play(346 * pitch * h, 0.167, 0.085 / h, 0, 604 * pitch * h, 'triangle')
    play(588 * pitch * h, 0.337, 0.086 / h, 0.127, 349 * pitch * h, 'triangle')
  }
  play(1150 * pitch, 0.282, 0.108, 0, 693 * pitch, 'noise')
}
export function soundscape() {
  let clock = 0,
    rolling = 0
  return (dt, x, z, cars, bike) => {
    rolling -= dt
    clock -= dt
    if (bike.motor && rolling < 0) {
      const v = Math.abs(bike.v)
      const rpm = 51 + v * 4.12 - (v > 9 ? 17 : 0) - (v > 17 ? 13 : 0)
      rolling = 0.115
      play(rpm, 0.29, 0.071, 0, rpm * 1.016, 'triangle')
      play(rpm * 2.02, 0.31, 0.033, 0, rpm * 1.97, 'sine')
      if (v > 1.6) play(160 + v * 32, 0.31, 0.025 + 0.0026 * v, 0, 154 + v * 18, 'noise')
      if (bike.braking && v > 7.6) play(1139, 0.23, 0.031, 0, 451, 'noise')
    } else if (bike.on && Math.abs(bike.v) > 1.65 && rolling < 0) {
      const s = Math.abs(bike.v)
      rolling = 0.125 + 0.13 / (s + 0.3)
      play(185 + s * 34, 0.41, 0.032 + 0.004 * s, 0, 174 + s * 18, 'noise')
      if (bike.braking) play(1369, 0.23, 0.043, 0, 451, 'noise')
      else play(826, 0.068, 0.021, 0, 1288, 'noise')
    }
    if (clock > 0 || (!bike.exam && (x < -206 || x > -112))) return
    clock = 0.15
    let v = 0
    for (const c of cars) {
      if (c.occupied || c.parked) continue
      const d = (x - c.x) ** 2 + (z - c.z) ** 2
      if (d < 480) v = Math.max(v, (1 - Math.sqrt(d / 480)) * c.speed)
    }
    if (v < 0.47) return
    play(270 + v * 51, 0.62, 0.038 * v, 0, 229 + v * 19, 'noise')
    play(105 + v * 12, 0.5, 0.014 * v, 0, 75 + v * 7, 'noise')
  }
}
