import { useEffect } from 'react'

/**
 * Two small pointer effects for mouse users (off for touch and for reduced motion):
 * a soft light that follows the pointer over a card, and buttons that lean a few pixels towards the pointer.
 */
export function usePointerFx() {
  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)')
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (!fine.matches || calm.matches) return
    let raf = 0
    let last: PointerEvent | null = null
    let lit: HTMLElement | null = null
    let lean: HTMLElement | null = null

    const free = (el: HTMLElement | null) => {
      if (!el) return
      el.style.removeProperty('--tx')
      el.style.removeProperty('--ty')
    }

    const frame = () => {
      raf = 0
      const e = last
      if (!e) return
      const t = e.target as HTMLElement | null
      const card = t?.closest<HTMLElement>('.card.spot:not(.win .card)') ?? null
      if (card) {
        const r = card.getBoundingClientRect()
        card.style.setProperty('--mx', `${e.clientX - r.left}px`)
        card.style.setProperty('--my', `${e.clientY - r.top}px`)
      }
      lit = card
      const btn = t?.closest<HTMLElement>('.btn:not(.win .btn):not(.retro .btn)') ?? null
      if (btn !== lean) {
        free(lean)
        lean = btn
      }
      if (btn) {
        const r = btn.getBoundingClientRect()
        const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2)
        const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2)
        btn.style.setProperty('--tx', `${Math.max(-1, Math.min(1, dx)) * 3}px`)
        btn.style.setProperty('--ty', `${Math.max(-1, Math.min(1, dy)) * 2}px`)
      }
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      last = e
      if (!raf) raf = requestAnimationFrame(frame)
    }
    const onLeave = () => {
      free(lean)
      lean = null
      lit = null
    }
    document.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    return () => {
      document.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      if (raf) cancelAnimationFrame(raf)
      free(lean)
      void lit
    }
  }, [])
}
