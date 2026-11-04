import { useEffect, useRef, useState } from 'react'
import { useDesk } from '../lib/desk'
import type { Pin, RoomAction } from '../lib/room'

type Load = 'idle' | 'ready' | 'unsupported'

const TIPS: Record<RoomAction, string> = {
  monitor: 'Step into the computer',
  frame: 'About me',
  diploma: 'My degree',
  shelf: 'My thesis',
  envelope: 'Say hello',
  neon: 'Open to work: my résumé',
  lamp: 'Switch day / night',
  cat: 'Pet the cat',
  keyboard: 'Open the terminal',
  arcade: 'Play Commit-Man',
  robot: 'Ask the robot',
  tea: 'Tea chat? Say hello',
  carotid: 'My Carotid tracking project',
}

const PIN_LABEL: Partial<Record<RoomAction, string>> = {
  monitor: 'Computer',
  frame: 'About',
  diploma: 'Degree',
  envelope: 'Contact',
  keyboard: 'Terminal',
  arcade: 'Arcade',
  shelf: 'Thesis',
  neon: 'Résumé',
  tea: 'Tea',
  carotid: 'Carotid',
}

const MEOWS = ['mrow.', 'purr…', 'hire the human.', 'feed me first.', 'open to work (the human, not me).']
const BEEPS = [
  'Hi. I’m the LLM in the room.',
  'He taught a 4B model to judge web pages.',
  'temperature = 0. Very boring, very reliable.',
  'Ask him about the thesis.',
  'No hallucinations on this site. Promise.',
]

/** Everything the room offers, also as plain buttons (used for keyboard, screen readers and the no-WebGL fallback). */
const ALL: RoomAction[] = ['monitor', 'frame', 'diploma', 'envelope', 'keyboard', 'arcade', 'neon', 'shelf', 'lamp', 'cat', 'robot', 'tea', 'carotid']

export function Room() {
  const desk = useDesk()
  const deskRef = useRef(desk)
  deskRef.current = desk
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [load, setLoad] = useState<Load>('idle')
  const [pins, setPins] = useState<Pin[]>([])
  const [tip, setTip] = useState<{ label: string; x: number; y: number } | null>(null)
  const [bubble, setBubble] = useState<{ who: 'cat' | 'robot'; text: string } | null>(null)
  const bubbleTimer = useRef<number | undefined>(undefined)
  const meow = useRef(0)
  const beep = useRef(0)
  const say = (who: 'cat' | 'robot', text: string) => {
    setBubble({ who, text })
    window.clearTimeout(bubbleTimer.current)
    bubbleTimer.current = window.setTimeout(() => setBubble(null), 2600)
  }

  const act = (a: RoomAction) => {
    const d = deskRef.current
    switch (a) {
      case 'monitor':
        d.enterOs()
        break
      case 'frame':
        d.open('about')
        break
      case 'diploma':
        d.open('about')
        break
      case 'shelf':
        d.open('thesis')
        break
      case 'envelope':
        d.open('contact')
        break
      case 'neon':
        d.open('cv')
        break
      case 'keyboard':
        d.open('terminal')
        break
      case 'arcade':
        d.open('game')
        break
      case 'tea':
        d.open('contact')
        break
      case 'carotid':
        d.open('projects')
        break
      case 'lamp':
        d.toggleTheme()
        break
      case 'cat':
        say('cat', MEOWS[meow.current++ % MEOWS.length])
        break
      case 'robot':
        say('robot', BEEPS[beep.current++ % BEEPS.length])
        break
    }
  }
  const actRef = useRef(act)
  actRef.current = act

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    let cancelled = false
    let dispose: (() => void) | null = null

    import('../lib/room')
      .then(({ createRoom }) => {
        if (cancelled) return
        try {
          const room = createRoom(canvas, {
            onAction: (a) => actRef.current(a),
            onHover: (a, x, y) => setTip(a ? { label: TIPS[a], x, y } : null),
            onLayout: setPins,
          })
          deskRef.current.zoomRef.current = { run: room.zoom }
          dispose = () => {
            deskRef.current.zoomRef.current = null
            room.dispose()
          }
          setLoad('ready')
        } catch {
          setLoad('unsupported')
        }
      })
      .catch(() => !cancelled && setLoad('unsupported'))

    return () => {
      cancelled = true
      window.clearTimeout(bubbleTimer.current)
      dispose?.()
    }
  }, [])

  const showPins = load === 'ready' && !desk.osMounted
  const speaker = bubble ? pins.find((p) => p.id === bubble.who) : undefined

  return (
    <div className="relative h-full w-full select-none">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden />

      {load === 'idle' && (
        <div className="absolute inset-0 grid place-items-center font-pixel text-xl text-muted">Setting up the room…</div>
      )}

      {load === 'unsupported' && (
        <div className="absolute inset-0 grid place-items-center p-6">
          <div className="card max-w-sm p-5 text-center">
            <p className="font-display text-xl font-bold">The 3D room needs WebGL.</p>
            <p className="mt-2 text-muted">Your browser can’t run it, but the computer inside still works.</p>
            <button type="button" className="btn btn-primary mt-4" onClick={() => desk.enterOs()}>
              Open the computer
            </button>
          </div>
        </div>
      )}

      {showPins &&
        pins
          .filter((p) => p.show)
          .map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => act(p.id)}
              aria-label={TIPS[p.id].toLowerCase().includes((PIN_LABEL[p.id] ?? '').toLowerCase()) ? TIPS[p.id] : `${PIN_LABEL[p.id]}: ${TIPS[p.id]}`}
              style={{ left: p.x, top: p.y }}
              className={`absolute -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-full border-2 border-line bg-hi px-2.5 py-0.5 font-pixel text-[0.95rem] leading-tight text-ink shadow-[2px_2px_0_var(--shadow-c)] hover:-translate-y-[calc(100%+1px)] max-sm:px-2 max-sm:text-[0.85rem] motion-reduce:transition-none ${['keyboard', 'envelope', 'arcade', 'neon', 'diploma', 'tea', 'carotid'].includes(p.id) ? 'max-sm:hidden' : ''}`}
            >
              {PIN_LABEL[p.id]}
            </button>
          ))}

      {showPins && bubble && speaker && (
        <div
          role="status"
          style={{ left: speaker.x, top: speaker.y }}
          className="retro pointer-events-none absolute -translate-x-1/2 -translate-y-full rounded-xl border-2 border-line bg-surface px-3 py-1 font-pixel text-base text-fg shadow-[2px_2px_0_var(--shadow-c)]"
        >
          {bubble.text}
        </div>
      )}

      {showPins && tip && (
        <div
          style={{ left: tip.x + 14, top: tip.y + 16 }}
          className="retro pointer-events-none absolute z-10 whitespace-nowrap rounded-lg border-2 border-line bg-surface px-2.5 py-1 text-sm font-semibold text-fg shadow-[2px_2px_0_var(--shadow-c)]"
        >
          {tip.label}
        </div>
      )}

      {/* keyboard and screen-reader access to the objects that have no visible pin */}
      <ul className="sr-only">
        {ALL.filter((a) => !PIN_LABEL[a]).map((a) => (
          <li key={a}>
            <button type="button" onClick={() => act(a)}>
              {TIPS[a]}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
