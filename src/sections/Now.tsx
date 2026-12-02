import { Section } from '../components/Section'
import { CafeScene } from '../components/CafeScene'
import { useDesk } from '../lib/desk'
import { NOW } from '../lib/content'

export function Now() {
  const { plain } = useDesk()
  return (
    <Section id="now" index="03" label="Now" band tone="var(--tone-yellow)">
      <div className={plain ? 'max-w-3xl' : 'grid items-center gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-14'}>
        {!plain && <CafeScene />}
        <div>
          <h2 className="rv rv-head text-4xl sm:text-6xl">Right now</h2>
          <div className="mt-6 space-y-5 text-lg">
            {NOW.map((t) => (
              <p key={t}>{t}</p>
            ))}
          </div>
          <a href="#contact" className="btn btn-primary mt-8">
            Book a coffee chat
          </a>
        </div>
      </div>
    </Section>
  )
}
