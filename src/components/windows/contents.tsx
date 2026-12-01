import { useState } from 'react'
import { useDesk } from '../../lib/desk'
import { ABOUT_PARAS, ABOUT_SHORT, FEATURED, MORE, NOTES, README_LINES, SKILLS } from '../../lib/content'
import { LEGAL, SITE } from '../../lib/config'
import { ThesisDetails } from '../ThesisDetails'

/** Window contents. The plain page below the room shows the same material in its own layout. */

export function useCopyEmail() {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(SITE.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.location.href = `mailto:${SITE.email}`
    }
  }
  return { copied, copy }
}

export function ProjectsWin() {
  return (
    <div className="space-y-5 p-5">
      {FEATURED.map((p) => (
        <article key={p.id} className="border-b-2 border-line pb-5 last:border-b-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-semibold text-muted">{p.kind}</p>
            {p.status && <span className="tag !py-0 !text-sm">{p.status}</span>}
          </div>
          <h3 className="mt-1 text-xl">{p.title}</h3>
          <p className="mt-2 text-[0.95rem]">{p.description}</p>
          {p.outcome && <p className="mt-2 text-[0.95rem]">{p.outcome}</p>}
          {p.stack && (
            <p className="mt-2 text-sm text-muted">
              <span className="font-semibold text-fg">Built with</span> {p.stack}
            </p>
          )}
          {p.links.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
              {p.links.map((l) => (
                <a key={l.href} href={l.href} target="_blank" rel="noreferrer noopener" className="btn btn-primary !px-3 !py-1.5 !text-sm">
                  {l.label} ↗
                </a>
              ))}
            </div>
          )}
        </article>
      ))}
      <h3 className="text-lg">Also</h3>
      <ul className="space-y-3">
        {MORE.map((p) => (
          <li key={p.id}>
            <p className="flex flex-wrap items-center gap-2">
              <span className="font-display text-lg font-bold">{p.title}</span>
              {p.status && <span className="tag !py-0 !text-sm">{p.status}</span>}
            </p>
            <p className="text-[0.95rem]">{p.line}</p>
            {p.links.length > 0 && (
              <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1">
                {p.links.map((l) => (
                  <a key={l.href} href={l.href} target="_blank" rel="noreferrer noopener" className="link text-sm font-semibold">
                    {l.label} ↗
                  </a>
                ))}
              </p>
            )}
          </li>
        ))}
      </ul>
      <p className="text-sm">
        More on{' '}
        <a href={SITE.github} target="_blank" rel="noreferrer noopener" className="link font-semibold">
          GitHub ↗
        </a>
      </p>
    </div>
  )
}

