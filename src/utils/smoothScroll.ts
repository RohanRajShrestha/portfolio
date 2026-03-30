/**
 * Smoothly scroll to a target element using an ease-in-out curve.
 */
export function smoothScrollTo(selector: string, duration: number = 900, offset: number = 70): void {
  const target = document.querySelector(selector)
  if (!target) return

  const start = window.scrollY
  const targetTop = target.getBoundingClientRect().top + window.scrollY - offset
  const distance = targetTop - start
  let startTime: number | null = null

  function easeInOutCubic(t: number): number {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
  }

  function step(timestamp: number): void {
    if (!startTime) startTime = timestamp
    const elapsed = timestamp - startTime
    const progress = Math.min(elapsed / duration, 1)
    const eased = easeInOutCubic(progress)

    window.scrollTo(0, start + distance * eased)

    if (progress < 1) {
      requestAnimationFrame(step)
    }
  }

  requestAnimationFrame(step)
}
