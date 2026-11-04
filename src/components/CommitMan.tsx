import { useCallback, useEffect, useRef, useState } from 'react'
import { useDesk } from '../lib/desk'
import { SITE } from '../lib/config'

/**
 * Commit-Man: a tiny maze chase, a nod to Toxic-Man (my team's 3D Pac-Man remake).
 * Eat every commit, avoid the bugs. A coffee makes the bugs scared for a few seconds.
 * Plain 2D canvas; the animation frame loop only runs while a round is on.
 */

const MAP = [
  '###############',
  '#o...........o#',
  '#.###.###.###.#',
  '#.............#',
  '#.###.#.#.###.#',
  '#.....#.#.....#',
  '###.#.....#.###',
  '#...#.....#...#',
  '###.#.....#.###',
  '#.....#.#.....#',
  '#.###.#.#.###.#',
  '#.............#',
  '#.###.###.###.#',
  '#o...........o#',
  '###############',
]
const N = MAP.length
const TILE = 24
const SIZE = N * TILE
const BEST_KEY = 'bg-commitman-best'
const LIVES = 3
const SECRET_TEXT = 'Board cleared. If you like mazes, the 3D version is Toxic-Man.'

type Dir = { x: number; y: number }
const UP: Dir = { x: 0, y: -1 }
const DOWN: Dir = { x: 0, y: 1 }
const LEFT: Dir = { x: -1, y: 0 }
const RIGHT: Dir = { x: 1, y: 0 }
const STOP: Dir = { x: 0, y: 0 }
const DIRS = [UP, LEFT, DOWN, RIGHT]

interface Ent {
  tx: number
  ty: number
  d: Dir
  p: number
  home: [number, number]
}
interface Ghost extends Ent {
  out: number // seconds until it leaves its start tile
  dead: boolean
}
type Phase = 'ready' | 'playing' | 'over' | 'won'

const wall = (x: number, y: number) => MAP[y]?.[x] === '#' || MAP[y]?.[x] === undefined
const same = (a: Dir, b: Dir) => a.x === b.x && a.y === b.y
const opposite = (a: Dir, b: Dir) => a.x === -b.x && a.y === -b.y && (a.x !== 0 || a.y !== 0)

function loadBest(): number {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0
  } catch {
    return 0
  }
}

function freshGrid(): Set<number> {
  const s = new Set<number>()
  MAP.forEach((row, y) => [...row].forEach((c, x) => (c === '.' || c === 'o') && s.add(y * N + x)))
  return s
}

