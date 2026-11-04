import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useDesk } from '../lib/desk'
import type { Desk, WinId } from '../lib/desk'
import { ABOUT_PARAS, BACKGROUND, FEATURED, MORE, NOTES, README_LINES, SKILLS, THESIS } from '../lib/content'
import { SITE } from '../lib/config'

/**
 * A small, working terminal. It is its own corner of the site: it lives in a section on the plain page,
 * and the same component runs in a window (press ` anywhere, or click the keyboard in the room).
 */

interface Line {
  id: number
  kind: 'in' | 'out' | 'err'
  node: ReactNode
}

const G = 'text-[color:var(--term-g)]'
const Y = 'text-[color:var(--term-y)]'
const DIM = 'text-[color:var(--term-dim)]'
const R = 'text-[color:var(--term-r)]'

const COMMANDS = [
  'help',
  'whoami',
  'ls',
  'cat',
  'open',
  'cv',
  'skills',
  'game',
  'computer',
  'plain',
  'theme',
  'date',
  'echo',
  'history',
  'clear',
  'sudo',
  'exit',
]

const OPEN_TARGETS = ['projects', 'about', 'contact', 'impressum', 'cv', 'thesis', 'game', 'terminal', 'readme', 'notes', 'github', 'linkedin', 'mail', 'computer']
const FILES = ['about.md', 'background.txt', 'contact.txt', 'skills.txt', 'readme.txt', 'notes.txt', 'projects/', 'cv/', 'commitman.exe']
const SLUGS: Record<string, { title: string; text: string; link?: string }> = {
  cafe: { title: FEATURED[0].title, text: FEATURED[0].description, link: FEATURED[0].links[0]?.href },
  scheduler: { title: FEATURED[1].title, text: FEATURED[1].description, link: FEATURED[1].links[0]?.href },
  thesis: { title: FEATURED[2].title, text: FEATURED[2].description, link: FEATURED[2].links[0]?.href },
  'toxic-man': { title: MORE[0].title, text: MORE[0].line, link: MORE[0].links[0]?.href },
  carotid: { title: MORE[1].title, text: MORE[1].line, link: MORE[1].links[0]?.href },
}

const Ext = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noreferrer noopener">
    {children}
  </a>
)

function help(): ReactNode {
  const rows: [string, string][] = [
    ['whoami', 'who am I'],
    ['ls [projects]', 'list things'],
    ['cat <file>', 'read a file (about.md, contact.txt, projects/cafe, ...)'],
    ['open <thing>', 'projects, about, contact, impressum, cv, thesis, game, readme, notes, github, linkedin, mail'],
    ['computer', 'step into the computer in the room'],
    ['plain', 'hide or bring back the 3D room'],
    ['game', 'play Commit-Man'],
    ['skills', 'what I work with'],
    ['cv', 'download my résumé'],
    ['theme [day|night]', 'switch the look'],
    ['clear', 'clear the screen'],
  ]
  return (
    <div>
      {rows.map(([c, d]) => (
        <div key={c} className="grid grid-cols-[10.5rem_1fr] gap-x-3 max-sm:grid-cols-1">
          <span className={G}>{c}</span>
          <span className={DIM}>{d}</span>
        </div>
      ))}
      <div className={`mt-1 ${DIM}`}>Tab completes, ↑ and ↓ browse history.</div>
    </div>
  )
}

interface Ctx {
  desk: Desk
  inWindow: boolean
  history: string[]
}

