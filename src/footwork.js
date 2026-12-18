// First-person presentation only. Foot plants, the view of the knees and
// take-off never move the world camera or feed back into a timed run.
import * as T from 'three'
import { ankleHeight, trainerGeometry } from './trainers.js'

const { clamp, lerp, smoothstep } = T.MathUtils
const thigh = 0.443,
  shin = 0.436
const down = new T.Vector3(0, -1, 0)
// Mirror the existing course arc. Only free roam uses the height function.
const takeoff = 3.86,
  gravity = 9.81
const flight = (2 * takeoff) / gravity

// Follow the displacement after collisions. Normalise before damping so
// walking diagonally and reversing never make the shoes swap sides.
export class Travel {
  forward = 1
  right = 0
  track(dx, dz, yaw, dt) {
    const amount = Math.hypot(dx, dz)
    if (amount < 0.00001) return
    const weight = 1 - Math.exp(-18 * dt)
    const s = Math.sin(yaw),
      c = Math.cos(yaw)
    this.forward = lerp(this.forward, (s * dx - c * dz) / amount, weight)
    this.right = lerp(this.right, (c * dx + s * dz) / amount, weight)
  }
  reset() {
    this.forward = 1
    this.right = 0
  }
}

// Capture the lead foot once, from the last stride at the actual take-off.
// Running phase continues in the simulation, but the runner can't take steps
// in mid-air. The clock is sampled with the same interpolation as the eye.
export function jumpClock() {
  let start = -Infinity,
    lead = 1,
    drive = 0
  return {
    reset() {
      start = -Infinity
      lead = 1
      drive = 0
    },
    available(time) {
      return time - start >= 0.91
    },
    height(time) {
      const t = time - start
      return t <= 0 || t >= flight ? 0 : (takeoff - 0.5 * gravity * t) * t
    },
    launch(time, phase, speed) {
      start = time
      lead = speed < 0.37 ? -lead : Math.cos(phase + 1.05) > 0 ? -1 : 1
      drive = clamp(speed / 5.98, 0, 1)
    },
    pose(time) {
      const age = time - start
      if (age < 0 || age > flight + 0.18) return null
      const u = clamp(age / flight, 0, 1)
      return {
        lead,
        drive,
        u,
        rise: smoothstep(u, 0, 0.262) * (1 - smoothstep(u, 0.706, 1)),
        reach: smoothstep(u, 0.115, 0.539),
        recover: smoothstep(u, 0.526, 1),
        absorb: Math.sin(Math.PI * clamp((age - flight) / 0.18, 0, 1)),
      }
    },
  }
}

// The first-person layer has a narrower lens than the street. During a
// vault, frame the lead foot near the lower edge even at a level gaze.
// Looking down still reveals both feet. The world never pitches on its own.
export function footView(pitch, jump, aspect) {
  const lift = jump?.rise || 0
  const portrait = 1 - smoothstep(aspect, 0.5, 1.04)
  const glance = smoothstep(-pitch, 0.42, 0.91) * (1 - smoothstep(-pitch, 0.91, 1.47))
  const angle = lerp(
    -pitch + 0.157 * glance,
    0.618 - (pitch < 0 ? 0.296 : 0.79) * pitch - 0.023 * portrait,
    lift,
  )
  // Keep the laces between the two thumb controls on a narrow viewport.
  const depth = portrait * (0.19 + 0.58 * lift)
  const offset = jump
    ? -portrait * lift * jump.lead * (0.115 + 0.046 * (1 - jump.reach) - 0.023 * jump.recover)
    : 0
  return { angle, offset, depth, visible: angle > (lift ? 0.18 : 0.51) }
}

