export function shore(radius, phase, a) {
  return (
    radius *
    (1 +
      0.105 * Math.cos(3 * a + phase) +
      0.07 * Math.sin(4 * a - 2 * phase) +
      0.047 * Math.cos(9 * a + phase) +
      0.03 * Math.cos(15 * a - 2 * phase))
  )
}
export function inWater(pools, x, z) {
  for (const p of pools) {
    const u = x - p.x,
      v = (z - p.z) / p.s
    if (Math.abs(u) > p.r * 1.28 || Math.abs(v) > p.r * 1.28) continue
    if (Math.hypot(u, v) < shore(p.r, p.phase, Math.atan2(v, u))) return true
  }
  return false
}
