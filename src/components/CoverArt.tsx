import type { Cover } from '../lib/content'

/** Flat, original illustrations used as project covers until real screenshots exist. */
export function CoverArt({ kind }: { kind: Cover }) {
  return (
    <svg viewBox="0 0 400 260" className="h-full w-full" role="img" aria-hidden preserveAspectRatio="xMidYMid meet">
      {kind === 'cafe' && <Cafe />}
      {kind === 'scheduler' && <Scheduler />}
      {kind === 'thesis' && <Thesis />}
      {kind === 'carotid' && <Carotid />}
      {kind === 'graphics' && <Graphics />}
    </svg>
  )
}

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

function Scheduler() {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const filled: Record<string, 'a' | 'b'> = { '0-0': 'a', '1-0': 'b', '3-0': 'a', '5-0': 'b', '2-1': 'a', '6-1': 'a', '4-2': 'b', '0-3': 'b', '3-3': 'a' }
  return (
    <>
      <rect x="-600" y="-600" width="1600" height="1460" fill="var(--surface-2)" />
      <rect x="22" y="24" width="356" height="212" rx="6" fill="var(--bg)" stroke="var(--hair-strong)" strokeWidth="1.5" />
      {days.map((d, i) => (
        <text key={d} x={36 + i * 48} y="52" fontSize="10" fill="var(--muted)" fontFamily="var(--font-mono)">
          {d}
        </text>
      ))}
      {Array.from({ length: 4 }).map((_, r) =>
        days.map((_, c) => {
          const f = filled[`${c}-${r}`]
          return (
            <rect
              key={`${r}-${c}`}
              x={32 + c * 48}
              y={62 + r * 42}
              width="42"
              height="36"
              rx="3"
              fill={f === 'a' ? 'var(--accent)' : f === 'b' ? 'var(--fg)' : 'var(--surface-2)'}
            />
          )
        }),
      )}
      <rect x="176" y="146" width="42" height="36" rx="3" fill="none" stroke="var(--accent)" strokeWidth="1.5" strokeDasharray="4 3" />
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
