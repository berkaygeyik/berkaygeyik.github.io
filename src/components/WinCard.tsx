import type { CSSProperties, ReactNode } from 'react'

/**
 * A window: thick outline, hard shadow and a pastel title bar with a "file name" (a nod to the computer in the room).
 * `tone` is the title bar colour (any CSS colour); `n` is an optional running number shown before the name.
 */
export function WinCard({
  file,
  n,
  tone = 'var(--tone-purple)',
  children,
  className = '',
  bodyClassName = 'p-5 sm:p-8 lg:p-10',
  right,
  as: Tag = 'article',
}: {
  file: string
  n?: string
  tone?: string
  children: ReactNode
  className?: string
  bodyClassName?: string
  right?: ReactNode
  as?: 'article' | 'div' | 'li'
}) {
  return (
    <Tag className={`card rv overflow-hidden ${className}`} style={{ '--tone': tone } as CSSProperties}>
      <div className="titlebar">
        <span className="flex min-w-0 items-center gap-2.5">
          {n && <span className="rounded bg-[#1b1e3a] px-1.5 text-[#fffaf0]">{n}</span>}
          <span className="min-w-0 truncate">{file}</span>
        </span>
        {right ?? (
          <span aria-hidden className="grid h-5 w-5 shrink-0 place-items-center rounded border-2 border-[#1b1e3a] bg-[#fffaf0] text-[0.65rem] leading-none">
            ×
          </span>
        )}
      </div>
      <div className={bodyClassName}>{children}</div>
    </Tag>
  )
}
