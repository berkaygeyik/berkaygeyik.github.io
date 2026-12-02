/** Tiny pixel icons (8 x 8) for the badges that sit on the edge between sections. '#' = ink, 'o' = orange, '.' = empty. */
const ICONS: Record<string, string[]> = {
  work: ['########', '#oooo..#', '########', '#......#', '#.####.#', '#......#', '#.##...#', '########'],
  about: ['..####..', '.#....#.', '#.#..#.#', '#......#', '#.#..#.#', '#..##..#', '.#....#.', '..####..'],
  now: ['..#.#...', '...#.#..', '.######.', '.#ooo###', '.#ooo#.#', '.#ooo###', '..####..', '........'],
  beyond: ['########', '#oo##oo#', '#oo##oo#', '#oo##oo#', '#oo##oo#', '#oo##oo#', '########', '.#....#.'],
  terminal: ['########', '#......#', '#.#....#', '#..#...#', '#.#.oo.#', '#......#', '#......#', '########'],
  contact: ['########', '##....##', '#.#..#.#', '#..##..#', '#......#', '#......#', '#......#', '########'],
}

/** Decoration only (the section heading carries the meaning), so it is hidden from screen readers. */
export function SectionIcon({ id }: { id: string }) {
  const rows = ICONS[id]
  if (!rows) return null
  return (
    <span aria-hidden className="sec-icon rv">
      <svg viewBox="0 0 8 8" shapeRendering="crispEdges">
        {rows.flatMap((row, y) =>
          [...row].map((c, x) =>
            c === '.' ? null : <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={c === 'o' ? 'var(--accent-3)' : 'currentColor'} />,
          ),
        )}
      </svg>
    </span>
  )
}
