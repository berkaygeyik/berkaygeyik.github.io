import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import type { Cover } from '../lib/content'

/** Flat, original illustrations used as project covers until real screenshots exist. */

// The two drawn sketches of in-development products loop a short story while they are on screen:
// each number is how long (ms) the step lasts. Without motion (or scripts) they stay as one finished picture.
const LIVE: Partial<Record<Cover, number[]>> = {
  cafeapp: [700, 1900, 1900, 1900, 1500],
  loyalty: [700, 1900, 1500, 1500, 1500],
}

export function CoverArt({ kind }: { kind: Cover }) {
  const ref = useRef<SVGSVGElement>(null)
  const [phase, setPhase] = useState<number | null>(null)
  useEffect(() => {
    const el = ref.current
    const times = LIVE[kind]
    if (!el || !times) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return
    let timer = 0
    let p = 0
    let on = false
    const tick = () => {
      setPhase(p)
      timer = window.setTimeout(() => {
        p = (p + 1) % times.length
        tick()
      }, times[p])
    }
    const io = new IntersectionObserver(
      (e) => {
        const seen = e[0]?.isIntersecting
        if (seen && !on) {
          on = true
          p = 0
          tick()
        } else if (!seen && on) {
          on = false
          window.clearTimeout(timer)
        }
      },
      { threshold: 0.35 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      window.clearTimeout(timer)
    }
  }, [kind])
  return (
    <svg
      ref={ref}
      viewBox="0 0 400 260"
      className={`h-full w-full ${phase !== null ? 'cover-live' : ''}`}
      data-phase={phase ?? undefined}
      role="img"
      aria-hidden
      preserveAspectRatio="xMidYMid meet"
    >
      {kind === 'cafe' && <Cafe />}
      {kind === 'cafeapp' && <CafeApp />}
      {kind === 'loyalty' && <Loyalty />}
      {kind === 'thesis' && <Thesis />}
      {kind === 'carotid' && <Carotid />}
      {kind === 'graphics' && <Graphics />}
    </svg>
  )
}

const step = (i: number) => ({ '--i': i }) as CSSProperties

function Cafe() {
  return (
    <>
      <rect x="-600" y="-600" width="1600" height="1460" className="fill-hi" />
      <rect x="40" y="30" width="320" height="200" rx="12" className="fill-surface stroke-line" strokeWidth="3" />
      <path d="M40 42a12 12 0 0 1 12-12h296a12 12 0 0 1 12 12v22H40Z" className="fill-bg stroke-line" strokeWidth="3" />
      <circle cx="60" cy="47" r="5" className="fill-accent" />
      <circle cx="78" cy="47" r="5" className="fill-hi stroke-line" strokeWidth={2} />
      <rect x="56" y="80" width="288" height="70" rx="8" className="fill-accent" />
      <rect x="72" y="96" width="120" height="12" rx="6" className="fill-surface" />
      <rect x="72" y="118" width="80" height="8" rx="4" className="fill-surface" opacity="0.7" />
      <path d="M262 136h44v-8a22 22 0 0 0-44 0Z" className="fill-surface" />
      <rect x="56" y="164" width="88" height="52" rx="8" className="fill-bg" />
      <rect x="156" y="164" width="88" height="52" rx="8" className="fill-bg" />
      <rect x="256" y="164" width="88" height="52" rx="8" className="fill-bg" />
      <rect x="66" y="176" width="48" height="7" rx="3.5" className="fill-line" />
      <rect x="166" y="176" width="48" height="7" rx="3.5" className="fill-line" />
      <rect x="266" y="176" width="48" height="7" rx="3.5" className="fill-line" />
    </>
  )
}

function CafeApp() {
  // a drawn sketch: a plan table, with a rule-check popover over it
  const cells = ['a', 'b', '', 'a', '', '', 'a', 'w', '', 'b', 'b', '', 'a', '', 'a', '', 'a', '', 'b', '']
  return (
    <>
      <rect x="-600" y="-600" width="1600" height="1460" fill="var(--surface-2)" />
      <rect x="40" y="28" width="320" height="204" rx="12" className="fill-surface stroke-line" strokeWidth="3" />
      <path d="M40 40a12 12 0 0 1 12-12h296a12 12 0 0 1 12 12v22H40Z" className="fill-bg stroke-line" strokeWidth="3" />
      <circle cx="60" cy="45" r="5" className="fill-accent" />
      <circle cx="78" cy="45" r="5" className="fill-hi stroke-line" strokeWidth={2} />
      <rect x="52" y="76" width="54" height="144" rx="8" className="fill-bg" />
      <rect x="60" y="88" width="34" height="7" rx="3.5" className="fill-accent" />
      <rect x="60" y="106" width="30" height="6" rx="3" className="fill-line" />
      <rect x="60" y="122" width="34" height="6" rx="3" className="fill-line" />
      <rect x="60" y="138" width="26" height="6" rx="3" className="fill-line" />
      {[0, 1, 2, 3, 4].map((c) => (
        <rect key={c} x={120 + c * 40} y="74" width="28" height="5" rx="2.5" className="fill-line" opacity="0.5" />
      ))}
      {cells.map((k, i) => {
        const c = i % 5
        const r = Math.floor(i / 5)
        const x = 116 + c * 40
        const y = 88 + r * 34
        if (k === 'w')
          return (
            <g key={i}>
              <rect x={x} y={y} width="34" height="26" rx="5" className="a-item cv-cell cv-wcell fill-hi stroke-accent" style={step(i)} strokeWidth="2.5" strokeDasharray="4 3" />
              <rect x={x} y={y} width="34" height="26" rx="5" className="a-item cv-fix fill-accent" />
            </g>
          )
        if (!k) return <rect key={i} x={x} y={y} width="34" height="26" rx="5" className="fill-bg" />
        return <rect key={i} x={x} y={y} width="34" height="26" rx="5" className={`a-item cv-cell ${k === 'a' ? 'fill-accent' : 'fill-line'}`} style={step(i)} />
      })}
      <g className="a-item cv-pop">
        <rect x="244" y="156" width="136" height="70" rx="10" className="fill-line" />
        <rect x="238" y="150" width="136" height="70" rx="10" className="fill-surface stroke-line" strokeWidth="3" />
        <circle cx="254" cy="168" r="8" className="fill-accent" />
        <path d="M250 168l3 3 6-6" fill="none" className="stroke-surface" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="270" y="163" width="86" height="7" rx="3.5" className="fill-line" />
        <rect x="270" y="174" width="56" height="6" rx="3" className="fill-bg" />
        <g className="cv-warn">
          <path d="M246 206l8-14 8 14Z" className="fill-hi stroke-line" strokeWidth="2" strokeLinejoin="round" />
          <rect x="270" y="194" width="80" height="7" rx="3.5" className="fill-line" />
          <rect x="270" y="205" width="48" height="6" rx="3" className="fill-bg" />
        </g>
        <g className="cv-ok2">
          <circle cx="254" cy="199" r="8" className="fill-accent" />
          <path d="M250 199l3 3 6-6" fill="none" className="stroke-surface" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="270" y="194" width="66" height="7" rx="3.5" className="fill-line" />
          <rect x="270" y="205" width="40" height="6" rx="3" className="fill-bg" />
        </g>
      </g>
      <g className="cv-cur">
        <path d="M0 0v17l4.6-4 3 7 3.2-1.4-3-6.8H14Z" className="fill-line stroke-surface" strokeWidth="1.6" strokeLinejoin="round" />
      </g>
    </>
  )
}

function Loyalty() {
  // a drawn sketch: a phone with a stamp card, and a scan code that leads to it
  const qr = ['111010111', '101011101', '111011111', '010110010', '101001101', '011101010', '111010101', '101111011', '111001101']
  return (
    <>
      <rect x="-600" y="-600" width="1600" height="1460" className="fill-hi" />
      <rect x="112" y="20" width="124" height="220" rx="18" className="fill-surface stroke-line" strokeWidth="3" />
      <rect x="154" y="29" width="40" height="6" rx="3" className="fill-bg" />
      <rect x="124" y="48" width="100" height="84" rx="10" className="fill-accent" />
      <rect x="134" y="58" width="52" height="7" rx="3.5" className="fill-surface" />
      {[0, 1, 2, 3].map((c) =>
        [0, 1].map((r) => {
          const idx = r * 4 + c
          const cx = 140 + c * 22
          const cy = 90 + r * 24
          return (
            <g key={`${c}-${r}`}>
              {idx < 6 ? (
                <circle cx={cx} cy={cy} r="9" fill="none" className="cv-slot stroke-surface" strokeWidth="2" strokeDasharray="3 3" />
              ) : (
                <circle cx={cx} cy={cy} r="9" fill="none" className={`${idx === 6 ? 'cv-slot7 ' : ''}stroke-surface`} strokeWidth="2" strokeDasharray="3 3" opacity="0.7" />
              )}
              {idx < 6 && <circle cx={cx} cy={cy} r="9" className="a-item cv-stamp fill-surface" style={step(idx)} />}
              {idx === 6 && (
                <>
                  <circle cx={cx} cy={cy} r="9" className="a-item cv-stamp7 fill-surface" />
                  <circle cx={cx} cy={cy} r="9" fill="none" className="a-item cv-ring stroke-surface" strokeWidth="2" />
                </>
              )}
            </g>
          )
        }),
      )}
      <rect x="124" y="146" width="100" height="8" rx="4" className="fill-bg" />
      <rect x="124" y="162" width="70" height="8" rx="4" className="fill-bg" />
      <rect x="124" y="188" width="100" height="36" rx="10" className="fill-bg" />
      <rect x="136" y="202" width="60" height="7" rx="3.5" className="fill-line" />
      <g className="a-item cv-qr">
      <rect x="262" y="64" width="104" height="124" rx="10" className="fill-line" transform="translate(5 5)" />
      <rect x="262" y="64" width="104" height="124" rx="10" className="fill-surface stroke-line" strokeWidth="3" />
      {qr.map((row, r) =>
        row.split('').map((v, c) =>
          v === '1' ? <rect key={`${r}-${c}`} x={281 + c * 7} y={76 + r * 7} width="7" height="7" className="fill-line" /> : null,
        ),
      )}
      <rect x="281" y="150" width="66" height="7" rx="3.5" className="fill-line" />
      <rect x="281" y="163" width="40" height="6" rx="3" className="fill-bg" />
      </g>
      <rect x="279" y="76" width="63" height="3" rx="1.5" className="a-item a-scan fill-accent" />
      <path d="M260 118C250 118 246 108 238 100" fill="none" className="cv-qr stroke-accent" strokeWidth="3" strokeLinecap="round" strokeDasharray="5 5" />
    </>
  )
}

function Thesis() {
  const Page = ({ x }: { x: number }) => (
    <g transform={`translate(${x} 50)`}>
      <rect width="110" height="150" rx="10" className="fill-surface stroke-line" strokeWidth="3" />
      <rect x="12" y="14" width="86" height="12" rx="4" className="fill-bg" />
      <rect x="12" y="36" width="40" height="44" rx="5" className="fill-hi" />
      <rect x="60" y="36" width="38" height="8" rx="3" className="fill-line" />
      <rect x="60" y="52" width="28" height="6" rx="3" className="fill-bg" />
      <rect x="12" y="92" width="86" height="6" rx="3" className="fill-bg" />
      <rect x="12" y="106" width="64" height="6" rx="3" className="fill-bg" />
      <rect x="12" y="124" width="48" height="16" rx="6" className="fill-accent" />
    </g>
  )
  return (
    <>
      <rect x="-600" y="-600" width="1600" height="1460" className="fill-accent" />
      <Page x={44} />
      <Page x={246} />
      <path d="M160 125H240" className="stroke-line" strokeWidth="3" strokeDasharray="7 6" fill="none" />
      <circle cx="200" cy="125" r="22" className="fill-surface stroke-line" strokeWidth="3" />
      <text x="200" y="135" textAnchor="middle" fontSize="28" className="fill-fg" fontFamily="var(--font-sans)">
        ≈
      </text>
    </>
  )
}

function Carotid() {
  return (
    <>
      <rect x="-600" y="-600" width="1600" height="1460" className="fill-ink" />
      <path d="M200 14 L40 246 H360 Z" fill="none" stroke="#f3ecdc" strokeOpacity="0.35" strokeWidth="2" />
      <path d="M30 128c60-34 110 24 170-6s110-24 170-6" fill="none" stroke="#f3ecdc" strokeWidth="3" />
      <path d="M30 156c60-34 110 24 170-6s110-24 170-6" fill="none" stroke="#f3ecdc" strokeWidth="3" />
      <g transform="translate(120 84)" fill="none" stroke="#ffc93c" strokeWidth="4" strokeLinecap="square">
        <path d="M0 16V0h16M70 0h16v16M86 62v16H70M16 78H0V62" />
      </g>
    </>
  )
}

function Graphics() {
  const pts: [number, number, number][] = [
    [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1],
  ]
  const rot = ([x, y, z]: [number, number, number]) => {
    const ay = 0.6
    const ax = 0.5
    const x1 = x * Math.cos(ay) + z * Math.sin(ay)
    const z1 = -x * Math.sin(ay) + z * Math.cos(ay)
    const y1 = y * Math.cos(ax) - z1 * Math.sin(ax)
    return [200 + x1 * 56, 130 + y1 * 56] as const
  }
  const edges = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]]
  const P = pts.map(rot)
  return (
    <>
      <rect x="-600" y="-600" width="1600" height="1460" className="fill-screen" />
      {edges.map(([a, b], i) => (
        <line key={i} x1={P[a][0]} y1={P[a][1]} x2={P[b][0]} y2={P[b][1]} className="stroke-line" strokeWidth="3" strokeLinecap="round" />
      ))}
      {P.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="5" className="fill-hi stroke-line" strokeWidth="2" />
      ))}
    </>
  )
}
