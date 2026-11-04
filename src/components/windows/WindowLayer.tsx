import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useDesk } from '../../lib/desk'
import type { WinId } from '../../lib/desk'
import { Terminal } from '../Terminal'
import { CommitMan } from '../CommitMan'
import { AboutWin, ContactWin, CvWin, LegalWin, NotesWin, ProjectsWin, ReadmeWin, ThesisWin } from './contents'

interface Def {
  title: string
  w: number
  h: number
  body: ReactNode
  tone: string
  flush?: boolean // no inner scrolling padding handled by the content itself
}

export const WINDOWS: Record<WinId, Def> = {
  projects: { tone: 'yellow', title: 'Projects', w: 640, h: 540, body: <ProjectsWin /> },
  about: { tone: 'pink', title: 'About me', w: 620, h: 540, body: <AboutWin /> },
  contact: { tone: 'pink', title: 'Contact', w: 480, h: 330, body: <ContactWin /> },
  cv: { tone: 'sky', title: 'Résumé', w: 420, h: 250, body: <CvWin /> },
  thesis: { tone: 'coral', title: 'Thesis', w: 560, h: 420, body: <ThesisWin /> },
  game: { tone: 'mint', title: 'CommitMan.exe', w: 410, h: 468, body: <CommitMan bare /> },
  terminal: { tone: 'mint', title: 'Terminal', w: 660, h: 440, body: <Terminal variant="window" />, flush: true },
  readme: { tone: 'sky', title: 'readme.txt', w: 560, h: 420, body: <ReadmeWin /> },
  notes: { tone: 'yellow', title: 'Notes', w: 520, h: 480, body: <NotesWin /> },
  legal: { tone: 'sky', title: 'impressum.txt', w: 460, h: 440, body: <LegalWin /> },
}

const DESKTOP = '(min-width: 640px)'

function Frame({ id, index, z, active }: { id: WinId; index: number; z: number; active: boolean }) {
  const desk = useDesk()
  const def = WINDOWS[id]
  const ref = useRef<HTMLDivElement>(null)

  const [pos, setPos] = useState(() => {
    const vw = window.innerWidth
    const vh = window.innerHeight
    const x = Math.max(8, Math.min(vw - def.w - 8, (vw - def.w) / 2 + (index - 1) * 30))
    const y = Math.max(64, Math.min(vh - 120, (vh - def.h) / 2 + (index - 1) * 30))
    return { x, y }
  })

  useEffect(() => {
    // Only when the window first appears; a child (like the terminal input) may already have taken focus.
    if (ref.current && !ref.current.contains(document.activeElement)) ref.current.focus({ preventScroll: true })
  }, [])

  const drag = useRef<{ dx: number; dy: number } | null>(null)
  const onDown = (e: React.PointerEvent) => {
    desk.focus(id)
    if (!window.matchMedia(DESKTOP).matches || (e.target as HTMLElement).closest('button')) return
    drag.current = { dx: e.clientX - pos.x, dy: e.clientY - pos.y }
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  }
  const onMove = (e: React.PointerEvent) => {
    if (!drag.current) return
    const x = Math.min(window.innerWidth - 80, Math.max(-def.w + 120, e.clientX - drag.current.dx))
    const y = Math.min(window.innerHeight - 40, Math.max(8, e.clientY - drag.current.dy))
    setPos({ x, y })
  }
  const onUp = () => {
    drag.current = null
  }

  return (
    <div
      ref={ref}
      role="dialog"
      aria-label={def.title}
      tabIndex={-1}
      onPointerDown={() => desk.focus(id)}
      style={
        {
          zIndex: 50 + z,
          '--x': `${pos.x}px`,
          '--y': `${pos.y}px`,
          '--w': `${def.w}px`,
          '--h': `${def.h}px`,
        } as React.CSSProperties
      }
      className="win fixed inset-x-2 bottom-2 top-16 flex flex-col overflow-hidden rounded-xl border-2 border-line bg-surface text-fg shadow-[5px_5px_0_var(--shadow-c)] outline-none sm:inset-auto sm:left-[var(--x)] sm:top-[var(--y)] sm:h-[min(var(--h),calc(100svh-5rem))] sm:w-[min(var(--w),calc(100vw-1rem))]"
    >
      <div
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        className={`flex shrink-0 select-none items-center justify-between gap-2 border-b-2 border-line px-3 py-1.5 sm:cursor-grab ${
          active ? 'text-ink' : 'bg-surface text-muted'
        }`}
        style={{ touchAction: 'none', background: active ? `var(--pastel-${def.tone})` : undefined }}
      >
        <span className="font-pixel text-lg leading-none">{def.title}</span>
        <button
          type="button"
          onClick={() => desk.close(id)}
          aria-label={`Close ${def.title}`}
          className="grid h-7 w-7 place-items-center rounded-md border-2 border-line bg-surface text-fg hover:bg-accent hover:text-ink"
        >
          <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
            <path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      <div className={`min-h-0 flex-1 ${def.flush ? '' : 'overflow-auto'}`}>{def.body}</div>
    </div>
  )
}

export function WindowLayer() {
  const desk = useDesk()
  const top = desk.wins.length ? desk.wins.reduce((a, b) => (b.z > a.z ? b : a)).id : null

  // Esc closes the top window; with none open it leaves the computer. ` opens/closes the terminal.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      const typing = !!t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)
      if (e.key === 'Escape') {
        if (desk.closeTop()) e.preventDefault()
        else if (desk.osMounted) desk.leaveOs()
        return
      }
      if (e.key === '`' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        if (typing) {
          if (t && t.hasAttribute('data-term-window')) {
            e.preventDefault()
            desk.close('terminal')
          }
          return
        }
        e.preventDefault()
        desk.toggle('terminal')
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [desk])

  // Keep DOM order stable (z-index does the stacking) so a focused window never gets re-parented.
  return (
    <>
      {desk.wins.map((w, i) => (
        <Frame key={w.id} id={w.id} index={i} z={w.z} active={w.id === top} />
      ))}
    </>
  )
}
