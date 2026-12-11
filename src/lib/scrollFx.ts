import { useEffect } from 'react'

/**
 * Scroll-linked drift without any browser-specific feature (it works the same in Chrome, Safari and Firefox):
 * - every `.cover-zoom` gets `--p` (0 when it enters at the bottom, 1 when it leaves at the top); the picture inside slides against the page
 * - `.scroll-drift` (the room in the hero) gets `--p` from 0 to 1 over the first screen of scrolling
 * Off for reduced motion. Only boxes that are on screen are updated.
 */
export function useScrollFx() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const covers = Array.from(document.querySelectorAll<HTMLElement>('.cover-zoom'))
    const hero = document.querySelector<HTMLElement>('.scroll-drift')
    const visible = new Set<HTMLElement>()
    let raf = 0

    const clamp = (n: number) => Math.max(0, Math.min(1, n))
    const update = () => {
      raf = 0
      const vh = window.innerHeight
      visible.forEach((el) => {
        const r = el.getBoundingClientRect()
        el.style.setProperty('--p', clamp((vh - r.top) / (vh + r.height)).toFixed(3))
      })
      if (hero) hero.style.setProperty('--p', clamp(window.scrollY / (hero.offsetHeight + 120)).toFixed(3))
    }
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }

    const io = 'IntersectionObserver' in window
      ? new IntersectionObserver(
          (entries) => {
            for (const e of entries) {
              const el = e.target as HTMLElement
              if (e.isIntersecting) visible.add(el)
              else visible.delete(el)
            }
            queue()
          },
          { rootMargin: '40px 0px' },
        )
      : null
    if (io) covers.forEach((c) => io.observe(c))
    else covers.forEach((c) => visible.add(c))

    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', queue)
    queue()
    return () => {
      io?.disconnect()
      window.removeEventListener('scroll', queue)
      window.removeEventListener('resize', queue)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])
}
