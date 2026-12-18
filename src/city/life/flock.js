// The game is a local detour from the walk. Time advances only in the
// free-roam physics loop. Map visits and leaving roam cancel the round.
export const papers = [
  [-1, -29],
  [25, -0.8],
  [-17.5, 18],
]
export const startPen = [0.78, 3.35]
export const roundSeconds = 30
const habitat = [
  [-3.57, -5.82],
  [-1.92, -7.52],
  [2.73, -5.07],
  [4.21, -8.51],
  [-2.62, -25.81],
  [4.11, -30.37],
  [21.4, -3.77],
  [28.7, 2.68],
  [-12.17, 15.67],
  [-20.34, 19.13],
]
const clamp = (v, a, b) => Math.max(a, Math.min(v, b))
const delta = (a) => Math.atan2(Math.sin(a), Math.cos(a))
export const onLawn = (x, z) => Math.hypot(x, z) < 58

export function flock(sound = () => {}) {
  const birds = habitat.map(([a, b], i) => ({
    a,
    b,
    x: a,
    z: b,
    angle: i * 2.427,
    scale: 0.86 + (0.18 * ((i * 7) % 13)) / 13,
    phase: 2.57 * i,
    fold: 0,
    mood: 'feed',
    wait: 0,
    pace: 0,
    call: 0,
  }))
  let oldX = 0,
    oldZ = 0,
    vx = 0,
    vz = 0,
    alarm = 0
  const event = {
    birds,
    state: 'idle',
    target: 0,
    clock: 0,
    age: 0,
    pulse: 0,
    safe: 0,
    hit: 0,
    call: 0,
    hits: 0,
    usedBike: false,
    begin,
    cancel,
    step,
    repel,
    near: Infinity,
  }
  function cancel() {
    Object.assign(event, {
      state: 'idle',
      target: 0,
      age: 0,
      pulse: 0,
      safe: 0,
      hit: 0,
      call: 0,
      hits: 0,
      near: Infinity,
    })
    for (const p of birds) {
      p.mood = 'feed'
      p.wait = p.pace = p.call = p.fold = 0
      p.x = p.a
      p.z = p.b
    }
  }
  function begin(riding = false) {
    cancel()
    event.state = 'ready'
    event.usedBike = riding
    event.age = -1.55
    oldX = startPen[0]
    oldZ = startPen[1]
    vx = vz = alarm = 0
    sound('ready')
  }
  function repel() {
    if (event.state !== 'hunt' || event.call > 0) return false
    event.call = 4.5
    event.safe = Math.max(0.96, event.safe)
    for (const b of birds)
      if (Math.hypot(oldX - b.x, oldZ - b.z) < 10.5) {
        b.mood = 'flee'
        b.wait = 1.13
        b.angle = Math.atan2(b.x - oldX, b.z - oldZ)
      }
    sound('repel')
    return true
  }
  function next(b, mood, seconds) {
    b.mood = mood
    b.wait = seconds
  }
  function step(dt, x, z, ride = false) {
    const e = event
    if (e.state === 'idle' && Math.abs(x) + Math.abs(z) > 155) return
    e.clock += dt
    for (const key of ['pulse', 'safe', 'hit', 'call']) if (e[key] > 0) e[key] = Math.max(0, e[key] - dt)
    if (e.state === 'ready') {
      e.age += dt
      if (e.age >= 0) {
        e.state = 'hunt'
        e.safe = 1.2
        sound('go')
      }
    } else if (e.state === 'hunt') {
      e.age += dt
      e.usedBike ||= ride
      const [a, b] = papers[e.target]
      if (e.age < roundSeconds && Math.hypot(x - a, z - b) < 2.73) {
        e.target++
        e.pulse = 0.65
        e.safe = Math.max(e.safe, 0.68)
        if (e.target === papers.length) {
          e.state = 'won'
          sound('won')
        } else sound('paper')
      }
    }
    const mix = 1 - Math.exp(-dt * 6)
    vx += (clamp((x - oldX) / dt, -13, 13) - vx) * mix
    vz += (clamp((z - oldZ) / dt, -13, 13) - vz) * mix
    oldX = x
    oldZ = z
    e.near = Infinity
    alarm -= dt
    for (let i = 0; i < birds.length; i++) {
      const b = birds[i],
        dx = x - b.x,
        dz = z - b.z
      const d = Math.hypot(dx, dz)
      b.wait -= dt
      b.call = Math.max(0, b.call - dt)
      const active = e.state === 'hunt' && Math.hypot(b.x, b.z) < 51 && d < (b.mood === 'feed' ? 16 : 25)
      let speed = 0,
        limit = 2.7,
        heading = b.angle
      const call = () => {
        b.call = 0.47
        if (alarm < 0) {
          sound('honk', 0.89 + (i % 4) * 0.073)
          alarm = 0.85
        }
      }
      if (active) {
        e.near = Math.min(e.near, d)
        if (b.mood === 'feed') {
          next(b, 'alert', 0.49 + (i % 3) * 0.115)
          call()
        }
        if (b.wait <= 0) {
          if (b.mood === 'warn') next(b, 'dash', 0.69)
          else if (b.mood === 'dash') next(b, 'recover', 1.04)
          else if (b.mood === 'chase' && d < 7.4) {
            next(b, 'warn', 0.38)
            call()
          } else next(b, 'chase', d < 6.25 ? 0.22 : 0)
        }
        if (b.mood === 'dash') speed = 10.2
        else if (b.mood === 'flee') speed = 3.46
        else {
          const lead = b.mood === 'warn' ? 0.33 : clamp(d * 0.052, 0.115, 0.75)
          heading = Math.atan2(dx + lead * vx, dz + lead * vz)
          limit = b.mood === 'warn' ? 8.4 : 4.45
          speed = b.mood === 'chase' ? 5.25 + 0.32 * (i % 4) : b.mood === 'recover' ? 0.26 : 0.71
        }
        if (d < 1.21 && e.safe <= 0 && ['dash', 'chase'].includes(b.mood)) {
          e.hits++
          e.age += 3
          e.safe = 2.18
          e.hit = 0.95
          next(b, 'recover', 1.34)
          sound('tagged')
        }
      } else {
        b.mood = 'feed'
        const a = b.a + Math.sin(e.clock * 0.27 + i * 1.3) * 1.154
        const h = b.b + Math.cos(e.clock * 0.34 + i * 2.67) * 0.741
        heading = Math.atan2(a - b.x, h - b.z)
        speed = clamp(Math.hypot(a - b.x, h - b.z) * 0.93, 0, 3.28)
        if (d < 1.51) {
          heading = Math.atan2(-dx, -dz)
          speed = 1.44
          limit = 5
        } else if (d < 4.37 && speed < 0.85) {
          heading = Math.atan2(dx, dz)
          speed = 0.07
        }
      }
      b.angle += clamp(delta(heading - b.angle), -limit * dt, limit * dt)
      b.pace += (speed - b.pace) * (1 - Math.exp(-dt * 12))
      b.phase += dt * (1.34 + Math.min(18, b.pace * 4.92))
      const raised = b.mood === 'dash' || b.mood === 'warn' || b.mood === 'flee'
      b.fold += ((raised ? 1 : 0) - b.fold) * (1 - Math.exp(-dt * 10))
      b.x += Math.sin(b.angle) * dt * b.pace
      b.z += Math.cos(b.angle) * dt * b.pace
      // Separate flockmates near the player without an all-campus search.
      for (let j = 0; j < i; j++) {
        const p = birds[j],
          u = b.x - p.x,
          v = b.z - p.z,
          dist = u * u + v * v
        if (dist < 0.55 && dist > 0.0001) {
          const push = (0.745 / Math.sqrt(dist) - 1) * Math.min(0.5, dt * 11)
          b.x += u * push
          b.z += v * push
          p.x -= u * push
          p.z -= v * push
        }
      }
    }
    if (e.state === 'hunt' && (e.age >= roundSeconds || Math.hypot(x, z) > 62)) {
      e.state = 'lost'
      e.reason = e.age >= roundSeconds ? 'time' : 'boundary'
      sound('lost')
    }
  }
  return event
}
