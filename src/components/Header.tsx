import { useEffect, useState } from 'react'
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
  const link = (id: string) =>
    `rounded-lg px-2 py-1.5 text-[14px] font-semibold hover:bg-surface sm:px-3.5 sm:text-[15px] ${current === id ? 'bg-hi text-ink hover:bg-hi' : ''}`
  return (
    <header className="sticky top-0 z-30 border-b-2 border-line bg-bg">
      <nav className="mx-auto flex h-16 max-w-[1120px] items-center justify-between gap-3 px-3 sm:px-8" aria-label="Primary">
        <a href="#top" className="flex items-center gap-3">
          <span
            aria-hidden
            className="grid h-9 w-9 place-items-center rounded-lg border-2 border-line bg-hi font-display text-base font-extrabold leading-none text-ink shadow-[2px_2px_0_var(--shadow-c)]"
          >
            BG
          </span>
          <span className="sr-only font-display text-lg font-bold sm:not-sr-only">Berkay Geyik</span>
        </a>

        <div className="flex items-center gap-0 sm:gap-2">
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
    </header>
  )
}
