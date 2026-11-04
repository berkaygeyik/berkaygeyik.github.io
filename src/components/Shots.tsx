import { useState } from 'react'
import type { Cover, Shot } from '../lib/content'
import { CoverArt } from './CoverArt'

/**
 * Real screenshots with a thumbnail strip. If an image is missing the drawn cover stands in, so a broken path never shows.
 * `ratio` is the Tailwind aspect class of the frame (default 2:1). Pass `aspect-video` for whole slides so nothing is cropped.
 */
export function Shots({ kind, shots, className = '', ratio = 'aspect-[2/1]' }: { kind: Cover; shots?: Shot[]; className?: string; ratio?: string }) {
  const [i, setI] = useState(0)
  const [broken, setBroken] = useState(false)

  if (!shots?.length || broken) {
    return (
      <div className={`${ratio} overflow-hidden rounded-2xl border border-hair ${className}`}>
        <CoverArt kind={kind} />
      </div>
    )
  }
  const cur = shots[i]
  return (
    <div className={className}>
      <img
        key={cur.src}
        src={cur.src}
        alt={cur.alt}
        width={1470}
        height={735}
        loading="lazy"
        decoding="async"
        onError={() => setBroken(true)}
        className={`${ratio} w-full rounded-2xl border border-hair object-cover`}
      />
      {shots.length > 1 && cur.title && (
        <div className="mt-3 flex items-center gap-3">
          <button type="button" className="btn !px-3 !py-1.5" aria-label="Previous slide" onClick={() => setI((i + shots.length - 1) % shots.length)}>
            ←
          </button>
          <p className="min-w-0 flex-1 text-center text-sm font-semibold" aria-live="polite">
            <span className="label mr-2">
              {i + 1} / {shots.length}
            </span>
            {cur.title}
          </p>
          <button type="button" className="btn !px-3 !py-1.5" aria-label="Next slide" onClick={() => setI((i + 1) % shots.length)}>
            →
          </button>
        </div>
      )}
      {shots.length > 1 && (
        <div className="mt-2.5 flex gap-2.5" role="group" aria-label="Screenshots">
          {shots.map((s, n) => (
            <button
              key={s.src}
              type="button"
              onClick={() => setI(n)}
              aria-pressed={n === i}
              aria-label={`Show ${s.title ?? 'screenshot'} (${n + 1} of ${shots.length})`}
              className={`min-w-0 flex-1 overflow-hidden rounded-xl border transition-opacity ${
                n === i ? 'border-accent ring-2 ring-accent' : 'border-hair opacity-60 hover:opacity-100'
              }`}
            >
              <img src={s.src} alt="" width={1470} height={735} loading="lazy" decoding="async" className={`${ratio} w-full object-cover`} />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