// Render a closed chain. Distances are metres, +Y up, -Z forward. While the
// planted sole rolls heel to toe the hip is allowed to flex, not the bones.
export function stepPose(side, phase, speed, bob, jump, travel) {
  const motion = clamp(speed / 2.6, 0, 1)
  const run = clamp((speed - 1.85) / 4.13, 0, 1)
  const step = -side * Math.cos(phase),
    lift = Math.max(0, Math.sin(phase) * side)
  const lateral = travel?.right || 0
  const swing = step * (travel?.forward ?? 1)
  const weight = jump?.rise || 0,
    impact = jump?.absorb || 0
  const drive = jump?.drive || 0
  const crossStep = Math.abs(lateral)
  const plantedRoll =
    motion *
    (Math.max(0, swing - 0.57) * 0.32 -
      Math.max(0, -swing - 0.25) * 0.39 -
      lift * (0.115 + 0.354 * run) * (1 - 0.64 * crossStep))
  let roll = plantedRoll
  let forward = 0.06 + motion * (0.019 + 0.053 * crossStep + (0.205 + 0.105 * run) * swing - 0.009 * lift)
  let up = motion * (0.062 + 0.096 * run) * lift * lift * (1 - 0.62 * crossStep)
  let spread = 0.124 - motion * 0.036 + motion * 0.093 * (crossStep + side * lateral * step)
  let hip = 0.68 + (0.02 + 0.017 * run) * motion + bob * 0.69 + 0.056 * impact
  let back = 0.157 + (0.012 + 0.038 * crossStep) * motion
  let open = 0.043 + 0.108 * motion + 0.038 * impact
  let toe = 0.12 - motion * 0.061 + 0.12 * crossStep * motion
  if (jump) {
    const { lead, reach, recover, u } = jump
    if (side === lead) {
      forward = lerp(forward, 0.422 + 0.162 * reach + 0.041 * drive - 0.158 * recover, weight)
      up = lerp(up, 0.607 - 0.041 * reach - 0.14 * recover + 0.019 * Math.sin(Math.PI * u), weight)
      roll = lerp(roll, 0.115 + 0.262 * reach - 0.383 * recover, weight)
      spread = lerp(spread, 0.103 + 0.015 * drive + 0.021 * Math.sin(Math.PI * reach), weight)
      open = lerp(open, 0.361, weight)
      toe = lerp(toe, 0.272 - 0.191 * reach - 0.118 * recover, weight)
    } else {
      const pass = smoothstep(u, 0.16, 0.71)
      forward = lerp(forward, -0.178 + 0.58 * pass, weight)
      up = lerp(up, 0.22 + 0.13 * pass, weight)
      roll = lerp(roll, -0.51 + 0.68 * pass, weight)
      spread = lerp(spread, 0.087, weight)
      open = lerp(open, 0.59, weight)
    }
    hip = lerp(hip, 0.663, weight)
    back = lerp(back, 0.127, weight)
  }
  // Roll about the contact patch instead of letting the sole sink or float.
  const contact = Math.max(0, 0.059 * Math.sin(roll), -0.176 * Math.sin(roll))
  const ankle = new T.Vector3(spread, -1.65 - bob * (1 - weight) + ankleHeight + up + contact, -forward)
  const root = new T.Vector3(0.101, -hip, back)
  const line = ankle.clone().sub(root)
  // Ease into leg extension over the last 16 mm. A hard clamp at full
  // extension makes the kneecap snap as the heel rolls off the ground.
  const limit = thigh + shin - 0.0008
  const reachY = ankle.y + Math.sqrt(Math.max(0, limit * limit - line.x * line.x - line.z * line.z))
  const correction = root.y - reachY
  if (correction > -0.016) {
    root.y -= correction >= 0.016 ? correction : (correction + 0.016) ** 2 / 0.064
    line.subVectors(ankle, root)
  }
  const distance = line.length(),
    along = (thigh * thigh - shin * shin + distance * distance) / (2 * distance)
  const height = Math.sqrt(Math.max(0, thigh * thigh - along * along))
  line.multiplyScalar(1 / distance)
  const bend = new T.Vector3(open, 0, -1)
  bend.addScaledVector(line, -line.dot(bend)).normalize()
  const knee = root.clone().addScaledVector(line, along).addScaledVector(bend, height)
  return { root, knee, ankle, roll, toe, bank: -0.12 * weight + 0.027 * motion * lift * (1 - weight) }
}

