import { useEffect, useRef, useState } from 'react'
import { useDesk } from '../lib/desk'
import type { WinId } from '../lib/desk'
import { Icon } from './windows/Icon'
import { WINDOWS } from './windows/WindowLayer'

const APPS: { id: WinId; label: string }[] = [
  { id: 'projects', label: 'Projects' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
  { id: 'cv', label: 'CV.pdf' },
  { id: 'thesis', label: 'Thesis' },
  { id: 'game', label: 'CommitMan.exe' },
  { id: 'terminal', label: 'Terminal' },
  { id: 'notes', label: 'Notes' },
  { id: 'readme', label: 'readme.txt' },
]

function Clock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 20000)
    return () => clearInterval(t)
  }, [])
  return <span className="font-pixel text-lg">{now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
}

/**
 * The computer in the room. Plain HTML on a flat teal desktop that fades in while the camera finishes
 * moving into the monitor, so there is nothing heavy running while you browse.
 */
export function Os() {
  const desk = useDesk()
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (desk.osVisible) ref.current?.focus({ preventScroll: true })
  }, [desk.osVisible])

  if (!desk.osMounted) return null

  return (
    <div
      ref={ref}
      role="region"
      aria-label="Berkay OS, the computer in the room"
      tabIndex={-1}
      className={`fixed inset-0 z-40 flex flex-col bg-os text-ink outline-none transition-opacity duration-300 motion-reduce:transition-none ${
        desk.osVisible ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
    >
      <div className="flex h-11 shrink-0 items-center justify-between border-b-2 border-ink bg-[#fffaf0] px-3 text-[#1b1e3a]">
        <span className="whitespace-nowrap font-pixel text-lg">● Berkay OS</span>
        <div className="flex items-center gap-2 sm:gap-3">
          <span className="max-sm:hidden"><Clock /></span>
          <button
            type="button"
            onClick={desk.toggleTheme}
            className="rounded-md border-2 border-[#1b1e3a] px-2 py-0.5 font-pixel text-base leading-tight hover:bg-[#ffd36b]"
            aria-label={desk.theme === 'dark' ? 'Switch to day theme' : 'Switch to night theme'}
          >
            {desk.theme === 'dark' ? 'Day' : 'Night'}
          </button>
          <button
            type="button"
            onClick={desk.leaveOs}
            className="rounded-md border-2 border-[#1b1e3a] bg-[#ffd36b] px-2 py-0.5 font-pixel text-base leading-tight hover:bg-[#ff7a63]"
          >
            <span className="whitespace-nowrap sm:hidden">{desk.plain ? 'Close ✕' : 'Room ✕'}</span>
            <span className="whitespace-nowrap max-sm:hidden">{desk.plain ? 'Close the computer (Esc)' : 'Back to the room (Esc)'}</span>
          </button>
        </div>
      </div>

      <div className="relative min-h-0 flex-1 overflow-auto p-4 sm:p-6">
        <ul className="grid w-full max-w-[26rem] grid-cols-3 gap-x-2 gap-y-5 sm:w-[19rem] sm:max-w-none sm:grid-cols-2 lg:w-[27rem] lg:grid-cols-3">
          {APPS.map((a) => (
            <li key={a.id}>
              <button
                type="button"
                onClick={() => desk.open(a.id)}
                className="group flex w-full flex-col items-center gap-1.5 rounded-xl p-1.5 outline-none focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#1b1e3a]"
                aria-label={`Open ${a.label}`}
              >
                <span className="grid h-16 w-16 place-items-center rounded-xl transition-transform group-hover:-translate-y-0.5 group-hover:bg-[#fffaf0]/50 motion-reduce:transition-none">
                  <Icon id={a.id} size={46} />
                </span>
                <span className="rounded bg-[#fffaf0] px-1.5 font-pixel text-[0.95rem] leading-tight text-[#1b1e3a]">{a.label}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-6 max-w-xs rounded-lg bg-[#fffaf0]/80 px-3 py-2 text-sm text-[#1b1e3a]">
          Click an icon to open it. Windows can be dragged. Esc closes the top one, then takes you back to the room.
        </p>

        <div className="mt-8 max-w-sm rounded-xl border-2 border-[#1b1e3a] bg-[#fffaf0] p-4 text-[#1b1e3a] shadow-[5px_5px_0_#1b1e3a] lg:absolute lg:bottom-16 lg:right-8 lg:mt-0">
          <p className="font-display text-2xl font-bold leading-tight">Hi, I’m Berkay.</p>
          <p className="mt-1 text-sm">Frontend and fullstack developer, open to new roles. Have a look around, or start here:</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => desk.open('projects')} className="rounded-md border-2 border-[#1b1e3a] bg-[#ffd36b] px-2.5 py-1 font-pixel text-base leading-tight hover:bg-[#ff7a63]">
              Projects
            </button>
            <button type="button" onClick={() => desk.open('cv')} className="rounded-md border-2 border-[#1b1e3a] bg-[#fffaf0] px-2.5 py-1 font-pixel text-base leading-tight hover:bg-[#ffd36b]">
              Résumé
            </button>
            <button type="button" onClick={() => desk.open('terminal')} className="rounded-md border-2 border-[#1b1e3a] bg-[#0d1021] px-2.5 py-1 font-pixel text-base leading-tight text-[#6ee7b7] hover:bg-[#1b2145]">
              Terminal
            </button>
          </div>
        </div>
      </div>

      <div className="flex h-11 shrink-0 items-center gap-2 overflow-x-auto border-t-2 border-ink bg-[#fffaf0] px-3 text-[#1b1e3a]">
        {desk.wins.length === 0 && <span className="font-pixel text-base opacity-60">no windows open</span>}
        {desk.wins.map((w) => (
          <button
            key={w.id}
            type="button"
            onClick={() => desk.focus(w.id)}
            className="shrink-0 rounded-md border-2 border-[#1b1e3a] bg-[#ffd36b] px-2 py-0.5 font-pixel text-base leading-tight"
            aria-label={`Bring ${WINDOWS[w.id].title} to the front`}
          >
            {WINDOWS[w.id].title}
          </button>
        ))}
      </div>
    </div>
  )
}
