import { useCallback, useEffect, useState } from 'react'

export type Theme = 'dark' | 'light'
const KEY = 'bg-theme'
let fadeTimer = 0
const THEME_COLOR: Record<Theme, string> = { light: '#fbf8f3', dark: '#121110' }

function current(): Theme {
  return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark'
}

function apply(theme: Theme, persist: boolean) {
  document.documentElement.setAttribute('data-theme', theme)
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[theme])
  if (!persist) return
  try {
    localStorage.setItem(KEY, theme)
  } catch {
    /* storage can be unavailable (private mode); the theme still works for this session */
  }
}

/** Light/dark theme. Follows the system until the visitor picks one, then remembers the choice. */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(current)

  useEffect(() => {
    let chosen = false
    try {
      chosen = localStorage.getItem(KEY) !== null
    } catch {
      /* ignore */
    }
    if (chosen) return
    const mq = window.matchMedia('(prefers-color-scheme: light)')
    const onChange = (e: MediaQueryListEvent) => {
      const next: Theme = e.matches ? 'light' : 'dark'
      apply(next, false)
      setTheme(next)
    }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const toggle = useCallback(() => {
    const next: Theme = current() === 'dark' ? 'light' : 'dark'
    // fade the colours for a moment (skipped for reduced motion)
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const root = document.documentElement
      root.classList.add('theme-fade')
      window.clearTimeout(fadeTimer)
      fadeTimer = window.setTimeout(() => root.classList.remove('theme-fade'), 450)
    }
    apply(next, true)
    setTheme(next)
  }, [])

  return { theme, toggle }
}