// Cross sections of a tapered jogger. The knee and the elastic hem carry
// more rings than the long, unbroken sections of cloth. Knit socks are the
// final rings, joined inside the collar rather than stacked as loose meshes.
function legGeometry() {
  const cloth = 0x243652,
    light = 0x304769,
    crease = 0x192942,
    cuff = 0x16243b
  const knit = 0xd2d9d8,
    stripe = 0x284567
  // Down from hip, width, depth, shift towards heel, tint, wrinkle.
  const rings = [
    [-0.19, 0.1, 0.12, 0.17, crease],
    [-0.1, 0.106, 0.131, 0.084, cloth],
    [0, 0.102, 0.118, 0.008, cloth],
    [0.12, 0.096, 0.109, 0, cloth],
    [0.24, 0.087, 0.097, 0.003, cloth],
    [0.304, 0.084, 0.089, 0, cloth, 0.002],
    [0.344, 0.081, 0.086, 0.003, crease, 0.013],
    [0.36, 0.082, 0.085, -0.003, light, 0.014],
    [0.398, 0.08, 0.087, -0.007, cloth, 0.007],
    [0.432, 0.079, 0.091, -0.009, light, 0.003],
    [0.456, 0.078, 0.087, -0.009, cloth, 0.003],
    [0.479, 0.072, 0.077, -0.003, cloth, 0.007],
    [0.496, 0.069, 0.07, 0.001, crease, 0.013],
    [0.507, 0.073, 0.076, 0.003, light, 0.012],
    [0.533, 0.067, 0.069, 0.009, cloth],
    [0.589, 0.066, 0.077, 0.015, cloth],
    [0.632, 0.062, 0.069, 0.013, cloth, 0.004],
    [0.687, 0.056, 0.062, 0.007, cloth, 0.004],
    [0.711, 0.059, 0.062, 0.002, light, 0.009],
    [0.727, 0.053, 0.054, 0.004, crease, 0.01],
    [0.742, 0.056, 0.057, 0, cloth, 0.004],
    [0.754, 0.053, 0.054, 0, crease, 0.003],
    [0.759, 0.048, 0.049, 0, cuff],
    [0.764, 0.049, 0.05, 0, cloth],
    [0.789, 0.047, 0.048, 0, cuff],
    [0.793, 0.046, 0.047, 0, crease],
    [0.795, 0.039, 0.041, 0, 0x616e7c],
    [0.803, 0.038, 0.041, 0, knit],
    [0.811, 0.0375, 0.041, 0, knit],
    [0.812, 0.0375, 0.041, 0, stripe],
    [0.817, 0.0375, 0.041, 0, stripe],
    [0.818, 0.0375, 0.041, 0, knit],
    [0.822, 0.0375, 0.04, 0, knit],
    [0.823, 0.0375, 0.04, 0, stripe],
    [0.826, 0.0375, 0.04, 0, stripe],
    [0.827, 0.0375, 0.04, 0, knit],
    [0.85, 0.037, 0.04, 0, knit],
    [0.869, 0.036, 0.038, 0, 0x81909c],
    [0.91, 0.029, 0.032, 0, 0x36445b],
  ]
  const positions = [],
    colors = [],
    uv = [],
    index = [],
    joints = [],
    weights = []
  // Close pairs of cuts form a raised, double-stitched line along each panel.
  const cuts = []
  for (let i = 0; i < 24; i++) {
    if (i === 16 || i === 21) cuts.push(i - 0.25, i - 0.09, i, i + 0.09, i + 0.25)
    else cuts.push(i)
  }
  const n = cuts.length
  const tint = new T.Color()
  for (let i = 0; i < rings.length; i++) {
    const [d, w, h, z, color, fold = 0] = rings[i]
    for (let j = 0; j < n; j++) {
      const t = cuts[j],
        a = (2 * Math.PI * t) / 24
      const pleat = fold * Math.cos(a * 2 + d * 31)
      const seam = Math.min(Math.abs(t - 16), Math.abs(t - 21))
      const trim = d < 0.759 && seam < 0.1
      const radius =
        1 + 0.025 * Math.sin(3 * a + d * 14) + 0.017 * Math.cos(5 * a - d * 11) + (trim ? 0.012 : 0)
      const D = d + pleat
      positions.push(w * Math.cos(a) * radius, -D, z + h * Math.sin(a) * radius)
      uv.push(Math.min(t, 24 - t) * 0.425, D * 20)
      tint
        .setHex(color)
        .multiplyScalar((1 - 0.26 * Math.max(0, -Math.cos(a)) ** 3) * (j % 2 && d > 0.76 ? 0.9 : 1))
      if (trim) tint.multiplyScalar(seam === 0 ? 0.7 : 1.41)
      else if (t > 16 && t < 21 && d < 0.759) tint.multiplyScalar(0.84)
      colors.push(tint.r, tint.g, tint.b)
      const blend = smoothstep(D, 0.36, 0.514)
      joints.push(0, 1, 0, 0)
      weights.push(1 - blend, blend, 0, 0)
      if (i > 0) {
        const v = i * n + j,
          b = i * n + ((j + 1) % n)
        index.push(v - n, b - n, v, v, b - n, b)
      }
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setAttribute('skinIndex', new T.Uint16BufferAttribute(joints, 4))
  g.setAttribute('skinWeight', new T.Float32BufferAttribute(weights, 4))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

// A soft contact patch belongs in the same lens as the shoe. Two uniforms
// describe both soles in one transparent draw. Pressure vanishes immediately
// on takeoff and returns heel-first. Nothing remains on the ground in flight.
function contacts(parent) {
  const feet = [new T.Vector4(), new T.Vector4()]
  const geometry = new T.PlaneGeometry(0.88, 1.46)
  geometry.rotateX(-Math.PI / 2)
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { left: { value: feet[0] }, right: { value: feet[1] } },
    vertexShader: `varying vec2 floorPoint;
    void main(){
      floorPoint=position.xz;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader: `varying vec2 floorPoint;
    uniform vec4 left, right;
    float contact(vec4 foot){
      vec2 p=floorPoint-foot.xy;
      p.x+=foot.z*p.y;
      vec2 d=(p+vec2(0.,.069))/vec2(.138,.268);
      float falloff=max(0.,1.-dot(d,d));
      return foot.w*falloff*falloff;
    }
    void main(){
      gl_FragColor=vec4(.035,.045,.075,.54*(contact(left)+contact(right)));
    }`,
  })
  const plane = new T.Mesh(geometry, mat)
  parent.add(plane)
  return (side, pose, bob, jump) => {
    const lift = jump ? 4 * jump.u * (1 - jump.u) : 0
    plane.visible = lift < 0.17
    if (!plane.visible) return
    plane.position.y = -1.65 - bob
    const { ankle, toe } = pose
    const gap = ankle.y - ankleHeight - plane.position.y + 0.76 * lift
    const pressure = 1 - smoothstep(gap, 0.006, 0.133)
    feet[side === 1 ? 1 : 0].set(side * ankle.x, ankle.z, side * toe, pressure)
  }
}

// A repeatable, mipmapped knit pattern. Keep the weave subtle and the yarn
// scale independent of the number of joints in the trousers.
function fabric() {
  const n = 64,
    pixels = new Uint8Array(n * n * 4)
  let seed = 23453
  for (let i = 0; i < n * n; i++) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    const row = Math.floor(i / n)
    const yarn = 215 + (seed >>> 27) + ((i + row) & 2 ? 6 : -6)
    pixels.set([yarn, yarn, yarn, 255], 4 * i)
  }
  const weave = new T.DataTexture(pixels, n, n)
  weave.wrapS = weave.wrapT = T.RepeatWrapping
  weave.magFilter = T.LinearFilter
  weave.minFilter = T.LinearMipmapLinearFilter
  weave.generateMipmaps = true
  weave.needsUpdate = true
  return weave
}

export function runnerLegs(scene) {
  const pivot = new T.Group()
  pivot.name = 'Runner'
  scene.add(pivot)
  // Keep the knees behind the hands in the shared first-person depth buffer.
  const scale = 7.4
  pivot.scale.setScalar(scale)
  const plant = contacts(pivot)
  const cloth = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, map: fabric() })
  const leather = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.78 })
  const pants = legGeometry(),
    trainer = trainerGeometry()
  const dir = new T.Vector3(),
    orientation = new T.Quaternion()
  const legs = [-1, 1].map((side) => {
    const upper = new T.Bone(),
      lower = new T.Bone()
    lower.position.y = -thigh
    upper.add(lower)
    const leg = new T.SkinnedMesh(pants, cloth)
    leg.add(upper)
    leg.bind(new T.Skeleton([upper, lower]))
    leg.frustumCulled = false
    const shoe = new T.Mesh(trainer, leather)
    const mirror = new T.Group()
    mirror.scale.x = side
    mirror.add(leg, shoe)
    pivot.add(mirror)
    return { side, upper, lower, shoe }
  })
  return function update(visible, pitch, aspect, phase, speed, bob, jump, wet, travel) {
    const frame = footView(pitch, jump, aspect)
    pivot.visible = visible && frame.visible
    if (!pivot.visible) return
    pivot.rotation.x = frame.angle
    pivot.position.set(scale * frame.offset, 0, -scale * frame.depth)
    leather.roughness = 0.78 - 0.32 * wet
    leather.color.setScalar(1 - 0.19 * wet)
    for (const { side, upper, lower, shoe } of legs) {
      const p = stepPose(side, phase, speed, bob, jump, travel)
      plant(side, p, bob, jump)
      upper.position.copy(p.root)
      upper.quaternion.setFromUnitVectors(down, dir.subVectors(p.knee, p.root).normalize())
      orientation.setFromUnitVectors(down, dir.subVectors(p.ankle, p.knee).normalize())
      lower.quaternion.copy(upper.quaternion).invert().multiply(orientation)
      shoe.position.copy(p.ankle)
      shoe.rotation.set(p.roll, -p.toe, p.bank, 'YXZ')
    }
  }
}
