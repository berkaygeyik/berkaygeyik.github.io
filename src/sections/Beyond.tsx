import { Section } from '../components/Section'
import { BeyondIcon } from '../components/BeyondIcons'
import type { IconName, IconTone } from '../components/BeyondIcons'
import { BEYOND } from '../lib/content'

const DOTS = ['var(--tone-yellow)', 'var(--tone-blue)', 'var(--tone-pink)', 'var(--tone-lilac)', 'var(--tone-purple)', 'var(--tone-yellow)']

export function Beyond() {
  return (
    <Section id="beyond" index="04" label="Beyond" tone="var(--tone-pink)">
      <div className="max-w-3xl">
        <h2 className="rv rv-head text-4xl sm:text-6xl">Beyond the code</h2>
        <p className="mt-4 text-lg text-muted">{BEYOND.intro}</p>
      </div>
      <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {BEYOND.cards.map((c, i) => (
          <li key={c.title} className={`card rv p-6 sm:p-7 ${c.wide ? 'sm:col-span-2 lg:col-span-3' : ''}`}>
            <div className="flex items-start justify-between gap-3">
              <p className="label flex items-center gap-2 pt-1">
                <span aria-hidden className="h-2.5 w-2.5 rounded-sm border-[1.5px] border-line" style={{ background: DOTS[(i + 1) % DOTS.length] }} />
                {c.label}
              </p>
              <div className="-mt-1 flex gap-2.5">
                {c.icons.map(([name, tone], k) => (
                  <BeyondIcon key={name} name={name as IconName} tone={tone as IconTone} tilt={k % 2 ? 4 : -4} />
                ))}
              </div>
            </div>
            <h3 className="mt-2 text-2xl">{c.title}</h3>
            {c.lead && <p className="mt-3 max-w-3xl text-lg font-medium leading-snug">{c.lead}</p>}
            <div
              className={`mt-4 text-[0.98rem] leading-relaxed ${c.wide ? 'lg:columns-2 lg:gap-8 [&>p]:mb-3 [&>p]:break-inside-avoid' : 'space-y-3'}`}
            >
              {c.text.map((t) => (
                <p key={t}>{t}</p>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </Section>
  )
}
