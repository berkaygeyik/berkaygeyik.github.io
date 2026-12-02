import { THESIS } from '../lib/content'

const OWN = 'var(--accent)'
const LIT = 'color-mix(in srgb, var(--muted) 45%, transparent)'
const SERIES = [
  'color-mix(in srgb, var(--fg) 18%, var(--bg))',
  'color-mix(in srgb, var(--fg) 38%, var(--bg))',
  'color-mix(in srgb, var(--fg) 62%, var(--bg))',
  'var(--accent)',
]

function Bar({ value, max = 1, color }: { value: number; max?: number; color: string }) {
  return (
    <span aria-hidden className="block h-3 w-full overflow-hidden rounded-sm border border-hairstrong bg-bg">
      <span className="block h-full" style={{ width: `${Math.max(2, (value / max) * 100)}%`, background: color }} />
    </span>
  )
}

function Legend({ items }: { items: [string, string][] }) {
  return (
    <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
      {items.map(([label, color]) => (
        <li key={label} className="flex items-center gap-1.5">
          <span aria-hidden className="h-3 w-3 rounded-sm border border-hairstrong" style={{ background: color }} />
          {label}
        </li>
      ))}
    </ul>
  )
}

function Pipeline() {
  return (
    <ol className="mt-4 grid gap-3 sm:grid-cols-5">
      {THESIS.pipeline.map(([title, text], i) => (
        <li key={title} className="panel p-4">
          <span className="grid h-6 w-6 place-items-center rounded-md border-2 border-line bg-[var(--tone-purple)] font-mono text-xs font-bold text-[var(--bar-fg)]">{i + 1}</span>
          <p className="mt-3 font-semibold leading-tight">{title}</p>
          <p className="mt-1 text-sm leading-snug text-muted">{text}</p>
        </li>
      ))}
    </ol>
  )
}

function F1Chart() {
  return (
    <div className="panel p-5">
      <h5 className="font-semibold">F1 on the benchmark</h5>
      <ul className="mt-3 space-y-2.5">
        {THESIS.models.map((m) => (
          <li key={m.name} className="grid grid-cols-[8.5rem_1fr_2.5rem] items-center gap-3 text-sm">
            <span className={m.own ? 'font-semibold' : 'text-muted'}>
              {m.name}
              {m.note && <span className="block text-xs font-normal text-muted">{m.note}</span>}
            </span>
            <Bar value={m.f1} color={m.own ? OWN : LIT} />
            <span className="text-right tabular-nums">{m.f1.toFixed(2)}</span>
          </li>
        ))}
      </ul>
      <Legend
        items={[
          ['Language models I ran', OWN],
          ['Methods from the literature', LIT],
        ]}
      />
    </div>
  )
}

function Trimming() {
  return (
    <div className="panel p-5">
      <h5 className="font-semibold">Raw HTML vs trimmed HTML (Qwen3 4B)</h5>
      <ul className="mt-3 space-y-3.5">
        {THESIS.trimming.map((t) => (
          <li key={t.metric} className="text-sm">
            <span className="font-semibold">{t.metric}</span>
            <span className="mt-1 grid grid-cols-[1fr_2.5rem] items-center gap-3">
              <Bar value={t.raw} color={LIT} />
              <span className="text-right tabular-nums text-muted">{t.raw.toFixed(2)}</span>
            </span>
            <span className="mt-1 grid grid-cols-[1fr_2.5rem] items-center gap-3">
              <Bar value={t.trimmed} color={OWN} />
              <span className="text-right font-semibold tabular-nums">{t.trimmed.toFixed(2)}</span>
            </span>
          </li>
        ))}
      </ul>
      <Legend
        items={[
          ['Raw HTML', LIT],
          ['Trimmed (my method)', OWN],
        ]}
      />
    </div>
  )
}

function Coverage() {
  return (
    <div className="panel p-5">
      <h5 className="font-semibold">Line coverage in 30-minute crawls (%)</h5>
      <ul className="mt-3 grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
        {THESIS.coverage.map((c) => (
          <li key={c.app} className="text-sm">
            <span className="font-semibold">{c.app}</span>
            <span aria-hidden className="mt-1.5 block space-y-1">
              {c.v.map((v, i) => (
                <span key={i} className="grid grid-cols-[1fr_2.6rem] items-center gap-2">
                  <Bar value={v} max={100} color={SERIES[i]} />
                  <span className={`text-right text-xs tabular-nums ${i === 3 ? 'font-semibold' : 'text-muted'}`}>{v.toFixed(0)}</span>
                </span>
              ))}
            </span>
            <span className="sr-only">
              {c.v.map((v, i) => `${THESIS.coverageSeries[i]} ${v}%`).join(', ')}
            </span>
          </li>
        ))}
      </ul>
      <Legend items={THESIS.coverageSeries.map((s, i) => [s, SERIES[i]] as [string, string])} />
      <p className="mt-2 text-sm text-muted">DimeShift and Pagekit are left out: my crawler got stuck on their first page.</p>
    </div>
  )
}

/** The thesis in more depth. `compact` is used inside the small window on the computer (text only). */
export function ThesisDetails({ compact = false }: { compact?: boolean }) {
  const h = compact ? 'mt-4 text-lg font-bold' : 'mt-10 text-xl font-bold first:mt-0'
  const t = compact ? 'text-[0.95rem]' : ''
  return (
    <div className={t}>
      <h4 className={h}>The problem</h4>
      <p className="mt-1">{THESIS.problem}</p>

      <h4 className={h}>What I built</h4>
      {!compact && <Pipeline />}
      <ul className="mt-3 list-disc space-y-1.5 pl-5">
        {THESIS.approach.map((a) => (
          <li key={a}>{a}</li>
        ))}
      </ul>

      <h4 className={h}>What came out</h4>
      <p className="mt-1 text-sm text-muted">{THESIS.benchmark}</p>
      {!compact && (
        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          <F1Chart />
          <Trimming />
        </div>
      )}
      {!compact && (
        <div className="mt-4">
          <Coverage />
        </div>
      )}
      {compact && (
        <dl className="mt-2 divide-y divide-line border-y-2 border-line">
          {THESIS.results.map(([k, v]) => (
            <div key={k} className="grid gap-x-4 gap-y-0.5 py-2 sm:grid-cols-[7rem_1fr]">
              <dt className="font-semibold">{k}</dt>
              <dd className="text-muted">{v}</dd>
            </div>
          ))}
        </dl>
      )}

      <h4 className={h}>Where it falls short</h4>
      <p className="mt-1">{THESIS.limits}</p>
    </div>
  )
}
