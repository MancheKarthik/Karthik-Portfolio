# Karthik Manche · Portfolio

Personal portfolio of **Karthik Manche**, Software Developer & Data Analyst based in Navi Mumbai, India.

Built with **Next.js 15**, **React 19**, **TypeScript**, **SCSS** (see `src/styles/`) and **GSAP** (ScrollSmoother, ScrollTrigger, Flip, MotionPath, DrawSVG, SplitText). One small raw WebGL shader draws the opening of the About section; there is no 3D library.

## Sections

- **Hero**: intro, rotating roles and a profile card
- **About**: "Logic meets imagination", how I work, career journey, and which tools went into which work
- **Projects**: pinned horizontal explorer on desktop, vertical on touch screens, with expandable case studies
- **Experience, Education and Tech Stack**
- **Beyond the Code**: art gallery with filters and a zoomable lightbox
- **Let's Build Something**: a short question-by-question contact flow
- **/cv**: in-site resume viewer with download

## Editing content

| What | Where |
| --- | --- |
| Name, contact details, socials, experience, projects, skills | `src/data/portfolio.ts` |
| Artwork | `src/data/gallery.ts` |
| About section copy | `src/data/identity.ts` |
| Contact questions and answers | `src/data/contactFlow.ts` |

- **Add an artwork**: put the image in `public/art/` and add an entry to `artworks`. Entries without `src` show as placeholders.
- **Fill in a project**: add `points`, `tags`, `link`, `github`, `image`, `video` or `screenshots` to its entry. A video or image replaces the drawn illustration.
- Add your LinkedIn / GitHub URLs in `socials` (empty links are hidden).
- Replace `public/Karthik_resume.pdf` to update the resume.

## Contact email

Enquiries go through the server route in `src/app/api/contact/`. Copy `.env.example` to `.env.local` and set `RESEND_API_KEY` to send with [Resend](https://resend.com). Without a key the server relays through FormSubmit. Rate limiting is held in memory per server instance.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Deploy

- **Vercel**: import the repo, no configuration needed.
- **GitHub Pages**: `npm run build:pages` produces a static export served from `/karthik-portfolio` (see `next.config.ts`). It has no server, so the contact flow ends by opening the visitor's email app.

## Credits

Originally based on an open-source MIT-licensed portfolio template; see [LICENSE](LICENSE).