export function AboutWin() {
  return (
    <div className="p-5">
      <div className="flex items-start gap-4">
        <img
          src="/images/berkay.jpg"
          alt="Portrait of Berkay Geyik"
          width={96}
          height={96}
          decoding="async"
          className="h-24 w-24 shrink-0 rounded-xl border-2 border-line object-cover"
        />
        <div>
          <h3 className="text-2xl">Berkay Geyik</h3>
          <p className="text-sm text-muted">{ABOUT_SHORT}</p>
        </div>
      </div>
      <div className="mt-4 space-y-3 text-[0.95rem]">
        {ABOUT_PARAS.map((t) => (
          <p key={t}>{t}</p>
        ))}
      </div>
      <h4 className="mt-5 font-display text-lg font-bold">What I work with</h4>
      <dl className="mt-2 divide-y-2 divide-line border-y-2 border-line text-[0.95rem]">
        {SKILLS.map(([k, v]) => (
          <div key={k} className="py-2">
            <dt className="font-semibold">{k}</dt>
            <dd className="text-muted">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

export function ContactWin() {
  const { copied, copy } = useCopyEmail()
  return (
    <div className="p-5">
      <h3 className="text-2xl">Say hello.</h3>
      <p className="mt-2 text-[0.95rem] text-muted">Email works best.</p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <a href={`mailto:${SITE.email}?subject=Hello%20Berkay`} className="btn btn-primary !text-sm">
          {SITE.email}
        </a>
        <button type="button" onClick={copy} className="btn !text-sm" aria-live="polite">
          {copied ? 'Copied!' : 'Copy email'}
        </button>
      </div>
      <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
        <li>
          <a href={SITE.github} target="_blank" rel="noreferrer noopener" className="link font-semibold">
            GitHub ↗
          </a>
        </li>
        <li>
          <a href={SITE.linkedin} target="_blank" rel="noreferrer noopener" className="link font-semibold">
            LinkedIn ↗
          </a>
        </li>
        <li>
          <a href={SITE.cvEn} download className="link font-semibold">
            Résumé (EN)
          </a>
        </li>
        <li>
          <a href={SITE.cvDe} download className="link font-semibold">
            Lebenslauf (DE)
          </a>
        </li>
      </ul>
    </div>
  )
}

export function LegalWin() {
  return (
    <div className="p-5 text-[0.95rem]">
      <h3 className="text-2xl">Impressum</h3>
      <p className="mt-4 font-semibold">{SITE.name}</p>
      {LEGAL.address.length > 0 ? (
        LEGAL.address.map((line) => <p key={line}>{line}</p>)
      ) : (
        <p>Munich, Germany</p>
      )}
      <p className="label mt-5">Contact</p>
      <p>
        <a className="link font-semibold" href={`mailto:${SITE.email}`}>
          {SITE.email}
        </a>
      </p>
      {LEGAL.phone && <p>{LEGAL.phone}</p>}
      <p className="label mt-5">Privacy</p>
      <p className="mt-1 text-sm text-muted">
        This is a personal portfolio, not a business. It is hosted on GitHub Pages, so GitHub’s servers handle the technical request data
        (such as your IP address) needed to deliver the page. The site itself uses no cookies, no analytics and no external fonts or scripts.
        It only stores two preferences in your browser: the day or night theme and whether the room is hidden.
      </p>
    </div>
  )
}

export function CvWin() {
  return (
    <div className="p-5">
      <h3 className="text-2xl">Résumé</h3>
      <p className="mt-2 text-[0.95rem] text-muted">Two PDFs, same content.</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <a href={SITE.cvEn} download className="btn btn-primary">
          English (PDF)
        </a>
        <a href={SITE.cvDe} download className="btn">
          Deutsch (PDF)
        </a>
      </div>
    </div>
  )
}

export function ThesisWin() {
  const t = FEATURED.find((p) => p.id === 'thesis')!
  return (
    <div className="p-5">
      <p className="text-sm font-semibold text-muted">{t.kind}</p>
      <h3 className="mt-1 text-xl">{t.title}</h3>
      <p className="mt-3 text-[0.95rem]">{t.description}</p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        {t.links.map((l) => (
          <a key={l.href} href={l.href} target="_blank" rel="noreferrer noopener" className="btn btn-primary !text-sm">
            {l.label} ↗
          </a>
        ))}
      </div>
      <ThesisDetails compact />
      {t.stack && (
        <p className="mt-4 text-sm text-muted">
          <span className="font-semibold text-fg">Built with</span> {t.stack}
        </p>
      )}
    </div>
  )
}

export function NotesWin() {
  const desk = useDesk()
  return (
    <div className="space-y-4 p-5">
      {NOTES.map((n) => (
        <article key={n.title} className="rounded-xl border-2 border-line bg-hi/20 p-4">
          <h3 className="font-display text-lg font-bold">{n.title}</h3>
          {n.body.map((t) => (
            <p key={t} className="mt-2 text-[0.95rem]">
              {t}
            </p>
          ))}
        </article>
      ))}
      <button type="button" className="btn !text-sm" onClick={desk.togglePlain}>
        {desk.plain ? 'Bring back the room' : 'Hide the room'}
      </button>
    </div>
  )
}

export function ReadmeWin() {
  return (
    <div className="space-y-3 p-5 font-mono text-[0.9rem] leading-relaxed">
      <p className="font-display text-xl font-bold">readme.txt</p>
      {README_LINES.map((l) => (
        <p key={l}>{l}</p>
      ))}
    </div>
  )
}
