// Free roam is separate from the fixed-tick course and its replay verifier.
// Speeds are metres per second, with no stamina cost when touring.
export const walkSpeed = 1.85
export const runSpeed = 8.4
export const walkMinutes = (metres) => Math.ceil(metres / (60 * walkSpeed))

// Longer strides at speed keep sound and head motion at running cadence.
// Use travelled distance so pushing against a wall never makes footfalls.
export function stridePhase(metres, dt) {
  return Math.min(metres * 3.92, dt * Math.PI * 3.35)
}
