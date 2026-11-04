import type { CSSProperties, ReactNode } from 'react'

/**
 * A page section: a full-width band with a thick outline on top. Bands alternate between the plain desktop colour and a
 * slightly deeper one (`band`), so the sections are easy to tell apart. The small title-bar chip ("01  Work") is decoration
 * (the heading inside carries the meaning), so it is hidden from screen readers.
 */
export function Section({
  id,
  index,
  label,
  band = false,
  tone = 'var(--tone-purple)',
  children,
}: {
  id: string
  index: string
  label: string
  band?: boolean
  tone?: string
  children: ReactNode
}) {
  return (
    <section id={id} className={`sec-top relative ${band ? 'band' : ''}`}>
      <div className="relative mx-auto max-w-[1120px] px-5 pb-16 pt-20 sm:px-8 lg:pb-28 lg:pt-32">
        {/* the chip sits on the outline like a folder tab */}
        <p
          className="eyebrow rv rv-chip absolute left-5 top-0 -translate-y-[calc(50%+1.5px)] sm:left-8"
          aria-hidden
          style={{ '--tone': tone } as CSSProperties}
        >
          <b>{index}</b>
          {label}
        </p>
        <div className="min-w-0">{children}</div>
      </div>
    </section>
  )
}
