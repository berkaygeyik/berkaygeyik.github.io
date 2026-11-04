import { Room } from '../components/Room'
import { WinCard } from '../components/WinCard'
import { useDesk } from '../lib/desk'
import { FACTS } from '../lib/content'
import { SITE } from '../lib/config'

export function Hero() {
  const desk = useDesk()
  const { plain } = desk

  return (
    <div className="relative isolate overflow-clip">
    <section
      id="top"
      className={
        plain
          ? 'mx-auto grid max-w-[1120px] gap-8 px-5 pb-12 pt-10 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:py-20'
          : 'mx-auto grid max-w-[1280px] items-center gap-4 px-5 pb-14 pt-8 sm:px-8 lg:min-h-[calc(100svh-4rem)] lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.4fr)] lg:gap-x-6 lg:gap-y-0 lg:pb-14 lg:pt-6'
      }
    >
      <div className={plain ? '' : 'lg:self-end'}>
        <p className="eyebrow !pl-3">
          <span aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: 'var(--tone-mint)' }} />
          Open to work · Frontend · Fullstack
        </p>
        <h1
          className={`mt-6 ${
            plain
              ? 'text-[clamp(2.4rem,5vw,3.8rem)]'
              : 'text-[clamp(2.1rem,3.4vw,3.3rem)] sm:text-[clamp(2.4rem,5vw,3.5rem)] lg:text-[clamp(2.1rem,3.4vw,3.3rem)]'
          }`}
        >
          <span className="block">Hi, I’m Berkay.</span>I build <span className="mark">web apps</span>, front to back.
        </h1>
        <p className="mt-6 max-w-xl text-lg text-muted">
          Frontend and fullstack developer with an M.Sc. from TUM and over two years of hands-on experience from jobs, internships and team and solo projects. My thesis put small language
          models to work inside a web testing tool, and I’m interested in LLMs and how they fit into web products. I live in Munich; other cities and remote work are fine too.
        </p>
      </div>

      {!plain && (
        <div className="relative h-[clamp(340px,92vw,520px)] sm:h-[clamp(420px,70vw,600px)] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:h-[min(calc(100svh-5rem),760px)]">
          <Room />
        </div>
      )}

      <div className={plain ? '' : 'lg:self-start lg:pt-6'}>
        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          <a href="#work" className="btn btn-primary">
            See my work
          </a>
          <a href={SITE.cvEn} download className="btn">
            Résumé (PDF)
          </a>
          {plain && (
            <button type="button" className="btn" onClick={() => desk.enterOs()}>
              Open the computer
            </button>
          )}
        </div>

        <WinCard file="whoami.txt" tone="var(--tone-purple)" className="mt-8 max-w-xl" bodyClassName="px-5 py-2">
          <dl className="text-sm">
          {FACTS.map(([k, v]) => (
            <div key={k} className="grid grid-cols-[6rem_1fr] gap-x-4 border-b border-hair py-3 last:border-0">
              <dt className="label pt-0.5">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        </WinCard>

        <p className="mt-5 max-w-md text-sm text-muted">
          {plain ? (
            <>
              The room is hidden.{' '}
              <button type="button" className="link font-semibold" onClick={desk.togglePlain}>
                Bring back the room
              </button>
            </>
          ) : (
            <>
              That’s my room, and most of it is clickable: the computer, arcade, bookshelf, stove with the teapot, lamp, cat and robot. Prefer plain text?{' '}
              <button type="button" className="link font-semibold" onClick={desk.togglePlain}>
                Hide the room
              </button>{' '}
              and I’ll remember.
            </>
          )}
        </p>
      </div>
    </section>
    </div>
  )
}
