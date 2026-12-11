import { useEffect, useId, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { CAROTID_RESULTS, CAROTID_STEPS, FEATURED, MORE } from '../lib/content'
import type { Project, SmallProject } from '../lib/content'
import { SITE } from '../lib/config'
import { Shots } from '../components/Shots'
import { ThesisDetails } from '../components/ThesisDetails'
import { WinCard } from '../components/WinCard'
import { Section } from '../components/Section'

/** Small check icons for the four goals of the café site: promote, menu, stand out, professional. */
const GOAL_ICONS: ReactNode[] = [
  <path key="a" d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1zM15 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12" />,
  <path key="b" d="M5 4h14v16H5zM8 9h8M8 13h8M8 17h5" />,
  <path key="c" d="M12 3l2.6 5.6 6 .8-4.4 4.2 1.1 6L12 16.7 6.7 19.6l1.1-6L3.4 9.4l6-.8z" />,
  <path key="d" d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6zM9 12l2.2 2.2L15.5 10" />,
]

/** Each project card gets its own hue. */
const TONES: Record<string, string> = {
  cafe: 'var(--tone-pink)',
  cafeapp: 'var(--tone-yellow)',
  loyalty: 'var(--tone-yellow)',
  thesis: 'var(--tone-purple)',
  graphics: 'var(--tone-blue)',
  carotid: 'var(--tone-lilac)',
}
const GOAL_TONES = ['var(--tone-yellow)', 'var(--tone-blue)', 'var(--tone-pink)', 'var(--tone-lilac)']

function Stack({ text, tone }: { text: string; tone?: string }) {
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="Built with" style={{ '--tone': tone } as CSSProperties}>
      {text.split(', ').map((t) => (
        <li key={t} className="tag tag-tone">
          {t}
        </li>
      ))}
    </ul>
  )
}

function Status({ children }: { children: ReactNode }) {
  return (
    <span className="tag">
      <span aria-hidden className="h-2 w-2 rounded-full" style={{ background: 'var(--tone-mint)' }} />
      {children}
    </span>
  )
}

/** A drawn cover is a sketch of the idea, so say so. */
function SketchNote() {
  return <p className="mt-2 text-sm text-muted">Drawn sketch of the idea, not the real design. The design is still being worked on.</p>
}

function Note({ label, children, tone }: { label: string; children: ReactNode; tone: string }) {
  return (
    <div className="panel mt-6 border-l-[6px] p-4" style={{ borderLeftColor: tone }}>
      <p className="label">{label}</p>
      <p className="mt-1 font-medium">{children}</p>
    </div>
  )
}

