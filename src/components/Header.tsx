import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { Theme } from '../lib/theme'
import { SITE } from '../lib/config'

const NAV = [
  ['work', 'Work'],
  ['about', 'About'],
  ['now', 'Now'],
  ['beyond', 'Beyond'],
  ['terminal', 'Terminal'],
  ['contact', 'Contact'],
] as const

export function Header({ theme, onToggleTheme }: { theme: Theme; onToggleTheme: () => void }) {
  // marks the link of the section that is currently in the middle of the screen
  const [current, setCurrent] = useState('')
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return
    const seen = new Set<string>()
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) (e.isIntersecting ? seen.add(e.target.id) : seen.delete(e.target.id))
        setCurrent(NAV.map(([id]) => id).find((id) => seen.has(id)) ?? '')
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    for (const [id] of NAV) {
      const el = document.getElementById(id)
      if (el) io.observe(el)
    }
    return () => io.disconnect()
  }, [])
  // thin progress line under the header: how far down the page you are
  const barRef = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const max = document.documentElement.scrollHeight - window.innerHeight
      barRef.current?.style.setProperty('--p', String(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0))
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])
  // one marker slides to the link of the current section
  const navRef = useRef<HTMLDivElement>(null)
  const [pill, setPill] = useState({ x: 0, w: 0, on: false, anim: false })
  useLayoutEffect(() => {
    const box = navRef.current
    if (!box) return
    const place = () => {
      const el = box.querySelector<HTMLElement>('a[aria-current="true"]')
      if (!el || el.offsetWidth === 0) setPill((p) => (p.on ? { ...p, on: false } : p))
      else setPill((p) => (p.x === el.offsetLeft && p.w === el.offsetWidth && p.on ? p : { x: el.offsetLeft, w: el.offsetWidth, on: true, anim: p.on }))
    }
    place()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(place)
    ro.observe(box)
    return () => ro.disconnect()
  }, [current])
  const link = (id: string) =>
    `relative z-10 rounded-lg px-2 py-1.5 text-[14px] font-semibold transition-colors active:scale-95 sm:px-3.5 sm:text-[15px] ${current === id ? 'text-ink' : 'hover:bg-surface'}`
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-bg">
      <nav className="mx-auto flex h-16 max-w-[1120px] items-center justify-between gap-3 px-3 sm:px-8" aria-label="Primary">
        <a href="#top" className="flex items-center gap-3">
          <span
            aria-hidden
            className="grid h-9 w-9 place-items-center rounded-lg border-2 border-line bg-hi font-display text-base font-extrabold leading-none text-ink shadow-soft"
          >
            BG
          </span>
          <span className="sr-only font-display text-lg font-bold sm:not-sr-only">Berkay Geyik</span>
        </a>

        <div className="flex items-center gap-0 sm:gap-2">
          <div ref={navRef} className="relative flex items-center gap-0 sm:gap-2">
            <span aria-hidden className="nav-pill" data-on={pill.on} data-anim={pill.anim} style={{ left: pill.x, width: pill.w }} />
          <a href="#work" className={link('work')} aria-current={current === 'work' ? 'true' : undefined}>
            Work
          </a>
          <a href="#about" className={link('about')} aria-current={current === 'about' ? 'true' : undefined}>
            About
          </a>
          <a href="#now" className={`${link('now')} max-sm:hidden`} aria-current={current === 'now' ? 'true' : undefined}>
            Now
          </a>
          <a href="#beyond" className={`${link('beyond')} max-lg:hidden`} aria-current={current === 'beyond' ? 'true' : undefined}>
            Beyond
          </a>
          <a href="#terminal" className={`${link('terminal')} max-[360px]:hidden`} aria-current={current === 'terminal' ? 'true' : undefined}>
            Terminal
          </a>
          <a href="#contact" className={link('contact')} aria-current={current === 'contact' ? 'true' : undefined}>
            Contact
          </a>
          </div>
          <a href={SITE.cvEn} download className="btn btn-primary ml-1 !px-4 !py-2 !text-[15px] !shadow-none max-md:!hidden">
            Résumé
          </a>
          <button
            type="button"
            onClick={onToggleTheme}
            className="btn ml-1 !px-3 !py-2 !shadow-none sm:ml-0"
            aria-label={theme === 'dark' ? 'Switch to day theme' : 'Switch to night theme'}
            title="Switch theme (T)"
          >
            <span className="text-sm font-semibold leading-none">
              {theme === 'dark' ? 'Day' : 'Night'}
            </span>
          </button>
        </div>
      </nav>
      <span ref={barRef} aria-hidden className="scroll-bar" />
    </header>
  )
}
