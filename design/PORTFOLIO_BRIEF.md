# Portfolio — build brief for Claude Code

The design mockup is in `design/Main.dc.html` (made in a design canvas). Treat it as the **visual reference only**. Rebuild it properly as a Next.js app; don't reuse its markup or its runtime.

## Stack
- Next.js (App Router) + TypeScript + Tailwind CSS
- Fonts: Geist (sans) and Geist Mono, via `next/font`
- Deploy on Vercel
- Content in one typed config file (`src/content/profile.ts`) that every section reads from

## Design tokens (match the mockup exactly)
- Background `#FAFAF9`, text `#18181B`, muted text `#52525B` / `#71717A`, borders `#E4E4E7`
- One accent: blue `#1F4FD1` (links, the activity graph, the mascot)
- Page column: max-width 880px, centered, with 1px vertical lines on both sides
- Background: a faint 32px graph-paper grid (`rgba(24,24,27,.045)`)
- Section dividers: full-width 1px lines with a small `+` mark where they meet the side lines
- Labels in mono, lowercase, like `/work`, `/experience`, `/activity`
- Buttons: 6px radius; primary is dark (`#18181B`), secondary is white with a border
- Dark mode: invert the same tokens (add later, after light mode is done)

## Sections (top to bottom)
1. **Nav:** `ronit.dev` wordmark, links (work, experience, contact), a ⌘K button
2. **Hero:** status line with a green dot ("open to AI engineering roles · delhi"), name, one-line pitch, short intro, buttons (Resume, Ask about me ⌘K, GitHub, LinkedIn)
3. **/work:** 2×2 grid of project cells that share borders. Each has a demo video or GIF, name, status, one-line description and stack line. Projects: Voice Review Agent, StockSense, AI Code Reviewer, AffectLens
4. **/experience:** one line each for HexaHealth (SWE Intern, summer 2026) and MAIT (B.Tech IT, 2023–2027)
5. **/activity:** GitHub contribution graph (live, via the GitHub GraphQL API, cached) next to LeetCode activity
6. **Contact:** "Hiring for AI or backend roles?" with a pre-filled `mailto:` link and a book-a-call link
7. **Footer:** the interactive pixel name (see below), copyright line

## Signature features
1. **Pixel name in the footer:** "RONIT" drawn in a 29×7 grid of square cells using a 5×7 pixel font with one blank column between letters. Letter cells are dark; the other cells have only a faint border. When the mouse moves over a cell, it fills with a random colour from `#1F4FD1 #16A34A #EA580C #DB2777 #CA8A04 #7C3AED`, then fades back after about 1.1s. Use CSS transitions, not per-frame React re-renders, so it stays smooth.
2. **Bobbin the mascot:** an original 12×13 pixel-art spool of blue thread with eyes (the exact SVG is in the mockup). It sits at one of 5 spots (hero, /work, /activity, contact, footer) with a speech bubble. Clicking it makes it hop to the next spot with a small landing bounce; it also bobs gently while idle. Improvement over the mockup: also make it follow the section in view while scrolling. Respect `prefers-reduced-motion`.
3. **⌘K command palette:** opens with ⌘K or `/`. Two modes: (a) jump to a section or download the resume, (b) type a question about me and get an answer generated from my resume and project notes (RAG), showing which document each answer came from. Add a mic button for voice input later.
4. **`j` easter egg:** a hidden overlay showing my skills in a North Indian kundli chart (design in `design/Kundli.dc.html`).

## Constraints
- Lighthouse 95+ on mobile; no heavy 3D or animation libraries
- Works at phone width: the 2-column grids stack to one column, the nav wraps
- Accessible: real buttons and links, keyboard focus states, and `aria-label` on the mascot and other icon-only buttons
- Keep API keys server-side (route handlers), and rate-limit the ⌘K endpoint

## Build order
1. Scaffold, design tokens, the grid frame and all static sections, with content from `profile.ts`
2. Pixel-name footer
3. Bobbin the mascot
4. ⌘K palette (navigation first, then the AI answers)
5. Live GitHub graph, then LeetCode
6. Kundli easter egg, then dark mode

## Content still to fill in
Real results for each project and for HexaHealth, live and source links, demo videos, the resume PDF, and the GitHub and LeetCode usernames.
