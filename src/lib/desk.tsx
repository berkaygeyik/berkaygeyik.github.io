import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { MutableRefObject, ReactNode } from 'react'
import { useTheme } from './theme'
import type { Theme } from './theme'

/**
 * The "desk": shared state for the little retro windows and for the computer in the room.
 * Windows float above everything (the room, the OS desktop and the plain page), so any part of the site can open one.
 */

export type WinId = 'projects' | 'about' | 'contact' | 'cv' | 'thesis' | 'game' | 'terminal' | 'readme' | 'notes' | 'legal'

export interface ZoomApi {
  /** Camera move into / out of the monitor. onProgress gets 0..1. Resolves when finished. */
  run(dir: 'in' | 'out', onProgress?: (t: number) => void): Promise<void>
}

interface WinState {
  id: WinId
  z: number
}

export interface Desk {
  wins: WinState[]
  open(id: WinId): void
  close(id: WinId): void
  focus(id: WinId): void
  toggle(id: WinId): void
  closeTop(): boolean
  osMounted: boolean
  osVisible: boolean
  enterOs(): void
  leaveOs(): void
  zoomRef: MutableRefObject<ZoomApi | null>
  theme: Theme
  toggleTheme(): void
  /** Plain mode: the 3D room is hidden and the page starts with the text. Remembered per browser. */
  plain: boolean
  togglePlain(): void
}

const DeskContext = createContext<Desk | null>(null)

export function useDesk(): Desk {
  const d = useContext(DeskContext)
  if (!d) throw new Error('useDesk must be used inside <DeskProvider>')
  return d
}

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function DeskProvider({ children }: { children: ReactNode }) {
  const { theme, toggle } = useTheme()
  const [wins, setWins] = useState<WinState[]>([])
  const zCounter = useRef(10)
  const openers = useRef<Partial<Record<WinId, HTMLElement | null>>>({})

  const [plain, setPlain] = useState(() => {
    try {
      return localStorage.getItem('plain-mode') === '1'
    } catch {
      return false
    }
  })
  const togglePlain = useCallback(() => {
    setPlain((p) => {
      const n = !p
      try {
        localStorage.setItem('plain-mode', n ? '1' : '0')
      } catch {
        /* storage can be blocked; the switch still works for this visit */
      }
      return n
    })
  }, [])

  const [osMounted, setOsMounted] = useState(false)
  const [osVisible, setOsVisible] = useState(false)
  const osOn = useRef(false)
  const osBusy = useRef(false)
  const zoomRef = useRef<ZoomApi | null>(null)

  const open = useCallback((id: WinId) => {
    setWins((cur) => {
      const z = ++zCounter.current
      if (cur.some((w) => w.id === id)) return cur.map((w) => (w.id === id ? { ...w, z } : w))
      openers.current[id] = document.activeElement as HTMLElement | null
      return [...cur, { id, z }]
    })
  }, [])

  const close = useCallback((id: WinId) => {
    setWins((cur) => cur.filter((w) => w.id !== id))
    const back = openers.current[id]
    openers.current[id] = null
    if (back && document.contains(back)) setTimeout(() => back.focus?.({ preventScroll: true }), 0)
  }, [])

  const focus = useCallback((id: WinId) => {
    setWins((cur) => {
      const top = Math.max(0, ...cur.map((w) => w.z))
      const me = cur.find((w) => w.id === id)
      if (!me || me.z === top) return cur
      return cur.map((w) => (w.id === id ? { ...w, z: ++zCounter.current } : w))
    })
  }, [])

  const winsRef = useRef(wins)
  winsRef.current = wins

  const toggleWin = useCallback(
    (id: WinId) => {
      if (winsRef.current.some((w) => w.id === id)) close(id)
      else open(id)
    },
    [open, close],
  )

  const closeTop = useCallback(() => {
    const cur = winsRef.current
    if (!cur.length) return false
    const top = cur.reduce((a, b) => (b.z > a.z ? b : a))
    close(top.id)
    return true
  }, [close])

  const enterOs = useCallback(async () => {
    if (osOn.current || osBusy.current) return
    osOn.current = true
    osBusy.current = true
    setOsMounted(true)
    const zoom = zoomRef.current
    let shown = false
    if (zoom) {
      await zoom.run('in', (t) => {
        if (!shown && t >= 0.55) {
          shown = true
          setOsVisible(true)
        }
      })
    }
    if (!shown) setOsVisible(true)
    osBusy.current = false
  }, [])

  const leaveOs = useCallback(async () => {
    if (!osOn.current || osBusy.current) return
    osBusy.current = true
    setOsVisible(false)
    await wait(prefersReducedMotion() ? 0 : 260)
    await zoomRef.current?.run('out')
    setOsMounted(false)
    osOn.current = false
    osBusy.current = false
  }, [])

  // the OS covers the whole screen: lock page scroll while it is up
  useEffect(() => {
    if (!osMounted) return
    const el = document.documentElement
    const prev = el.style.overflow
    el.style.overflow = 'hidden'
    return () => {
      el.style.overflow = prev
    }
  }, [osMounted])

  const value = useMemo<Desk>(
    () => ({
      wins,
      open,
      close,
      focus,
      toggle: toggleWin,
      closeTop,
      osMounted,
      osVisible,
      enterOs,
      leaveOs,
      zoomRef,
      theme,
      toggleTheme: toggle,
      plain,
      togglePlain,
    }),
    [wins, open, close, focus, toggleWin, closeTop, osMounted, osVisible, enterOs, leaveOs, theme, toggle, plain, togglePlain],
  )

  return <DeskContext.Provider value={value}>{children}</DeskContext.Provider>
}
