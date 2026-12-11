import { useEffect } from 'react'
import { DeskProvider, useDesk } from './lib/desk'
import { useReveal } from './lib/reveal'
import { usePointerFx } from './lib/pointerFx'
import { useScrollFx } from './lib/scrollFx'
import { Header } from './components/Header'
import { Os } from './components/Os'
import { WindowLayer } from './components/windows/WindowLayer'
import { Hero } from './sections/Hero'
import { Work } from './sections/Work'
import { About } from './sections/About'
import { Now } from './sections/Now'
import { Beyond } from './sections/Beyond'
import { TerminalSection } from './sections/TerminalSection'
import { Contact } from './sections/Contact'

function Site() {
  const { theme, toggleTheme, open } = useDesk()
  useReveal()
  usePointerFx()
  useScrollFx()

  // a link to /#impressum opens the Impressum window
  useEffect(() => {
    const check = () => {
      if (window.location.hash === '#impressum') open('legal')
    }
    check()
    window.addEventListener('hashchange', check)
    return () => window.removeEventListener('hashchange', check)
  }, [open])

  // "T" switches the theme
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== 't' || e.metaKey || e.ctrlKey || e.altKey) return
      const el = e.target as HTMLElement | null
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)) return
      toggleTheme()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [toggleTheme])

  return (
    <>
      <a
        href="#work"
        className="fixed left-4 top-4 z-[90] -translate-y-24 rounded-lg border-2 border-line bg-hi px-4 py-2 text-sm font-bold text-ink opacity-0 focus:translate-y-0 focus:opacity-100"
      >
        Skip to content
      </a>
      <Header theme={theme} onToggleTheme={toggleTheme} />
      <main>
        <Hero />
        <Work />
        <About />
        <Now />
        <Beyond />
        <TerminalSection />
        <Contact />
      </main>
      <Os />
      <WindowLayer />
    </>
  )
}

export default function App() {
  return (
    <DeskProvider>
      <Site />
    </DeskProvider>
  )
}
