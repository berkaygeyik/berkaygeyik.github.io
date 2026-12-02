import { useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { SITE } from '../lib/config'
import { useDesk } from '../lib/desk'
import { WinCard } from '../components/WinCard'
import { SectionIcon } from '../components/SectionIcon'

const mail = (subject: string) => `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}`

/** Each button opens the email app with a matching subject line. */
const TOPICS = [
  { label: 'A job', subject: 'Job opportunity' },
  { label: 'An LLM project', subject: 'LLM project' },
  { label: 'Just hello', subject: 'Hello Berkay' },
]

const FACTS: [string, string][] = [
  ['var(--tone-yellow)', 'Open to frontend and fullstack roles'],
  ['var(--tone-pink)', 'Based in Munich, remote or other places are fine'],
  ['var(--tone-lilac)', 'Turkish, English and German'],
]

export function Contact() {
  const [copied, setCopied] = useState(false)
  const desk = useDesk()

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(SITE.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.location.href = `mailto:${SITE.email}`
    }
  }

  const rows: { label: string; value: string; href: string; ext: boolean; tone: string; icon: ReactNode }[] = [
    {
      label: 'GitHub',
      value: 'berkaygeyik',
      href: SITE.github,
      ext: true,
      tone: 'var(--tone-lilac)',
      icon: <path d="M9 19c-4 1.2-4-2-6-2.5M15 21v-3.4a3 3 0 0 0-.8-2.3c2.800-.3 5.800-1.400 5.800-6.200a4.800 4.800 0 0 0-1.300-3.300 4.500 4.500 0 0 0-.1-3.300s-1.100-.3-3.500 1.300a12 12 0 0 0-6.200 0C6.500 2.200 5.400 2.500 5.400 2.500a4.500 4.500 0 0 0-.1 3.300A4.800 4.800 0 0 0 4 9.100c0 4.800 3 5.900 5.800 6.200a3 3 0 0 0-.8 2.300V21" />,
    },
    {
      label: 'LinkedIn',
      value: 'berkay-geyik',
      href: SITE.linkedin,
      ext: true,
      tone: 'var(--tone-blue)',
      icon: <path d="M4 9h3.500v11H4zM5.800 4a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM10 9h3.300v1.600c.6-1.100 1.900-1.900 3.700-1.900 3.400 0 4 2.200 4 5.100V20h-3.500v-5.300c0-1.300 0-2.800-1.800-2.800s-2.100 1.300-2.100 2.700V20H10z" />,
    },
    {
      label: 'Résumé',
      value: 'English (PDF)',
      href: SITE.cvEn,
      ext: false,
      tone: 'var(--tone-pink)',
      icon: <path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6" />,
    },
    {
      label: 'Lebenslauf',
      value: 'Deutsch (PDF)',
      href: SITE.cvDe,
      ext: false,
      tone: 'var(--tone-yellow)',
      icon: <path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6" />,
    },
  ]

  return (
    <section id="contact" className="relative">
      <SectionIcon id="contact" />
      <div className="relative mx-auto max-w-[1120px] px-5 pb-16 pt-20 sm:px-8 lg:pb-28 lg:pt-28">
        <WinCard as="div" file="hello.txt" tone="var(--tone-pink)" bodyClassName="p-6 sm:p-10 lg:p-12">
          <div className="grid gap-10 lg:grid-cols-[1.05fr_1fr] lg:items-center">
            <div>
              <h2 className="text-5xl sm:text-7xl">
                Say <span className="mark mark-draw">hello</span>.
              </h2>
              <p className="mt-5 max-w-xl text-lg text-muted">
                Email is the best way to reach me, whether it’s a job, a project or just a question.
              </p>
              <a
                href={mail('Hello Berkay')}
                className="link mt-8 inline-block max-w-full break-words text-2xl font-bold tracking-tight sm:text-3xl"
              >
                {SITE.email}
              </a>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a href={mail('Hello Berkay')} className="btn btn-primary">
                  Write me an email
                </a>
                <button type="button" onClick={copy} className="btn" aria-live="polite">
                  {copied ? (
                    <>
                      <svg aria-hidden viewBox="0 0 16 16" className="tick h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M3 8.5l3.2 3.2L13 4.8" />
                      </svg>
                      Copied!
                    </>
                  ) : (
                    'Copy address'
                  )}
                </button>
              </div>
            </div>

            {/* a small "new message" window: pick what it is about and the email opens with that subject */}
            <div className="card overflow-hidden">
              <div className="titlebar" style={{ '--tone': 'var(--tone-yellow)' } as CSSProperties}>
                <span>new-message.eml</span>
                <span aria-hidden className="grid h-5 w-5 place-items-center rounded border-2 border-[var(--bar-fg)] bg-[var(--surface)] text-[0.65rem] leading-none">
                  ×
                </span>
              </div>
              <div className="p-5 sm:p-6">
                <p className="label">To</p>
                <p className="mt-1 break-all font-mono text-sm font-semibold">{SITE.email}</p>

                <p className="label mt-5">What is it about?</p>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {TOPICS.map((t) => (
                    <li key={t.label}>
                      <a href={mail(t.subject)} className="btn !px-3 !py-1.5 !text-sm">
                        {t.label}
                      </a>
                    </li>
                  ))}
                </ul>

                <ul className="mt-6 space-y-2.5 border-t-2 border-line pt-5 text-[0.95rem]">
                  {FACTS.map(([dot, text]) => (
                    <li key={text} className="flex items-start gap-3">
                      <span aria-hidden className="mt-[0.4rem] h-3 w-3 shrink-0 rounded-full border-2 border-line" style={{ background: dot }} />
                      <span>{text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </WinCard>

        <ul className="mt-6 grid gap-6 sm:grid-cols-2">
          {rows.map((r) => (
            <li key={r.label}>
              <a
                href={r.href}
                className="card lift flex items-center gap-4 p-4 sm:p-5"
                {...(r.ext ? { target: '_blank', rel: 'noreferrer noopener' } : {})}
                {...(r.href.endsWith('.pdf') ? { download: true } : {})}
              >
                <span aria-hidden className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border-2 border-line" style={{ background: r.tone }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--bar-fg)" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                    {r.icon}
                  </svg>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="label block">{r.label}</span>
                  <span className="block truncate text-lg font-bold">{r.value}</span>
                </span>
                <span aria-hidden className="text-xl font-bold">
                  {r.ext ? '↗' : '↓'}
                </span>
              </a>
            </li>
          ))}
        </ul>

        <footer className="mt-16 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-hair pt-6 text-sm text-muted">
          <p>© {new Date().getFullYear()} Berkay Geyik · Built in Munich with React, TypeScript and three.js</p>
          <p className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span>
              <kbd>T</kbd> day / night
            </span>
            <span>
              <kbd>`</kbd> terminal
            </span>
            <a
              href="#impressum"
              className="link font-semibold text-fg"
              onClick={(e) => {
                e.preventDefault()
                desk.open('legal')
              }}
            >
              Impressum
            </a>
            <a href="#top" className="link font-semibold text-fg">
              Back to top ↑
            </a>
          </p>
        </footer>
      </div>
    </section>
  )
}
