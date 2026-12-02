# ronit.dev

Personal portfolio. Next.js 16 (App Router, Cache Components) + TypeScript + Tailwind 4.
Design references live in `design/`.

```bash
npm install
npm run dev     # http://localhost:3000
npm run build
```

## Where things are

| What | File |
| --- | --- |
| All content (name, projects, links, usernames) | `src/content/profile.ts` |
| Theme tokens, frame lines, hatch strips | `src/app/globals.css` |
| Hero: draggable letters + type guides | `src/components/Hero.tsx` |
| Claude mascot that walks/climbs the lines | `src/components/Mascot.tsx` |
| Glowing pixel-grid name in the footer | `src/components/PixelName.tsx` |
| Accent picker + footer | `src/components/Footer.tsx` |
| GitHub / LeetCode calendars (cached 1h) | `src/lib/activity.ts`, `src/components/ActivityGraph.tsx` |
| ⌘K palette, human/agent view | `src/components/Overlay.tsx` |
| Ask-about-me answers, `/llms.txt` | `src/lib/knowledge.ts`, `src/app/api/ask`, `src/app/llms.txt` |

## To fill in

In `src/content/profile.ts`: `github`, `leetcode`, `email`, `linkedin`, `bookCall`, `sourceRepo`,
project `live`/`source` links. Put `resume.pdf` in `public/`.

Project pictures: drop a screenshot (16:11 or 16:10, e.g. 1600×1100) in `public/projects/` and set
`image: "/projects/<name>.png"` on the project. Add `video: "/projects/<name>.mp4"` to get a play button
that opens the clip. `art` picks the hover poster: `swirl`, `sunburst`, `rings` or `waves`.
Stack names with an icon (see `src/components/TechIcons.tsx`) show as icons; others show as text.
The activity graphs show "sample data" until the usernames are set.
Optional: `GITHUB_TOKEN` env var to use the official GraphQL API instead of the public mirror.

## Mascot

Any element with `data-rail` is a line the mascot can stand on (`<Rule />` and `<HatchStrip />` add them).
To change lines it walks to the column's side line and climbs it. It follows the section in view,
runs towards the cursor when you hover near its line, and hops/talks when clicked.