function Parts({ parts, tone }: { parts: { title: string; text: string }[]; tone: string }) {
  return (
    <div>
      <p className="label">What it does</p>
      <ol className="mt-3 grid gap-2.5 sm:grid-cols-2">
        {parts.map((t, i) => (
          <li key={t.title} className="panel flex items-start gap-3 p-3">
            <span
              aria-hidden
              className="grid h-7 w-7 shrink-0 place-items-center rounded-md border-2 border-line font-mono text-sm font-bold text-[var(--bar-fg)]"
              style={{ background: tone }}
            >
              {i + 1}
            </span>
            <span className="min-w-0">
              <span className="block font-semibold leading-tight">{t.title}</span>
              <span className="mt-1 block text-sm leading-snug text-muted">{t.text}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}

function Links({ links }: { links: { label: string; href: string }[] }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
      {links.map((l, i) => (
        <a
          key={l.href}
          href={l.href}
          target="_blank"
          rel="noreferrer noopener"
          className={i === 0 ? 'btn btn-primary' : 'btn'}
        >
          {l.label}{' '}
          <span aria-hidden className="arrow">
            ↗
          </span>
        </a>
      ))}
    </div>
  )
}

function CarotidSteps() {
  return (
    <ol className="mt-5 flex flex-1 flex-col gap-3">
      {CAROTID_STEPS.map(([title, text], i) => (
        <li key={title} className="panel flex flex-1 items-center gap-4 p-4">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md border-2 border-line bg-[var(--tone-pink)] font-mono text-sm font-bold text-[var(--bar-fg)]">{i + 1}</span>
          <div>
            <p className="font-semibold leading-tight">{title}</p>
            <p className="mt-1 text-sm leading-snug text-muted">{text}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}

/** The six test runs as bars: three models, trained on the original boxes (grey) or on boxes made 10% larger (indigo). */
function CarotidChart() {
  const [metric, setMetric] = useState<0 | 1>(0)
  const names = ['Accuracy', 'Precision']
  const fmt = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(2))
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h4 className="text-lg font-bold">How the three models did (%)</h4>
        <div role="group" aria-label="Metric" className="inline-flex rounded-lg border-2 border-line bg-surface p-0.5 text-sm font-bold">
          {names.map((n, i) => (
            <button
              key={n}
              type="button"
              aria-pressed={metric === i}
              onClick={() => setMetric(i as 0 | 1)}
              className={`rounded-md px-4 py-1 transition-colors ${metric === i ? 'bg-hi text-ink' : 'text-muted hover:text-fg'}`}
            >
              {n}
            </button>
          ))}
        </div>
      </div>
      <ul className="mt-5 grid gap-6 md:grid-cols-3">
        {CAROTID_RESULTS.map((r) => (
          <li key={r.model} className="panel p-4">
            <p className="font-semibold">{r.model}</p>
            {(
              [
                ['Original boxes', r.plain[metric], 'color-mix(in srgb, var(--fg) 30%, var(--bg))'],
                ['Boxes +10%', r.expanded[metric], 'var(--accent)'],
              ] as const
            ).map(([label, v, color]) => (
              <span key={label} className="mt-3 block text-sm">
                <span className="flex justify-between">
                  <span className="text-muted">{label}</span>
                  <span className={`tabular-nums ${label === 'Boxes +10%' ? 'font-semibold' : 'text-muted'}`}>{fmt(v)}</span>
                </span>
                <span aria-hidden className="mt-1 block h-3 overflow-hidden rounded-sm border border-hairstrong bg-bg">
                  <span className="block h-full transition-[width] duration-300" style={{ width: `${v}%`, background: color }} />
                </span>
              </span>
            ))}
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-muted">
        Accuracy: how well the predicted box is formed. Precision: how much of the box covers the artery. “Boxes +10%” means the boxes were made
        10% larger for training and testing.
      </p>
    </div>
  )
}

/** A small button that opens and closes extra detail, so a card stays short until someone wants more. */
function Disclosure({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <div className="mt-6">
      <button type="button" className="btn !px-3 !py-1.5 !text-sm" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        {open ? 'Hide' : label}
        <span aria-hidden className="chev" data-open={open}>
          ▾
        </span>
      </button>
      <div id={id} className="disclose" data-open={open}>
        <div>
          <div className="pt-5">{children}</div>
        </div>
      </div>
    </div>
  )
}

/** Numbers in a text count up from zero once when they come into view (still, if motion is reduced). */
function CountText({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [shown, setShown] = useState(text)
  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return
    const zero = text.replace(/\d+(?:\.\d+)?/g, (m) => (0).toFixed(m.includes('.') ? m.split('.')[1].length : 0))
    setShown(zero)
    let raf = 0
    const io = new IntersectionObserver(
      (e) => {
        if (!e[0]?.isIntersecting) return
        io.disconnect()
        const t0 = performance.now()
        const tick = (now: number) => {
          const k = Math.min(1, (now - t0) / 1100)
          const eased = 1 - Math.pow(1 - k, 3)
          setShown(text.replace(/\d+(?:\.\d+)?/g, (m) => (parseFloat(m) * eased).toFixed(m.includes('.') ? m.split('.')[1].length : 0)))
          if (k < 1) raf = requestAnimationFrame(tick)
        }
        raf = requestAnimationFrame(tick)
      },
      { threshold: 0.6 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [text])
  return (
    <span ref={ref}>
      <span className="sr-only">{text}</span>
      <span aria-hidden className="tabular-nums">
        {shown}
      </span>
    </span>
  )
}

function Goals({ goals }: { goals: string[] }) {
  return (
    <div>
      <p className="label">What the site had to do</p>
      <ul className="mt-3 grid grid-cols-2 gap-2.5">
        {goals.map((g, gi) => (
          <li key={g} className="panel flex items-center gap-2.5 p-2.5 text-sm font-medium">
            <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border-2 border-line" style={{ background: GOAL_TONES[gi] }}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="var(--bar-fg)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                {GOAL_ICONS[gi]}
              </svg>
            </span>
            {g}
          </li>
        ))}
      </ul>
    </div>
  )
}

/** A smaller card: cover, a short text, the stack and links. The rest opens on request. */
function Compact({ p, n, as }: { p: Project | SmallProject; n: string; as?: 'li' }) {
  const tone = TONES[p.id]
  const text = p.short ?? ('description' in p ? p.description : p.line)
  const goals = 'goals' in p ? p.goals : undefined
  const parts = 'parts' in p ? p.parts : undefined
  const next = p.next
  const carotid = p.id === 'carotid'
  const hasMore = !!(goals || parts || p.outcome || p.note || next || carotid || p.short)
  const shots = p.shots?.slice(0, 1)
  return (
    <WinCard as={as} file={p.file} n={n} tone={tone} className="h-full" bodyClassName="p-5 sm:p-6">
      {/* every small card has the same cover shape, so the titles of two cards side by side line up */}
      <div className="cover-zoom relative">
        <Shots kind={p.id} shots={shots} ratio="aspect-video" />
        {p.sketch && !p.shots?.length && (
          <p className="absolute bottom-2.5 left-2.5 max-w-[calc(100%-1.25rem)] rounded-lg border border-hairstrong bg-surface px-2.5 py-1 text-xs font-semibold leading-snug text-fg">
            Drawn sketch of the idea, not the real design
          </p>
        )}
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2">
        <p className="label">{p.kind}</p>
        {p.status && <Status>{p.status}</Status>}
      </div>
      <h3 className="mt-2 text-2xl sm:text-3xl">{p.title}</h3>
      <p className="mt-3">{text}</p>
      {p.stack && (
        <div className="mt-5">
          <Stack text={p.stack} tone={tone} />
        </div>
      )}
      {p.links.length > 0 && (
        <div className="mt-6">
          <Links links={p.links} />
        </div>
      )}
      {hasMore && (
        <Disclosure label="Details">
          <div className="space-y-6">
            {p.short && <p>{'description' in p ? p.description : p.line}</p>}
            {parts && <Parts parts={parts} tone={tone} />}
            {goals && <Goals goals={goals} />}
            {p.outcome && <Note label="Result" tone={tone}>{p.outcome}</Note>}
            {p.note && <Note label={p.note.label} tone={tone}>{p.note.text}</Note>}
            {next && (
              <p className="text-sm text-muted">
                <span className="label">{carotid ? 'Still open' : 'Next'} · </span>
                {next}
              </p>
            )}
            {carotid && (
              <>
                <CarotidSteps />
                <CarotidChart />
              </>
            )}
          </div>
        </Disclosure>
      )}
    </WinCard>
  )
}

/** The two projects shown in full; everything else is a smaller card. */
const LEAD = new Set(['cafeapp', 'thesis'])

type Group = { kind: 'lead'; p: Project; n: string } | { kind: 'row'; items: { p: Project; n: string }[] }
const groups: Group[] = []
FEATURED.forEach((p, i) => {
  const n = `0${i + 1}`
  if (LEAD.has(p.id)) groups.push({ kind: 'lead', p, n })
  else {
    const last = groups[groups.length - 1]
    if (last?.kind === 'row') last.items.push({ p, n })
    else groups.push({ kind: 'row', items: [{ p, n }] })
  }
})

/** A project shown in full: cover or numbers on the left, the story on the right. */
function Lead({ p, n }: { p: Project; n: string }) {
  const tone = TONES[p.id]
  return (
    <WinCard file={p.file} n={n} tone={tone}>
      <div className={`grid gap-x-10 gap-y-8 lg:grid-cols-[1.05fr_0.95fr] ${p.facts ? 'items-stretch' : 'items-start'}`}>
        <div className={p.facts ? 'flex flex-col' : undefined}>
          {p.highlights ? (
            <ul className="grid gap-3">
              {p.highlights.map((h) => (
                <li key={h.value} className="panel p-5">
                  <span className="grad-text block whitespace-nowrap text-5xl font-bold leading-none tracking-tight"><CountText text={h.value} /></span>
                  <span className="mt-2 block max-w-xs text-sm leading-snug text-muted">{h.label}</span>
                </li>
              ))}
            </ul>
          ) : (
            <>
              <div className="cover-zoom">
                <Shots kind={p.id} shots={p.shots} ratio={p.sketch && !p.shots?.length ? (p.facts ? 'aspect-[5/6]' : 'aspect-square') : undefined} />
              </div>
              {p.sketch && !p.shots?.length && <SketchNote />}
            </>
          )}
          {p.facts && (
            <ul className="mt-auto grid grid-cols-3 gap-3 pt-6">
              {p.facts.map((f) => (
                <li key={f.value} className="panel flex flex-col p-3.5">
                  <span className="grad-text block whitespace-nowrap text-2xl font-bold leading-none tracking-tight sm:text-3xl">{f.value}</span>
                  <span className="mt-2 block text-xs leading-snug text-muted">{f.label}</span>
                </li>
              ))}
            </ul>
          )}
          {p.goals && (
            <div className="mt-6">
              <Goals goals={p.goals} />
            </div>
          )}
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <p className="label">{p.kind}</p>
            {p.status && <Status>{p.status}</Status>}
          </div>
          <h3 className="mt-3 text-3xl sm:text-4xl">{p.title}</h3>
          {p.tagline && <p className="mt-2 text-sm italic text-muted">{p.tagline}</p>}
          <p className="mt-4">{p.description}</p>
          {p.outcome && <Note label="Result" tone={tone}>{p.outcome}</Note>}
          {p.note && <Note label={p.note.label} tone={tone}>{p.note.text}</Note>}
          {p.next && (
            <p className="mt-4 text-sm text-muted">
              <span className="label">Next · </span>
              {p.next}
            </p>
          )}
          {p.stack && (
            <div className="mt-6">
              <Stack text={p.stack} tone={tone} />
            </div>
          )}
          {p.links.length > 0 && (
            <div className="mt-7">
              <Links links={p.links} />
            </div>
          )}
        </div>
      </div>

      {p.parts && (
        <div className="mt-8 border-t border-hair pt-2">
          <Disclosure label="What it does">
            <Parts parts={p.parts} tone={tone} />
          </Disclosure>
        </div>
      )}

      {p.id === 'thesis' && (
        <div className="mt-8 border-t border-hair pt-2">
          <Disclosure label="The thesis in detail">
            <ThesisDetails />
          </Disclosure>
        </div>
      )}
    </WinCard>
  )
}

export function Work() {
  return (
    <Section id="work" index="01" label="Work" band tone="var(--tone-pink)">
      <h2 className="rv rv-head text-4xl sm:text-6xl">Things I’ve built</h2>
      <p className="mt-5 max-w-2xl text-lg text-muted">
        What I am building now, what is already live, and my master’s thesis on language models.
      </p>

      <div className="mt-12 space-y-8 sm:space-y-10">
        {groups.map((g) =>
          g.kind === 'lead' ? (
            <Lead key={g.p.id} p={g.p} n={g.n} />
          ) : (
            <div key={g.items[0].p.id} className="grid items-start gap-8 sm:gap-10 lg:grid-cols-2">
              {g.items.map((it) => (
                <Compact key={it.p.id} p={it.p} n={it.n} />
              ))}
            </div>
          ),
        )}
      </div>

      <div className="mt-20 flex items-center gap-4">
        <h3 className="rounded-xl border-2 border-line bg-hi px-4 py-1.5 text-2xl text-ink shadow-soft">Also</h3>
        <span aria-hidden className="h-[3px] flex-1 rounded-full bg-line" />
        <span className="label hidden sm:block">Side projects and earlier work</span>
      </div>
      <ul className="mt-10 grid items-start gap-8 sm:gap-10 lg:grid-cols-2">
        {MORE.map((p, i) => (
          <Compact key={p.id} p={p} n={`0${FEATURED.length + i + 1}`} as="li" />
        ))}
      </ul>

      <a
        href={SITE.github}
        target="_blank"
        rel="noreferrer noopener"
        className="card lift mt-12 flex items-center gap-4 p-4 sm:p-5"
      >
        <span aria-hidden className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border-2 border-line" style={{ background: 'var(--tone-lilac)' }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--bar-fg)" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 19c-4 1.2-4-2-6-2.5M15 21v-3.4a3 3 0 0 0-.8-2.3c2.800-.3 5.800-1.400 5.800-6.200a4.800 4.800 0 0 0-1.300-3.300 4.500 4.500 0 0 0-.1-3.300s-1.100-.3-3.500 1.300a12 12 0 0 0-6.200 0C6.500 2.200 5.400 2.500 5.400 2.500a4.500 4.500 0 0 0-.1 3.300A4.800 4.800 0 0 0 4 9.100c0 4.800 3 5.900 5.800 6.200a3 3 0 0 0-.8 2.300V21" />
          </svg>
        </span>
        <span className="min-w-0 flex-1">
          <span className="label block">More code and projects</span>
          <span className="block truncate text-lg font-bold">github.com/berkaygeyik</span>
        </span>
        <span aria-hidden className="text-xl font-bold">
          ↗
        </span>
      </a>
    </Section>
  )
}
