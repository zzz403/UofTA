// Sight lines through closed, opaque masonry. All numbers are metres.
// Keep the cast-shadow pass complete, even when the player cannot see a
// caster. This filter is used only by the outdoor map, never navigation.
const inset = 0.19
export function masonryScreens(solids) {
  const walls = []
  function add(x, z, nx, nz, depth, width, height) {
    for (const sign of [-1, 1]) {
      // Normal points from the viewer into the solid.
      const a = sign * nx,
        b = sign * nz
      walls.push({
        a,
        b,
        x: x - (depth - inset) * a,
        z: z - (depth - inset) * b,
        width: width - inset,
        roof: height - inset,
      })
    }
  }
  for (const { x, z, w, d, cos, sin, height } of solids) {
    add(x, z, sin, cos, d, w, height)
    add(x, z, cos, -sin, w, d, height)
  }
  const screens = []
  // Clip the box with planes through the eye and the two jambs and
  // lintel. To count as invisible, the entire box has to be beyond all
  // these planes. Rays to a reflected point hit either this wall or a
  // patch of paving hidden behind it. Keep margins for wet rough surfaces.
  function prepare(x, z, eye) {
    screens.length = 0
    for (const f of walls) {
      const { a, b, width, roof } = f,
        dx = f.x - x,
        dz = f.z - z
      const d = dx * a + dz * b
      if (d < 0.28 || d > 90 || d > width * 7 || roof <= eye + 0.8) continue
      const side = dx * b - dz * a
      if (Math.abs(side) > width + 2.7 * d) continue
      const left = (side - width) / d,
        right = (side + width) / d
      f.d = d
      f.ax = b - left * a
      f.az = -a - left * b
      f.bx = right * a - b
      f.bz = right * b + a
      f.rise = (roof - eye) / d
      screens.push(f)
    }
  }
  function obscured(x, z, bounds) {
    const ox = bounds.x - x,
      oz = bounds.z - z
    const { w, d, top } = bounds
    for (const { a, b, d: depth, ax, az, bx, bz, rise } of screens) {
      const near = a * ox + b * oz - Math.abs(a) * w - Math.abs(b) * d
      if (near <= depth + 0.07 || top > rise * near) continue
      if (ax * ox + az * oz <= Math.abs(ax) * w + Math.abs(az) * d) continue
      if (bx * ox + bz * oz <= Math.abs(bx) * w + Math.abs(bz) * d) continue
      return true
    }
    return false
  }
  // Four extremal rays delimit the entire view. Only inside the UC
  // porch is the wet surface ceiling known (three 15 cm risers).
  function sheltered(x, z, eye, yaw, pitch, aspect, fov) {
    if (Math.abs(x) > 2.28 || z < -90 || z > -83 || Math.abs(pitch) > 1.4) return false
    const h = Math.tan((fov * Math.PI) / 360),
      w = aspect * h
    const sx = Math.sin(yaw),
      cx = Math.cos(yaw),
      sy = Math.sin(pitch),
      cy = Math.cos(pitch)
    for (const u of [-w, w])
      for (const v of [-h, h]) {
        const front = cy - v * sy,
          north = cx * front - sx * u
        if (north <= 0) return false
        const dist = (z + 90.22) / north
        const y = eye + dist * (sy + v * cy)
        if (y < 0.74 || y > 30 || Math.abs(x + dist * (sx * front + cx * u)) > 3.75) return false
      }
    return true
  }
  return { prepare, obscured, sheltered }
}

export function boundsOf({ min, max }) {
  return {
    x: (min.x + max.x) / 2,
    z: (min.z + max.z) / 2,
    w: (max.x - min.x) / 2,
    d: (max.z - min.z) / 2,
    top: max.y,
  }
}
