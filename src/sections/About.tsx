import type { CSSProperties } from 'react'
import { Section } from '../components/Section'
import { WinCard } from '../components/WinCard'
import { ABOUT_PARAS, ABOUT_SHORT, BACKGROUND, SKILLS } from '../lib/content'

/** One pastel per skill group (matched by name; anything else falls back to purple). */
const SKILL_TONES: Record<string, string> = {
  Programming: 'var(--tone-lilac)',
  Frontend: 'var(--tone-purple)',
  Backend: 'var(--tone-blue)',
  'AI and LLMs': 'var(--tone-pink)',
  '3D': 'var(--tone-lilac)',
  Tools: 'var(--tone-yellow)',
}
const DOTS = ['var(--tone-yellow)', 'var(--tone-blue)', 'var(--tone-pink)', 'var(--tone-lilac)', 'var(--tone-purple)', 'var(--tone-yellow)']

export function About() {
  return (
    <Section id="about" index="02" label="About" tone="var(--tone-lilac)">
      <h2 className="rv rv-head text-4xl sm:text-6xl">About me</h2>

      <div className="mt-12 grid gap-6 lg:grid-cols-[220px_1fr]">
        <WinCard as="div" file="berkay.jpg" tone="var(--tone-blue)" className="max-w-[230px] lg:max-w-none" bodyClassName="p-3">
          <figure>
            <img
              src="/images/berkay.jpg"
              alt="Portrait of Berkay Geyik"
              width={800}
              height={800}
              loading="lazy"
              decoding="async"
              className="aspect-square w-full rounded-lg border-2 border-line object-cover"
            />
            <figcaption className="label px-1 pb-1 pt-3">{ABOUT_SHORT}</figcaption>
          </figure>
        </WinCard>
        <WinCard as="div" file="about.md" tone="var(--tone-purple)" bodyClassName="space-y-5 p-6 text-lg sm:p-8">
          {ABOUT_PARAS.map((t) => (
            <p key={t}>{t}</p>
          ))}
        </WinCard>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <WinCard as="div" file="background.txt" tone="var(--tone-pink)" bodyClassName="p-6 sm:p-8">
          <ol>
            {BACKGROUND.map((b, i) => (
              <li key={b.what + b.when} className="grid grid-cols-[6.5rem_1fr] gap-4 border-b border-hair py-3.5 first:pt-0 last:border-0">
                <span className="label flex items-start gap-2 pt-1">
                  <span aria-hidden className="mt-1 h-2.5 w-2.5 shrink-0 rounded-sm border-[1.5px] border-line" style={{ background: DOTS[i % DOTS.length] }} />
                  {b.when}
                </span>
                <span>
                  <span className="block font-semibold leading-snug">{b.what}</span>
                  <span className="block text-sm text-muted">{b.where}</span>
                </span>
              </li>
            ))}
            <li className="grid grid-cols-[6.5rem_1fr] gap-4 border-t border-hair pt-3.5">
              <span className="label pl-4 pt-1">Languages</span>
              <span className="font-medium">Turkish (native) · English (C1) · German (B1)</span>
            </li>
          </ol>
        </WinCard>

        <WinCard as="div" file="skills.json" tone="var(--tone-lilac)" bodyClassName="p-6 sm:p-8">
          <dl>
            {SKILLS.map(([k, v]) => (
              <div key={k} className="border-b border-hair py-3.5 first:pt-0 last:border-0 last:pb-0">
                <dt className="label">{k}</dt>
                <dd className="mt-2 flex flex-wrap gap-1.5" style={{ '--tone': SKILL_TONES[k] ?? 'var(--tone-purple)' } as CSSProperties}>
                  {v.split(', ').map((t) => (
                    <span key={t} className="tag tag-tone">
                      {t}
                    </span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </WinCard>
      </div>
    </Section>
  )
}
