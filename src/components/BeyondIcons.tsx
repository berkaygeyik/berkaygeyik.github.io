import type { ReactNode } from 'react'

/**
 * Small flat icons for the "Beyond the code" cards: thick outline, one soft tone, a white highlight.
 * Decorative only (the card text says everything), so they are hidden from screen readers.
 */
export type IconName = 'screen' | 'book' | 'headphones' | 'note' | 'hourglass' | 'teapot' | 'pin'
export type IconTone = 'yellow' | 'blue' | 'pink' | 'lilac' | 'purple' | 'tea'

const ICONS: Record<IconName, (fill: string) => ReactNode> = {
  screen: (f) => (
    <>
      <path d="M12 8 9 4M20 8l3-4" fill="none" />
      <rect x="4" y="8" width="24" height="17" rx="3.5" fill={f} />
      <rect x="7.5" y="11.5" width="17" height="10" rx="1.5" fill="#fff" />
      <path d="M14.5 13.5v6l5-3Z" fill="var(--line)" />
      <path d="M10 28h3M19 28h3" fill="none" />
    </>
  ),
  book: (f) => (
    <>
      <path d="M16 8.5C12.5 6 7.5 5.8 4 7.2V25c3.5-1.4 8.5-1.2 12 1.3 3.5-2.5 8.5-2.7 12-1.3V7.2C24.5 5.8 19.5 6 16 8.5Z" fill={f} />
      <path d="M16 8.5v18" fill="none" />
      <path d="M8 11.5h4.5M8 15.5h4.5M19.5 11.5H24M19.5 15.5H24" fill="none" strokeWidth="1.6" />
    </>
  ),
  headphones: (f) => (
    <>
      <path d="M6 21v-5a10 10 0 0 1 20 0v5" fill="none" strokeWidth="2.6" />
      <rect x="3.5" y="18" width="7" height="10" rx="2.5" fill={f} />
      <rect x="21.5" y="18" width="7" height="10" rx="2.5" fill={f} />
    </>
  ),
  note: (f) => (
    <>
      <path d="M12.5 24V8.5l13-2.5V21" fill="none" />
      <path d="M12.5 12.5l13-2.5" fill="none" strokeWidth="3.2" />
      <circle cx="9.5" cy="24.5" r="3.6" fill={f} />
      <circle cx="22.5" cy="21.5" r="3.6" fill={f} />
    </>
  ),
  hourglass: (f) => (
    <>
      <path d="M9.5 4.5h13M9.5 27.5h13" fill="none" strokeWidth="2.6" />
      <path d="M11 4.5v4.5c0 3.8 4.2 5.2 5 7-.8 1.8-5 3.2-5 7v4.5h10v-4.5c0-3.8-4.2-5.2-5-7 .8-1.8 5-3.2 5-7V4.5Z" fill={f} />
      <path d="M13 26.5h6L16 21.5Z" fill="#fff" strokeWidth="1.4" />
    </>
  ),
  teapot: (f) => (
    <>
      <path d="M7 14.5c-5.5-.5-5.5 9 .5 8.5" fill="none" />
      <path d="M23 16.5l5.5-5 1.3 2.2-5 5.6" fill={f} />
      <ellipse cx="15" cy="19.5" rx="9" ry="7.5" fill={f} />
      <rect x="10.5" y="9" width="9" height="3.4" rx="1.2" fill={f} />
      <circle cx="15" cy="7" r="1.9" fill="#fff" />
      <path d="M10.5 18.5c1-2.3 3-3.2 5-3.2" fill="none" stroke="#fff" strokeWidth="1.6" />
    </>
  ),
  pin: (f) => (
    <>
      <path d="M16 29.5S6.5 20 6.5 13.2a9.5 9.5 0 0 1 19 0C25.5 20 16 29.5 16 29.5Z" fill={f} />
      <circle cx="16" cy="13.2" r="3.4" fill="#fff" />
    </>
  ),
}

export function BeyondIcon({ name, tone, tilt = 0 }: { name: IconName; tone: IconTone; tilt?: number }) {
  return (
    <span
      aria-hidden
      className="grid h-14 w-14 shrink-0 place-items-center rounded-xl border-2 border-line bg-surface shadow-[2px_2px_0_var(--shadow-c)]"
      style={{ transform: `rotate(${tilt}deg)` }}
    >
      <svg viewBox="0 0 32 32" className="h-9 w-9" stroke="var(--line)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {ICONS[name](`var(--tone-${tone})`)}
      </svg>
    </span>
  )
}
