// Yield only at deterministic boundaries, never in the middle of a draw or
// a physics tick. Chrome can prioritize input/paint, Safari can use a timer.
export function budget(milliseconds = 22) {
  let start = performance.now()
  return async (force = false) => {
    if (!force && performance.now() - start < milliseconds) return
    if (globalThis.scheduler?.yield) await globalThis.scheduler.yield()
    else await new Promise((resume) => setTimeout(resume, 0))
    start = performance.now()
  }
}
export const paint = () => new Promise((resume) => requestAnimationFrame(resume))
