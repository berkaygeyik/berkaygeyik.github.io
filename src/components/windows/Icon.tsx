import type { WinId } from '../../lib/desk'

/** Chunky flat icons for the desktop. Drawn with 2px ink outlines to match the windows. */
export function Icon({ id, size = 44 }: { id: WinId; size?: number }) {
  const s = { stroke: '#1b1e3a', strokeWidth: 2.5, strokeLinejoin: 'round' as const }
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden focusable="false">
      {id === 'projects' && (
        <>
          <path d="M5 14h14l4 4h20v22H5z" fill="#ffd36b" {...s} />
          <path d="M5 22h38" fill="none" {...s} />
        </>
      )}
      {id === 'about' && (
        <>
          <circle cx="24" cy="16" r="8" fill="#ff8fab" {...s} />
          <path d="M8 42c0-9 7-14 16-14s16 5 16 14z" fill="#ff8fab" {...s} />
        </>
      )}
      {id === 'contact' && (
        <>
          <rect x="5" y="10" width="38" height="28" rx="3" fill="#fffaf0" {...s} />
          <path d="M5 13l19 15 19-15" fill="none" {...s} />
        </>
      )}
      {(id === 'cv' || id === 'legal') && (
        <>
          <path d="M11 4h20l8 8v32H11z" fill="#fffaf0" {...s} />
          <path d="M31 4v8h8M17 22h16M17 29h16M17 36h10" fill="none" {...s} />
        </>
      )}
      {id === 'thesis' && (
        <>
          <path d="M8 6h30a2 2 0 0 1 2 2v34H10a2 2 0 0 1-2-2z" fill="#ff7a63" {...s} />
          <path d="M14 14h20M14 20h14" fill="none" {...s} />
        </>
      )}
      {id === 'game' && (
        <>
          <ellipse cx="24" cy="29" rx="12" ry="13" fill="#34c38f" {...s} />
          <circle cx="24" cy="14" r="7" fill="#34c38f" {...s} />
          <path d="M16 10l-5-6M32 10l5-6M12 24l-7-3M12 31H4M13 38l-6 5M36 24l7-3M36 31h8M35 38l6 5M24 20v22" fill="none" {...s} />
          <circle cx="21" cy="13" r="1.8" fill="#1b1e3a" />
          <circle cx="27" cy="13" r="1.8" fill="#1b1e3a" />
        </>
      )}
      {id === 'terminal' && (
        <>
          <rect x="4" y="8" width="40" height="32" rx="4" fill="#0d1021" {...s} />
          <path d="M12 18l8 6-8 6" fill="none" stroke="#6ee7b7" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M24 31h10" fill="none" stroke="#ffd36b" strokeWidth="3" strokeLinecap="round" />
        </>
      )}
      {id === 'notes' && (
        <>
          <path d="M9 8h30v34H9z" fill="#ffd36b" {...s} />
          <path d="M9 8h30v8H9z" fill="#ff7a63" {...s} />
          <path d="M15 24h18M15 30h18M15 36h10" fill="none" {...s} />
        </>
      )}
      {id === 'readme' && (
        <>
          <rect x="9" y="5" width="30" height="38" rx="2" fill="#fffaf0" {...s} />
          <path d="M15 14h18M15 21h18M15 28h12" fill="none" {...s} />
        </>
      )}
    </svg>
  )
}