function run(raw: string, ctx: Ctx): ReactNode[] | 'clear' {
  const input = raw.trim()
  if (!input) return []
  const [cmd, ...args] = input.split(/\s+/)
  const arg = args.join(' ').toLowerCase()
  const { desk } = ctx
  const out: ReactNode[] = []

  const openWin = (id: WinId) => {
    desk.open(id)
    out.push(<span className={DIM}>opening {id}…</span>)
  }

  switch (cmd.toLowerCase()) {
    case 'help':
    case '?':
      return [help()]
    case 'whoami':
      return [
        <div key="w">
          <span className={Y}>Berkay Geyik</span>: frontend and fullstack developer in Munich.
          <br />
          React · TypeScript · Node, and an interest in LLMs. M.Sc. Informatics (TUM), 2+ years of hands-on experience.
          <br />
          <span className={G}>Open to frontend and fullstack roles.</span> Say hello: <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
        </div>,
      ]
    case 'ls': {
      if (arg === 'projects' || arg === 'projects/') {
        return [<span key="l">{Object.keys(SLUGS).map((s) => `${s}/`).join('   ')}</span>]
      }
      if (arg === 'cv' || arg === 'cv/') return [<span key="l">resume-en.pdf   lebenslauf-de.pdf</span>]
      if (!arg || arg === '~' || arg === '.') return [<span key="l">{FILES.join('   ')}</span>]
      return [<span key="l" className={R}>ls: cannot access '{args.join(' ')}': no such directory</span>]
    }
    case 'cat': {
      if (!arg) return [<span key="c" className={R}>cat: which file? try `ls`</span>]
      if (arg === 'about.md' || arg === 'about')
        return ABOUT_PARAS.map((p, i) => <p key={i} className="mb-2">{p}</p>)
      if (arg === 'background.txt')
        return BACKGROUND.map((b) => (
          <div key={b.what + b.when}>
            <span className={DIM}>{b.when.padEnd(12, ' ')}</span> {b.what}, <span className={DIM}>{b.where}</span>
          </div>
        ))
      if (arg === 'contact.txt')
        return [
          <div key="c">
            email {'  '}
            <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
            <br />
            github {' '}
            <Ext href={SITE.github}>{SITE.github.replace('https://', '')}</Ext>
            <br />
            linkedin <Ext href={SITE.linkedin}>in/berkay-geyik</Ext>
          </div>,
        ]
      if (arg === 'skills.txt') return run('skills', ctx)
      if (arg === 'notes.txt' || arg === 'notes')
        return NOTES.map((n) => (
          <div key={n.title} className="mb-2">
            <span className={Y}>{n.title}</span>
            {n.body.map((t, i) => (
              <p key={i}>{t}</p>
            ))}
          </div>
        ))
      if (arg === 'readme.txt' || arg === 'readme') return README_LINES.map((l, i) => <p key={i} className="mb-2">{l}</p>)
      if (arg === 'commitman.exe') return [<span key="c" className={R}>cat: commitman.exe: binary file. Try `game` instead.</span>]
      const slug = arg.replace(/^projects\//, '').replace(/\/$/, '')
      if (SLUGS[slug]) {
        const p = SLUGS[slug]
        return [
          <div key="c">
            <span className={Y}>{p.title}</span>
            <br />
            {p.text}
            {slug === 'thesis' &&
              THESIS.results.map(([k, v]) => (
                <div key={k}>
                  <span className={G}>{k.padEnd(12, ' ')}</span> {v}
                </div>
              ))}
            {p.link && (
              <>
                <br />
                <Ext href={p.link}>{p.link.replace('https://', '')}</Ext>
              </>
            )}
          </div>,
        ]
      }
      return [<span key="c" className={R}>cat: {args.join(' ')}: no such file</span>]
    }
    case 'skills':
      return SKILLS.map(([k, v]) => (
        <div key={k}>
          <span className={G}>{k.padEnd(11, ' ')}</span> {v}
        </div>
      ))
    case 'plain':
      desk.togglePlain()
      return [<span key="p" className={DIM}>{desk.plain ? 'bringing the room back…' : 'room hidden. Run `plain` again to bring it back.'}</span>]
    case 'cv':
      return [
        <div key="cv">
          <a href={SITE.cvEn} download>
            Résumé (English, PDF)
          </a>
          {'   '}
          <a href={SITE.cvDe} download>
            Lebenslauf (Deutsch, PDF)
          </a>
        </div>,
      ]
    case 'game':
      openWin('game')
      return out
    case 'computer':
      if (ctx.inWindow) desk.close('terminal')
      window.scrollTo({ top: 0 })
      desk.enterOs()
      return [<span key="o" className={DIM}>stepping into the computer…</span>]
    case 'open': {
      if (!arg) return [<span key="o" className={R}>open: what? ({OPEN_TARGETS.join(', ')})</span>]
      if (arg === 'github') {
        window.open(SITE.github, '_blank', 'noopener,noreferrer')
        return [<span key="o" className={DIM}>opening github…</span>]
      }
      if (arg === 'linkedin') {
        window.open(SITE.linkedin, '_blank', 'noopener,noreferrer')
        return [<span key="o" className={DIM}>opening linkedin…</span>]
      }
      if (arg === 'mail') {
        window.location.href = `mailto:${SITE.email}`
        return [<span key="o" className={DIM}>opening your mail app…</span>]
      }
      if (arg === 'computer') return run('computer', ctx)
      const id = arg as WinId
      if (arg === 'impressum') {
        openWin('legal')
        return out
      }
      if (['projects', 'about', 'contact', 'cv', 'thesis', 'game', 'readme', 'notes'].includes(id)) {
        openWin(id)
        return out
      }
      if (arg === 'terminal') return [<span key="o" className={DIM}>you’re already in it.</span>]
      return [<span key="o" className={R}>open: unknown thing '{arg}'. Try: {OPEN_TARGETS.join(', ')}</span>]
    }
    case 'theme': {
      const want = arg === 'day' || arg === 'light' ? 'light' : arg === 'night' || arg === 'dark' ? 'dark' : null
      if (want && desk.theme === want) return [<span key="t" className={DIM}>already {want === 'light' ? 'day' : 'night'}.</span>]
      desk.toggleTheme()
      return [<span key="t" className={DIM}>switched to {desk.theme === 'dark' ? 'day' : 'night'}.</span>]
    }
    case 'date':
      return [<span key="d">{new Date().toString()}</span>]
    case 'echo':
      return [<span key="e">{args.join(' ')}</span>]
    case 'history':
      return ctx.history.map((h, i) => (
        <div key={i} className={DIM}>
          {String(i + 1).padStart(3, ' ')}  {h}
        </div>
      ))
    case 'clear':
      return 'clear'
    case 'exit':
      if (ctx.inWindow) {
        desk.close('terminal')
        return []
      }
      return [<span key="x" className={DIM}>nothing to exit here, you’re on a website.</span>]
    case 'sudo':
      if (/hire\s+berkay/i.test(arg)) {
        desk.open('contact')
        return [<span key="s" className={G}>[sudo] permission granted. Excellent choice. Opening contact…</span>]
      }
      return [<span key="s" className={R}>berkay is not in the sudoers file. This incident will be reported.</span>]
    case 'rm':
      return [<span key="r" className={R}>nice try.</span>]
    case 'ping':
      return [<span key="p" className={G}>pong</span>]
    default:
      return [
        <span key="u" className={R}>
          {cmd}: command not found. Type <span className={G}>help</span>.
        </span>,
      ]
  }
}

function complete(value: string): string {
  const parts = value.split(/\s+/)
  if (parts.length <= 1) {
    const hit = COMMANDS.filter((c) => c.startsWith(parts[0].toLowerCase()))
    return hit.length === 1 ? hit[0] + ' ' : value
  }
  const [cmd, partial] = [parts[0].toLowerCase(), parts[parts.length - 1].toLowerCase()]
  let pool: string[] = []
  if (cmd === 'open') pool = OPEN_TARGETS
  else if (cmd === 'cat' || cmd === 'ls') pool = [...FILES, ...Object.keys(SLUGS).map((s) => `projects/${s}`)]
  else if (cmd === 'theme') pool = ['day', 'night']
  const hit = pool.filter((c) => c.startsWith(partial))
  return hit.length === 1 ? [...parts.slice(0, -1), hit[0]].join(' ') : value
}

const CHIPS = ['help', 'whoami', 'ls projects', 'cat about.md', 'skills', 'game', 'open contact']

export function Terminal({ variant }: { variant: 'window' | 'page' }) {
  const desk = useDesk()
  const deskRef = useRef(desk)
  deskRef.current = desk
  const inWindow = variant === 'window'

  const idRef = useRef(0)
  const nextId = () => ++idRef.current
  const hist = useRef<string[]>([])
  const histPos = useRef(-1)

  const startLines = useMemo<Line[]>(() => {
    const banner: Line = {
      id: nextId(),
      kind: 'out',
      node: (
        <span className={DIM}>
          Berkay OS 1.0. Type <span className={G}>help</span>, or tap a command below.
        </span>
      ),
    }
    const who = run('whoami', { desk, inWindow, history: [] }) as ReactNode[]
    return [
      banner,
      { id: nextId(), kind: 'in', node: 'whoami' },
      ...who.map((node) => ({ id: nextId(), kind: 'out' as const, node })),
    ]
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const [lines, setLines] = useState<Line[]>(startLines)
  const [value, setValue] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const logRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = logRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [lines])

  useEffect(() => {
    if (inWindow) inputRef.current?.focus({ preventScroll: true })
  }, [inWindow])

  const exec = useCallback(
    (cmd: string) => {
      const text = cmd.trim()
      if (!text) return
      hist.current.push(text)
      histPos.current = -1
      const res = run(text, { desk: deskRef.current, inWindow, history: hist.current })
      if (res === 'clear') {
        setLines([])
        return
      }
      setLines((cur) => [
        ...cur,
        { id: nextId(), kind: 'in', node: text },
        ...res.map((node) => ({ id: nextId(), kind: 'out' as const, node })),
      ])
    },
    [inWindow],
  )

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      exec(value)
      setValue('')
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      const h = hist.current
      if (!h.length) return
      histPos.current = histPos.current < 0 ? h.length - 1 : Math.max(0, histPos.current - 1)
      setValue(h[histPos.current])
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      const h = hist.current
      if (histPos.current < 0) return
      histPos.current += 1
      if (histPos.current >= h.length) {
        histPos.current = -1
        setValue('')
      } else setValue(h[histPos.current])
    } else if (e.key === 'Tab') {
      e.preventDefault()
      setValue((v) => complete(v))
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault()
      setLines([])
    }
  }

  return (
    <div className={`term flex flex-col ${inWindow ? 'h-full' : 'h-[26rem] sm:h-[28rem]'}`} onClick={() => inputRef.current?.focus({ preventScroll: true })}>
      <div ref={logRef} role="log" aria-label="Terminal output" className="min-h-0 flex-1 space-y-1 overflow-y-auto px-4 pb-2 pt-3">
        {lines.map((l) =>
          l.kind === 'in' ? (
            <div key={l.id}>
              <span className={G}>$</span> {l.node}
            </div>
          ) : (
            <div key={l.id}>{l.node}</div>
          ),
        )}
      </div>

      <div className="flex flex-wrap gap-2 px-4 pb-2" role="group" aria-label="Example commands">
        {CHIPS.map((c) => (
          <button
            key={c}
            type="button"
            className="term-chip"
            onClick={(e) => {
              e.stopPropagation()
              exec(c)
            }}
          >
            {c}
          </button>
        ))}
      </div>

      <label className="flex items-center gap-2 border-t border-[color:var(--term-dim)]/40 px-4 py-2.5">
        <span className={G} aria-hidden>
          $
        </span>
        <span className="sr-only">Terminal command</span>
        <input
          ref={inputRef}
          data-term-window={inWindow ? '' : undefined}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKeyDown}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          enterKeyHint="send"
          placeholder="type a command…"
          className="min-w-0 flex-1 bg-transparent text-[1rem] text-[color:var(--term-fg)] caret-[color:var(--term-g)] outline-none placeholder:text-[color:var(--term-dim)]/70"
        />
      </label>
    </div>
  )
}
