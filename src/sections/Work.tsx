import { useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { CAROTID_RESULTS, CAROTID_STEPS, FEATURED, MORE } from '../lib/content'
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
  loyalty: 'var(--tone-mint)',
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
              className="grid h-7 w-7 shrink-0 place-items-center rounded-md border-2 border-line font-mono text-sm font-bold text-[#1b1e3a]"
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
          {l.label} ↗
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
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md border-2 border-line bg-[var(--tone-pink)] font-mono text-sm font-bold text-[#1b1e3a]">{i + 1}</span>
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
        <h5 className="text-lg font-bold">How the three models did (%)</h5>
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

export function Work() {
  return (
    <Section id="work" index="01" label="Work" band tone="var(--tone-pink)">
      <h2 className="text-4xl sm:text-6xl">Things I’ve built</h2>
      <p className="mt-5 max-w-2xl text-lg text-muted">
        A café website, a café management app I am building, and my master’s thesis on language models.
      </p>

      <div className="mt-12 space-y-8 sm:space-y-10">
        {FEATURED.map((p, i) => {
          const tone = TONES[p.id]
          return (
            <WinCard key={p.id} file={p.file} n={`0${i + 1}`} tone={tone}>
              <div className="grid items-start gap-x-10 gap-y-8 lg:grid-cols-[1.05fr_0.95fr]">
                <div>
                  {p.highlights ? (
                    <ul className="grid gap-3">
                      {p.highlights.map((h) => (
                        <li key={h.value} className="panel p-5">
                          <span className="grad-text block whitespace-nowrap text-5xl font-bold leading-none tracking-tight">{h.value}</span>
                          <span className="mt-2 block max-w-xs text-sm leading-snug text-muted">{h.label}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <>
                      <Shots kind={p.id} shots={p.shots} />
                      {p.sketch && !p.shots?.length && <SketchNote />}
                    </>
                  )}
                  {p.parts && (
                    <div className="mt-6 hidden lg:block">
                      <Parts parts={p.parts} tone={tone} />
                    </div>
                  )}
                  {p.goals && (
                    <div className="mt-6">
                      <p className="label">What the site had to do</p>
                      <ul className="mt-3 grid grid-cols-2 gap-2.5">
                        {p.goals.map((g, gi) => (
                          <li key={g} className="panel flex items-center gap-2.5 p-2.5 text-sm font-medium">
                            <span
                              aria-hidden
                              className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border-2 border-line"
                              style={{ background: GOAL_TONES[gi] }}
                            >
                              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#1b1e3a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                {GOAL_ICONS[gi]}
                              </svg>
                            </span>
                            {g}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                    <p className="label">{p.kind}</p>
                    {p.status && <Status>{p.status}</Status>}
                  </div>
                  <h3 className="mt-3 text-3xl sm:text-4xl">{p.title}</h3>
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
                <div className="mt-10 border-t border-hair pt-8 lg:hidden">
                  <Parts parts={p.parts} tone={tone} />
                </div>
              )}

              {p.id === 'thesis' && (
                <div className="mt-10 border-t border-hair pt-8">
                  <ThesisDetails />
                </div>
              )}
            </WinCard>
          )
        })}
      </div>

      <div className="mt-20 flex items-center gap-4">
        <h3 className="rounded-xl border-2 border-line bg-hi px-4 py-1.5 text-2xl text-ink shadow-[3px_3px_0_var(--shadow-c)]">Also</h3>
        <span aria-hidden className="h-[3px] flex-1 rounded-full bg-line" />
        <span className="label hidden sm:block">Side projects and earlier work</span>
      </div>
      <ul className="mt-10 space-y-8 sm:space-y-10">
        {MORE.map((p, i) => {
          const tone = TONES[p.id]
          return (
            <WinCard as="li" key={p.id} file={p.file} n={`0${FEATURED.length + i + 1}`} tone={tone}>
              <div className={`grid gap-x-10 gap-y-8 lg:grid-cols-2 ${p.id === 'carotid' ? 'items-stretch' : 'items-start'}`}>
                <div className="flex flex-col">
                  <Shots kind={p.id} shots={p.shots} ratio={p.id === 'carotid' ? 'aspect-video' : undefined} />
                  {p.sketch && !p.shots?.length && <SketchNote />}
                  {p.id === 'carotid' && <CarotidSteps />}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                    <p className="label">{p.kind}</p>
                    {p.status && <Status>{p.status}</Status>}
                  </div>
                  <h4 className="mt-3 text-3xl sm:text-4xl">{p.title}</h4>
                  <p className="mt-4">{p.line}</p>
                  {p.outcome && <Note label="Result" tone={tone}>{p.outcome}</Note>}
                  {p.note && <Note label={p.note.label} tone={tone}>{p.note.text}</Note>}
                  {p.next && (
                    <p className="mt-4 text-sm text-muted">
                      <span className="label">Still open · </span>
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
              {p.id === 'carotid' && (
                <div className="mt-10 border-t border-hair pt-8">
                  <CarotidChart />
                </div>
              )}
            </WinCard>
          )
        })}
      </ul>

      <a
        href={SITE.github}
        target="_blank"
        rel="noreferrer noopener"
        className="card lift mt-12 flex items-center gap-4 p-4 sm:p-5"
      >
        <span aria-hidden className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border-2 border-line" style={{ background: 'var(--tone-lilac)' }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#1b1e3a" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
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
