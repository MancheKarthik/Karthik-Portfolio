# Karthik Manche · Portfolio

Personal portfolio of **Karthik Manche**, Full Stack Developer based in Navi Mumbai, India.

Built with **Next.js 15**, **React 19**, **TypeScript**, **SCSS** and **GSAP** (ScrollTrigger, SplitText, Flip, DrawSVG, MotionPath). The hero drawing, Connected Systems, is inline SVG; there is no WebGL and no scroll hijacking.

## Sections

Hero, About, Selected Projects, Experience & Education, Tech Stack, Beyond the Code (gallery), Contact. The resume viewer lives at `/cv`.

## Editing content

| What | Where |
| --- | --- |
| Name, copy, socials, projects, timeline, tech stack | `src/data/portfolio.ts` |
| Artwork | `src/data/gallery.ts` |
| Contact questions and answers | `src/data/contactFlow.ts` |

- **Add an artwork**: put the image in `public/art/` and add an entry to `artworks`. The first one replaces the empty wall; filters appear once two categories have work.
- **Fill in a project**: add `problem`, `solution`, `features`, `pending`, `challenges`, `architecture`, `stack`, `link`, `github`, `shots` or `video` to its entry. The case study only shows what is there, and screenshots or a video replace the illustration. `featured` projects join the scroll-driven stack, in the order they are listed; the rest go in the archive. Screenshots go in `public/projects/`, ideally 1600px wide or more.
- **Add a photograph**: set `about.portrait`.
- Add your LinkedIn / GitHub URLs in `hero.links` for the hero, and in `socials` for the menu and footer (empty links are hidden).
- Replace `public/Karthik_resume.pdf` to update the resume.

## Design system

- **Tokens**: colours, type scale, spacing and motion are CSS variables in `src/styles/_tokens.scss`. Durations and easings are mirrored in `src/lib/gsap.ts`.
- **Type**: Mona Sans is the voice of the site. Newsreader appears only on the artist's side of it.
- **Motion**: add `data-reveal="lines" | "up" | "rule"` inside a section that calls `useReveals`. Content is visible without JavaScript, and everything respects `prefers-reduced-motion`.

## Contact email

Enquiries go through the server route in `src/app/api/contact/`. Copy `.env.example` to `.env.local` and set `RESEND_API_KEY` to send with [Resend](https://resend.com). Without a key the server relays through FormSubmit. Rate limiting is held in memory per server instance.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Deploy

- **Netlify**: configured in `netlify.toml`.
- **Vercel**: import the repo, no configuration needed.
- **GitHub Pages**: `npm run build:pages` produces a static export served from `/karthik-portfolio` (see `next.config.ts`). It has no server, so the contact flow ends by opening the visitor's email app.

## Credits

Originally based on an open-source MIT-licensed portfolio template; see [LICENSE](LICENSE). Fonts are under the SIL Open Font License (`src/app/fonts/OFL.txt`); brand icons are from Simple Icons (CC0).
