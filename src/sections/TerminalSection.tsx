import { Section } from '../components/Section'
import { Terminal } from '../components/Terminal'

export function TerminalSection() {
  return (
    <Section id="terminal" index="05" label="Terminal" band tone="var(--tone-blue)">
      <h2 className="rv rv-head text-4xl sm:text-6xl">Or just type.</h2>
      <p className="mt-5 max-w-2xl text-lg text-muted">
        A small terminal with the same information as the rest of the page: projects, skills, contact. Press the backtick key <kbd>`</kbd>{' '}
        anywhere to open it in a window.
      </p>

      <div className="card mt-10 overflow-hidden">
        <div className="flex items-center gap-2 border-b border-white/10 bg-[#242120] px-3 py-2" style={{ color: 'var(--term-dim)' }}>
          <span aria-hidden className="h-3 w-3 rounded-full bg-[#ff5f56]" />
          <span aria-hidden className="h-3 w-3 rounded-full bg-[#ffbd2e]" />
          <span aria-hidden className="h-3 w-3 rounded-full bg-[#27c93f]" />
          <span className="ml-2 font-mono text-xs">berkay@munich: ~</span>
        </div>
        <Terminal variant="page" />
      </div>
    </Section>
  )
}
