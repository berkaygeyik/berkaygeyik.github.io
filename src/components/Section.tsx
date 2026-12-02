import type { ReactNode } from 'react'
import { SectionIcon } from './SectionIcon'

/**
 * A page section: a full-width band with a hairline on top. Bands alternate between the plain desktop colour and a
 * warmer one (`band`), so the sections are easy to tell apart. `index`, `label` and `tone` are kept for the callers
 * (they used to draw a small tab on the outline) but nothing is drawn from them any more.
 */
export function Section({
  id,
  band = false,
  children,
}: {
  id: string
  index?: string
  label?: string
  band?: boolean
  tone?: string
  children: ReactNode
}) {
  return (
    <section id={id} className={`sec-top relative ${band ? 'band' : ''}`}>
      <SectionIcon id={id} />
      <div className="relative mx-auto max-w-[1120px] px-5 pb-16 pt-20 sm:px-8 lg:pb-28 lg:pt-28">
        <div className="min-w-0">{children}</div>
      </div>
    </section>
  )
}
