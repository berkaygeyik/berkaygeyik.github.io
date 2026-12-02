import { useEffect, useRef, useState } from 'react'
import type { Pins } from '../lib/cafe'

// 'failed' = the 3D code could not be loaded (for example after a new version went live), 'unsupported' = the browser would not start WebGL
type Load = 'idle' | 'ready' | 'unsupported' | 'failed'

// what the barista says when you click him (in order, then around again)
const LINES = [
  'Oat or regular?',
  'Yes, the tea really is in a teapot.',
  'I count the stock. Twice. Then once more.',
  'I write code, too. Fewer spills there.',
  'Hiring? I make a decent latte and a decent pull request.',
]
const TEA = 'Tea, in a teapot. As it should be.'

const DONE = ['One latte. A heart, as usual.', 'A rosetta, fresh from the jug.', 'A tulip. No extra charge.']

/**
 * The little café scene (three.js, loaded only when it is about to scroll into view).
 * The canvas is decoration: the same action is a real button, and the caption is announced politely.
 */
export function CafeScene() {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const brewRef = useRef<(() => void) | null>(null)
  const timers = useRef<number[]>([])
  const lineNo = useRef(0)
  const [load, setLoad] = useState<Load>('idle')
  const [pins, setPins] = useState<Pins | null>(null)
  const [bubble, setBubble] = useState('')
  const [caption, setCaption] = useState('')
  const [pouring, setPouring] = useState(false)
  const [used, setUsed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    if (!wrap || !canvas) return
    let cancelled = false
    let dispose: (() => void) | null = null
    let bubbleTimer = 0
    const say = (t: string) => {
      setBubble(t)
      window.clearTimeout(bubbleTimer)
      bubbleTimer = window.setTimeout(() => setBubble(''), 4200)
      timers.current.push(bubbleTimer)
    }

    const start = () => {
      import('../lib/cafe')
        .then(({ createCafe }) => {
          if (cancelled) return
          try {
            const cafe = createCafe(canvas, {
              onBrew: (kind, phase) => {
                if (phase === 'start') {
                  window.clearTimeout(bubbleTimer)
                  setBubble('')
                  setPouring(true)
                  setUsed(true)
                  setCaption('Pouring…')
                } else {
                  setPouring(false)
                  setCaption(DONE[kind] ?? DONE[0])
                }
              },
              onSpot: (spot) => {
                if (spot === 'barista') say(LINES[lineNo.current++ % LINES.length])
                else if (spot === 'teapot') {
                  window.clearTimeout(bubbleTimer)
                  setBubble('')
                  setCaption(TEA)
                }
                else {
                  say('Coffee chat? Gladly.')
                  timers.current.push(window.setTimeout(() => document.getElementById('contact')?.scrollIntoView(), 700))
                }
              },
              onHover: () => {},
              onLayout: setPins,
            })
            brewRef.current = cafe.brew
            dispose = () => cafe.dispose()
            setLoad('ready')
          } catch {
            setLoad('unsupported')
          }
        })
        .catch(() => !cancelled && setLoad('failed'))
    }

    // load the 3D code only when the scene is close to the screen
    const io = new IntersectionObserver(
      (e) => {
        if (e[0]?.isIntersecting) {
          io.disconnect()
          start()
        }
      },
      { rootMargin: '500px 0px' },
    )
    io.observe(wrap)

    return () => {
      cancelled = true
      io.disconnect()
      brewRef.current = null
      timers.current.forEach((t) => window.clearTimeout(t))
      timers.current = []
      dispose?.()
    }
  }, [attempt])

  const brew = () => brewRef.current?.()

  return (
    <div ref={wrapRef} className="card rv relative aspect-[5/4] w-full select-none overflow-hidden sm:aspect-[4/3] lg:aspect-[5/4]">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden />

      {load === 'idle' && <div className="absolute inset-0 grid place-items-center font-pixel text-xl text-muted">Opening the café…</div>}

      {load === 'unsupported' && (
        <div className="absolute inset-0 grid place-items-center p-6">
          <div className="max-w-xs text-center">
            <p className="font-display text-xl font-bold">The café scene needs WebGL.</p>
            <p className="mt-2 text-muted">Your browser did not start it. Sometimes a second try works. The coffee is fine, though.</p>
            <button
              type="button"
              className="btn mt-4"
              onClick={() => {
                setLoad('idle')
                setAttempt((n) => n + 1)
              }}
            >
              Try again
            </button>
          </div>
        </div>
      )}

      {load === 'failed' && (
        <div className="absolute inset-0 grid place-items-center p-6">
          <div className="max-w-xs text-center">
            <p className="font-display text-xl font-bold">The café scene did not load.</p>
            <p className="mt-2 text-muted">The page may have been updated while it was open. A reload fixes that.</p>
            <button type="button" className="btn btn-primary mt-4" onClick={() => window.location.reload()}>
              Reload the page
            </button>
          </div>
        </div>
      )}

      {load === 'ready' && pins && (
        <>
          <button
            type="button"
            onClick={brew}
            disabled={pouring}
            style={{ left: pins.cup.x, top: pins.cup.y }}
            className={`absolute -translate-x-1/2 whitespace-nowrap rounded-full border-2 border-line bg-hi px-3 py-0.5 font-pixel text-[0.95rem] leading-tight text-ink shadow-[2px_2px_0_var(--shadow-c)] enabled:hover:-translate-y-px disabled:opacity-70 max-sm:text-[0.85rem] ${used ? '' : 'nudge'}`}
          >
            {pouring ? 'Pouring…' : used ? 'Another one?' : 'Make a latte'}
          </button>
          <a
            href="#contact"
            aria-label="Book a coffee chat (goes to the contact section)"
            style={{ left: pins.jar.x, top: pins.jar.y }}
            className="absolute -translate-x-1/2 whitespace-nowrap rounded-full border-2 border-line cafe-chip px-3 py-0.5 font-pixel text-[0.95rem] leading-tight shadow-[2px_2px_0_var(--shadow-c)] hover:-translate-y-px max-sm:text-[0.85rem]"
          >
            Coffee chat?
          </a>
          {bubble && (
            <p
              aria-hidden
              style={{ left: Math.min(Math.max(pins.head.x, 104), pins.w - 104), top: pins.head.y }}
              className="pointer-events-none absolute w-max max-w-[13rem] -translate-x-1/2 -translate-y-full rounded-xl border-2 border-line cafe-chip px-3 py-1.5 text-center font-pixel text-[0.95rem] leading-snug shadow-[2px_2px_0_var(--shadow-c)] max-sm:max-w-[10.5rem] max-sm:text-[0.85rem]"
            >
              {bubble}
            </p>
          )}
        </>
      )}

      <p role="status" aria-live="polite" className="sr-only">
        {bubble || caption}
      </p>
      {caption && !pouring && load === 'ready' && (
        <p aria-hidden className="absolute inset-x-0 bottom-3 px-4 text-center font-pixel text-lg">
          <span className="rounded-lg border-2 border-line cafe-chip px-3 py-1 shadow-[2px_2px_0_var(--shadow-c)]">{caption}</span>
        </p>
      )}
    </div>
  )
}
