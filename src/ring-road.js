// Classic race only. Both the browser and replay verifier use these positions
// and tick counts. Never take the landing point or coin count from the client.
import { start, finish } from './routes.js'

export const loonies = [[80, 5], [69, 37]]
export const helper = [52, 52.6]
export const pickupRadius = 1.45
export const reach = 4.6
export const COIN = 1024, HUG = 2048, THROW = 4096, LAND = 8192
export const windup = 66
const landings = [start, [39, 65], [17, 78]]
const flightTicks = [156, 96, 110]

export const nearHelper = s => !s.paid && !s.toss && !s.bounce && Math.hypot(s.x-helper[0], s.z-helper[1]) <= reach

export function collect(s) {
  if (s.paid || s.coins === 2) return 0
  for (const [i, [x,z]] of loonies.entries()) {
    const bit = 1 << i
    if (!(s.picked & bit) && Math.hypot(s.x-x, s.z-z) <= pickupRadius) {
      s.picked |= bit
      s.coins++
      return COIN
    }
  }
  return 0
}

export function beginToss(s) {
  const [x,z] = helper
  const [tx,tz] = landings[s.coins]
  const facing = Math.atan2(s.x-x, s.z-z)
  s.toss = {
    age: 0, fare: s.coins, facing, tx, tz, ticks: flightTicks[s.coins],
    fromX: s.x, fromZ: s.z, fromY: s.air, yaw: s.yaw,
    // Stop just inside the open arms, facing the helper.
    holdX: x + .69 * Math.sin(facing), holdZ: z + .69 * Math.cos(facing),
  }
  s.paid = s.coins
  s.coins = 0
  s.isDash = s.cleanJump = s.cleared = s.wasWet = false
  s.speed = s.up = s.call = s.soak = s.slow = s.lockJump = 0
  s.grip = 1
}

const ease = v => v <= 0 ? 0 : v >= 1 ? 1 : v*v*(3-2*v)
const turn = (a,b,t) => a + Math.atan2(Math.sin(b-a), Math.cos(b-a))*t

export function stepToss(s) {
  const f = s.toss
  const age = ++f.age
  const u = Math.max(0, (age - windup) / f.ticks)
  const pull = ease(age / 29)
  const aim = Math.atan2(f.tx-f.holdX, f.holdZ-f.tz)
  const oldX = s.x, oldZ = s.z
  if (age <= windup) {
    s.x = f.fromX + (f.holdX-f.fromX)*pull
    s.z = f.fromZ + (f.holdZ-f.fromZ)*pull
    s.air = f.fromY*(1-pull) + .74*ease((age-47)/19)
    s.yaw = turn(turn(f.yaw, -f.facing, pull), aim, ease((age-45)/21))
  } else {
    s.x = f.holdX + (f.tx-f.holdX)*u
    s.z = f.holdZ + (f.tz-f.holdZ)*u
    const peak = f.fare === 0 ? 16 : f.fare === 1 ? 6 : 11
    s.air = .74*(1-u) + 4*peak*u*(1-u)
    const exit = f.fare ? Math.atan2(finish[0]-f.tx, f.tz-finish[1]) : -1.697
    s.yaw = turn(aim, exit, ease((u-.72)/.28))
  }
  s.distance += Math.hypot(s.x-oldX, s.z-oldZ)
  if (u >= 1) {
    s.x = f.tx
    s.z = f.tz
    s.toss = null
    return LAND
  }
  return age === 1 ? HUG : age === windup ? THROW : 0
}