export function CommitMan({ bare = false }: { bare?: boolean }) {
  const desk = useDesk()
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [phase, setPhase] = useState<Phase>('ready')
  const [score, setScore] = useState(0)
  const [lives, setLives] = useState(LIVES)
  const [best, setBest] = useState(0)

  const g = useRef({
    phase: 'ready' as Phase,
    score: 0,
    lives: LIVES,
    dots: freshGrid(),
    player: { tx: 7, ty: 11, d: STOP, p: 0, home: [7, 11] } as Ent,
    want: STOP,
    ghosts: [] as Ghost[],
    scared: 0,
    raf: 0,
    last: 0,
    t: 0,
  })

  const draw = useCallback(() => {
    const cv = canvasRef.current
    const ctx = cv?.getContext('2d')
    if (!cv || !ctx) return
    const s = g.current
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    if (cv.width !== SIZE * dpr) {
      cv.width = SIZE * dpr
      cv.height = SIZE * dpr
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.fillStyle = '#0d1021'
    ctx.fillRect(0, 0, SIZE, SIZE)

    // walls
    ctx.fillStyle = '#3b49b8'
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++)
        if (MAP[y][x] === '#') {
          ctx.beginPath()
          ctx.roundRect(x * TILE + 1, y * TILE + 1, TILE - 2, TILE - 2, 5)
          ctx.fill()
        }
    // dots and coffees
    for (const k of s.dots) {
      const x = k % N
      const y = Math.floor(k / N)
      const cx = x * TILE + TILE / 2
      const cy = y * TILE + TILE / 2
      if (MAP[y][x] === 'o') {
        const pulse = 1 + Math.sin(s.t * 6) * 0.12
        ctx.fillStyle = '#ff7a63'
        ctx.beginPath()
        ctx.arc(cx, cy, 6.5 * pulse, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = '#0d1021'
        ctx.fillRect(cx - 2.5, cy - 2.5, 5, 5)
      } else {
        ctx.fillStyle = '#ffd36b'
        ctx.fillRect(cx - 2, cy - 2, 4, 4)
      }
    }
    // player
    {
      const p = s.player
      const px = (p.tx + p.d.x * p.p) * TILE + TILE / 2
      const py = (p.ty + p.d.y * p.p) * TILE + TILE / 2
      const face = p.d === STOP ? (s.want === STOP ? 0 : Math.atan2(s.want.y, s.want.x)) : Math.atan2(p.d.y, p.d.x)
      const mouth = (Math.sin(s.t * 18) + 1) * 0.22 + 0.08
      ctx.fillStyle = '#ffc93c'
      ctx.beginPath()
      ctx.moveTo(px, py)
      ctx.arc(px, py, TILE / 2 - 2, face + mouth * Math.PI, face + (2 - mouth) * Math.PI)
      ctx.closePath()
      ctx.fill()
    }
    // bugs
    for (const gh of s.ghosts) {
      if (gh.dead) continue
      const x = (gh.tx + gh.d.x * gh.p) * TILE + TILE / 2
      const y = (gh.ty + gh.d.y * gh.p) * TILE + TILE / 2
      const scared = s.scared > 0
      const blink = scared && s.scared < 1.8 && Math.floor(s.t * 6) % 2 === 0
      const body = scared ? (blink ? '#ffffff' : '#5b8def') : '#34c38f'
      ctx.strokeStyle = body
      ctx.lineWidth = 1.6
      ctx.beginPath()
      for (const sy of [-5, 0, 5]) {
        ctx.moveTo(x - 6, y + sy)
        ctx.lineTo(x - 10.5, y + sy + (sy === 0 ? 0 : sy / 2))
        ctx.moveTo(x + 6, y + sy)
        ctx.lineTo(x + 10.5, y + sy + (sy === 0 ? 0 : sy / 2))
      }
      ctx.stroke()
      ctx.fillStyle = body
      ctx.beginPath()
      ctx.ellipse(x, y + 1, 7, 8.5, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#0d1021'
      ctx.beginPath()
      ctx.arc(x - 2.6, y - 2, 1.7, 0, Math.PI * 2)
      ctx.arc(x + 2.6, y - 2, 1.7, 0, Math.PI * 2)
      ctx.fill()
    }
  }, [])

  const reset = (full: boolean) => {
    const s = g.current
    if (full) {
      s.score = 0
      s.lives = LIVES
      s.dots = freshGrid()
    }
    s.player = { tx: 7, ty: 11, d: STOP, p: 0, home: [7, 11] }
    s.want = STOP
    s.scared = 0
    s.ghosts = [
      { tx: 7, ty: 7, d: STOP, p: 0, home: [7, 7], out: 0.6, dead: false },
      { tx: 6, ty: 7, d: STOP, p: 0, home: [6, 7], out: 4, dead: false },
      { tx: 8, ty: 7, d: STOP, p: 0, home: [8, 7], out: 8, dead: false },
    ]
  }

  const finish = useCallback(
    (won: boolean) => {
      const s = g.current
      cancelAnimationFrame(s.raf)
      s.phase = won ? 'won' : 'over'
      setPhase(s.phase)
      const b = Math.max(loadBest(), s.score)
      setBest(b)
      try {
        localStorage.setItem(BEST_KEY, String(b))
      } catch {
        /* ignore */
      }
      draw()
    },
    [draw],
  )

  const moveEnt = (e: Ent, speed: number, dt: number, pick: (e: Ent) => Dir) => {
    let left = speed * dt
    while (left > 0) {
      if (e.d === STOP) {
        const d = pick(e)
        if (same(d, STOP)) return
        e.d = d
      }
      const step = Math.min(left, 1 - e.p)
      e.p += step
      left -= step
      if (e.p >= 1 - 1e-9) {
        e.tx += e.d.x
        e.ty += e.d.y
        e.p = 0
        e.d = pick(e)
      }
    }
  }

  const tick = useCallback(
    (now: number) => {
      const s = g.current
      if (s.phase !== 'playing') return
      const dt = Math.min(0.05, (now - s.last) / 1000)
      s.last = now
      s.t += dt
      if (s.scared > 0) s.scared = Math.max(0, s.scared - dt)

      // player: take the wanted direction when it is free, otherwise keep going until a wall
      const pl = s.player
      if (pl.d !== STOP && opposite(s.want, pl.d)) {
        // turning around mid-tile: the segment's far end becomes the new start, same drawn position
        pl.tx += pl.d.x
        pl.ty += pl.d.y
        pl.p = 1 - pl.p
        pl.d = s.want
      }
      moveEnt(pl, 6.2, dt, (e) => {
        if (!same(s.want, STOP) && !wall(e.tx + s.want.x, e.ty + s.want.y)) return s.want
        if (e.d !== STOP && !wall(e.tx + e.d.x, e.ty + e.d.y)) return e.d
        return STOP
      })
      // eat what is on the tile under the player
      const here = Math.round(pl.tx + pl.d.x * pl.p) + Math.round(pl.ty + pl.d.y * pl.p) * N
      if (s.dots.has(here)) {
        const power = MAP[Math.floor(here / N)][here % N] === 'o'
        s.dots.delete(here)
        s.score += power ? 50 : 10
        if (power) s.scared = 7
        setScore(s.score)
        if (s.dots.size === 0) return finish(true)
      }

      const px = pl.tx + pl.d.x * pl.p
      const py = pl.ty + pl.d.y * pl.p
      for (const gh of s.ghosts) {
        if (gh.out > 0) {
          gh.out -= dt
          continue
        }
        if (gh.dead) {
          gh.dead = false
          gh.tx = gh.home[0]
          gh.ty = gh.home[1]
          gh.d = STOP
          gh.p = 0
          gh.out = 2
          continue
        }
        const scared = s.scared > 0
        moveEnt(gh, scared ? 3 : 4.2, dt, (e) => {
          const opts = DIRS.filter((d) => !wall(e.tx + d.x, e.ty + d.y))
          const fwd = opts.filter((d) => !opposite(d, e.d))
          const list = fwd.length ? fwd : opts
          if (!list.length) return STOP
          if (Math.random() < 0.25) return list[Math.floor(Math.random() * list.length)]
          const target = [pl.tx, pl.ty]
          const score = (d: Dir) => Math.hypot(e.tx + d.x - target[0], e.ty + d.y - target[1])
          return list.reduce((a, b) => ((scared ? score(b) > score(a) : score(b) < score(a)) ? b : a))
        })
        const gx = gh.tx + gh.d.x * gh.p
        const gy = gh.ty + gh.d.y * gh.p
        if (Math.hypot(gx - px, gy - py) < 0.65) {
          if (scared) {
            gh.dead = true
            s.score += 200
            setScore(s.score)
          } else {
            s.lives -= 1
            setLives(s.lives)
            if (s.lives <= 0) return finish(false)
            reset(false)
            s.last = now
            break
          }
        }
      }
      draw()
      s.raf = requestAnimationFrame(tick)
    },
    [draw, finish],
  )

  const start = () => {
    const s = g.current
    cancelAnimationFrame(s.raf)
    reset(true)
    s.phase = 'playing'
    setPhase('playing')
    setScore(0)
    setLives(LIVES)
    s.last = performance.now()
    s.raf = requestAnimationFrame(tick)
    window.setTimeout(() => wrapRef.current?.focus({ preventScroll: true }), 0)
  }

  useEffect(() => {
    setBest(loadBest())
    reset(true)
    draw()
    const s = g.current
    return () => cancelAnimationFrame(s.raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draw])

  const steer = (d: Dir) => {
    g.current.want = d
  }
  const onKeyDown = (e: React.KeyboardEvent) => {
    const map: Record<string, Dir> = {
      ArrowUp: UP, w: UP, W: UP,
      ArrowDown: DOWN, s: DOWN, S: DOWN,
      ArrowLeft: LEFT, a: LEFT, A: LEFT,
      ArrowRight: RIGHT, d: RIGHT, D: RIGHT,
    }
    const d = map[e.key]
    if (d) {
      e.preventDefault()
      steer(d)
    }
  }

  // swipe on touch screens
  const touch = useRef<[number, number] | null>(null)
  const onTouchStart = (e: React.TouchEvent) => {
    touch.current = [e.touches[0].clientX, e.touches[0].clientY]
  }
  const onTouchMove = (e: React.TouchEvent) => {
    if (!touch.current) return
    const dx = e.touches[0].clientX - touch.current[0]
    const dy = e.touches[0].clientY - touch.current[1]
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return
    steer(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? RIGHT : LEFT) : dy > 0 ? DOWN : UP)
    touch.current = [e.touches[0].clientX, e.touches[0].clientY]
  }

  const padBtn = 'grid h-11 w-11 place-items-center rounded-lg border-2 border-line bg-surface text-lg font-bold active:translate-y-px'

  return (
    <div className={bare ? '' : 'card overflow-hidden'}>
      <div className="flex items-center justify-between border-b-2 border-line bg-surface px-4 py-2 font-pixel text-lg leading-none">
        <span>SCORE {score}</span>
        <span className="flex items-center gap-1.5" aria-label={`${lives} of ${LIVES} lives left`}>
          LIVES
          {Array.from({ length: LIVES }, (_, i) => (
            <span key={i} aria-hidden className={`h-3.5 w-3.5 rounded-full border-2 border-line ${i < lives ? 'bg-[#ffc93c]' : 'bg-transparent'}`} />
          ))}
        </span>
        <span>BEST {best}</span>
      </div>

      <div
        ref={wrapRef}
        tabIndex={-1}
        onKeyDown={onKeyDown}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        className="screen relative select-none p-3 outline-none"
        style={{ touchAction: 'none' }}
        role="group"
        aria-label="Commit-Man. Steer with the arrow keys or WASD."
      >
        <canvas ref={canvasRef} aria-hidden className="mx-auto block rounded-lg" style={{ width: SIZE, maxWidth: '100%', aspectRatio: '1 / 1' }} />

        {phase !== 'playing' && (
          <div className="absolute inset-3 grid place-items-center rounded-lg border-2 border-line bg-surface/95 p-5 text-center text-fg">
            {phase === 'ready' ? (
              <div>
                <p className="font-pixel text-2xl leading-tight">Commit-Man</p>
                <p className="mt-2 text-sm text-muted">
                  Eat every commit and dodge the bugs. A coffee makes them scared for a few seconds. Steer with the arrow keys or
                  WASD, or swipe.
                </p>
                <button type="button" onClick={start} className="btn btn-primary mt-4 !text-base">
                  Start
                </button>
              </div>
            ) : (
              <div>
                <p className="font-pixel text-2xl leading-tight">{phase === 'won' ? 'Board cleared' : 'Bugs won this round'}</p>
                <p className="mt-1 text-sm text-muted">Score {score}</p>
                {phase === 'won' ? (
                  <p className="mt-2 text-sm">
                    {SECRET_TEXT}{' '}
                    <a className="link" href={SITE.toxicMan} target="_blank" rel="noreferrer noopener">
                      Play it ↗
                    </a>
                    {' · '}
                    <button type="button" className="link" onClick={() => desk.open('contact')}>
                      Say hello
                    </button>
                  </p>
                ) : (
                  <p className="mt-2 text-sm text-muted">Clear the whole board for a small surprise.</p>
                )}
                <button type="button" onClick={start} className="btn btn-primary mt-4 !text-base">
                  Play again
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="hidden justify-center gap-1.5 border-t-2 border-line bg-surface p-2 pointer-coarse:flex" aria-hidden>
        <button type="button" className={padBtn} onPointerDown={() => steer(LEFT)} tabIndex={-1}>←</button>
        <button type="button" className={padBtn} onPointerDown={() => steer(UP)} tabIndex={-1}>↑</button>
        <button type="button" className={padBtn} onPointerDown={() => steer(DOWN)} tabIndex={-1}>↓</button>
        <button type="button" className={padBtn} onPointerDown={() => steer(RIGHT)} tabIndex={-1}>→</button>
      </div>

      <p className="sr-only" aria-live="polite">
        {phase === 'over' ? `Game over. Score ${score}.` : phase === 'won' ? `Board cleared. Score ${score}.` : ''}
      </p>
    </div>
  )
}
