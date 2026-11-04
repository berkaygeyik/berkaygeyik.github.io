import { useEffect } from 'react'

/**
 * Scroll reveal for the page below the room: windows pop open one after the other and the section chips click into place.
 * Only elements with the `rv` class take part. They are hidden (see index.css) until `data-in` is set here.
 * Nothing is hidden when the visitor prefers reduced motion or the browser has no IntersectionObserver.
 */
export function useReveal() {
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const root = document.documentElement
    const seen = new WeakSet<Element>()

    const io = new IntersectionObserver(
      (entries) => {
        const hits = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left)
        hits.forEach((e, i) => {
          const el = e.target as HTMLElement
          el.style.setProperty('--d', `${Math.min(i, 4) * 90}ms`)
          el.setAttribute('data-in', '')
          io.unobserve(el)
        })
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    )

    const scan = () => {
      document.querySelectorAll<HTMLElement>('.rv').forEach((el) => {
        if (seen.has(el) || el.hasAttribute('data-in')) return
        seen.add(el)
        io.observe(el)
      })
    }

    scan()
    root.classList.add('rv-ready')
    // windows that appear later (tabs, lazy content) are picked up too
    const mo = new MutationObserver(scan)
    mo.observe(document.querySelector('main') ?? document.body, { childList: true, subtree: true })

    return () => {
      mo.disconnect()
      io.disconnect()
      root.classList.remove('rv-ready')
    }
  }, [])
}
