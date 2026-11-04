# Berkay Geyik — personal site

A small room with a computer in it, and a plain website underneath. React 19, TypeScript, Tailwind CSS 4, Vite, three.js.

- **The room** (top of the page): an isometric three.js room. Click the computer to step inside, the frame for About, the envelope for Contact, the keyboard for the terminal, the stove with the teapot under the portrait for Contact (and a red patterned mug of black tea on the desk), the tablet on the shelf for the Carotid project, the arcade cabinet for the Commit-Man game, the neon sign for the résumé, the bookshelf for the thesis, the degree on the wall for About, the little robot on the desk and the cat for fun, the lamp for day/night. Every object has a visible label.
- **The computer**: a tiny retro desktop (plain HTML) with the same content as windows, plus the Commit-Man game.
- **The plain site** (everything below the room): Work (project windows with real screenshots, the thesis in detail, "Also"), About, Now (a small WebGL café scene you can poke: latte art, a talking barista, a teapot, a tip jar that leads to Contact), Beyond the code (cards), Terminal, Contact. The hero has an availability line, a résumé button and quick facts for recruiters.
- **Impressum**: the footer link, `/#impressum` and `open impressum` in the terminal open it. Optional address lines or a phone number go in `LEGAL` in `src/lib/config.ts`.
- **Plain mode**: "Hide the room" in the hero (or `plain` in the terminal) removes the 3D room entirely and remembers that in `localStorage`.
- **The terminal**: its own section on the page, and also a window (press the backtick key anywhere).

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build into dist/
npm run preview    # serve dist/ locally
```

Deploys to GitHub Pages: pushing to `main` or `master` runs `.github/workflows/deploy.yml` (install, build, publish `dist/`). The repo must be named `berkaygeyik.github.io`, and in Settings → Pages the source must be "GitHub Actions".

## Where things live

| What | Where |
| --- | --- |
| Texts: projects, thesis details, background, skills, about, notes, readme | `src/lib/content.ts` |
| Name, email, links, CV file paths, optional Impressum address | `src/lib/config.ts` |
| Design tokens (retro desktop: sky blue (day) / deep navy (night) alternating full-width section bands, thick navy outlines, hard shadows, purple-blue-pink title bars, yellow primary button), fonts (Hanken Grotesk + system mono; pixel font only for the room, the computer and the terminal), buttons, tags, `.card` / `.titlebar` / `.panel`, retro overrides for `.win` / `.retro` scopes, terminal palette (light and dark) | `src/index.css` |
| The room (three.js scene, picking, camera, day/night) | `src/lib/room.ts`, `src/components/Room.tsx` |
| The café scene in "Now" (three.js: barista, espresso machine, latte art; click to pour) | `src/lib/cafe.ts`, `src/components/CafeScene.tsx`, `src/sections/Now.tsx` |
| Commit-Man game (2D canvas) | `src/components/CommitMan.tsx` |
| Window manager, "desk" state (windows, computer on/off) | `src/lib/desk.tsx`, `src/components/windows/*` |
| The computer's desktop | `src/components/Os.tsx` |
| Terminal and its commands | `src/components/Terminal.tsx` |
| Page sections | `src/sections/*` |
| Project cover illustrations (flat SVG, used when a project has no screenshots) | `src/components/CoverArt.tsx` |
| Scroll reveal (windows pop open in turn, section chips click into place; off for reduced motion) | `src/lib/reveal.ts`, `.rv` rules in `src/index.css` |
| Section layout (full-width band, folder-tab chip on the outline) and window cards with a pastel title bar (`tone` prop), screenshot viewer | `src/components/Section.tsx`, `src/components/WinCard.tsx`, `src/components/Shots.tsx` |
| Real screenshots and visuals (Cays, Toxic-Man, Carotid) | `public/images/cays/`, `toxicman/` (landscape in-game screenshots), the slide used for Carotid, `carotid/` |
| Thesis charts (pipeline, F1, trimming, coverage; data in `THESIS`) | `src/components/ThesisDetails.tsx` |
| Meta tags, theme flash guard, JSON-LD | `index.html` |
| Social preview image (1200x630) | `public/og.png` |
| CVs, portrait | `public/cv/`, `public/images/` |

## Performance notes

- The room is drawn once and then only when something changes (hover, click, the cat hop, the day/night switch, the move into the monitor). Idle, it draws nothing. It also stops when scrolled out of view.
- Flat colours, about 100 boxes, one shared geometry per shape, no shadows, no post-processing.
- The café scene loads its 3D code only when it is near the screen, animates (steam, nodding, a pulsing ring around the cup) only while it is on screen and the tab is visible, and is capped at about 30 frames per second. Offscreen it draws nothing.
- The desktop, windows and terminal are plain HTML. Commit-Man is a plain 2D canvas and its animation loop only runs while a round is on.
- No scroll effects, blur, gradients or smooth-scroll library.
- `prefers-reduced-motion`: the move into the monitor and the cat hop are skipped; the café scene stays still and the latte simply appears when you click.
- No WebGL: the hero shows a notice and the computer still opens; the café card shows a short notice and the text next to it stays.

## Accessibility

Skip link, every room object is also a real button (visible pins or screen-reader-only buttons), windows are labelled dialogs that close with Esc and return focus, the terminal has labelled input and example-command buttons, axe-core is clean in light and dark.

## Keyboard

Backtick opens/closes the terminal. T switches day/night. Esc closes the top window, then leaves the computer.

## Before going live

- Re-generate `public/og.png` if the hero changes.
- Optional: privacy-friendly analytics (e.g. Plausible) is not included; it needs an account, so add its script to `index.html` yourself and mention it in the Impressum text (`LegalWin` in `src/components/windows/contents.tsx`).
