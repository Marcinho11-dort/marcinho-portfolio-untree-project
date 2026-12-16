# Creative developer portfolio

A bilingual (English / Russian) portfolio for a creative full-stack developer, built
with Next.js 16, React 19, TypeScript, Tailwind CSS v4 and Motion.

It's designed as a product rather than a template: an interactive hero, editorial
project case studies, and **Project Blueprint**, a five-step tool that turns a
visitor's idea into a structured project brief and hands it to the contact form.

## What's inside

| Area | Details |
| --- | --- |
| Intro | CSS-only loader (once per session, skipped for reduced motion), headline reveal |
| Hero | Interactive "alignment field" canvas: loose strokes snap into a grid of registration crosses around the cursor; touch and idle modes; pauses off-screen |
| Selected work | Asymmetric editorial layout, SVG covers with pointer parallax, drawing-sheet numbering, honest status badges (Live / Sample entry) |
| Featured case study | Project Blueprint, told in eight chapters: problem, research, decisions, interactive architecture diagram, real code excerpt (read from the source at build time), real screenshots, results |
| About, Services | Editorial introduction and principles; services grouped by the client's starting point (accessible accordion that becomes tabs on large screens) |
| Tech stack | Interactive dependency graph with category filters and per-technology notes |
| Process | Six-stage timeline with sticky stage ruler (desktop) and progress rail (mobile) |
| Project Blueprint | Reducer-driven 5-step brief builder with validation, adaptive feature suggestions, local draft, Markdown export, copy, and hand-off to the contact form. No price or deadline estimates, by design |
| Contact | Validated inquiry form (client + server), `/api/contact` route sending through Resend, honeypot, rate limit, honest error and fallback states |
| Signature interactions | Custom cursor with labels, inertial scrolling (Lenis), magnetic buttons, text reveals, page-transition curtain, scroll-spy navigation, accessible mobile menu |
| SEO | Per-page metadata, hreflang alternates, Open Graph images (generated per page and language), sitemap, robots.txt, JSON-LD, web manifest |
| Quality | WCAG-minded markup, keyboard support, `prefers-reduced-motion` respected everywhere, no layout shift, 30 Playwright tests including axe accessibility audits |

## Quick start

```bash
npm install
npm run dev          # http://localhost:3000
```

Production build:

```bash
npm run build && npm start
```

Requires Node.js 20.9 or newer.

## Make it yours

All content is typed data. You never need to touch a component to change text.

| What | Where |
| --- | --- |
| Name, email, location, time zone, availability, profile links | `src/content/profile.ts` |
| Projects (order, status, stack, links, cover art) | `src/content/projects.ts` |
| All text in English / Russian | `src/content/locales/en.ts`, `src/content/locales/ru.ts` |
| Technologies in the stack graph | `src/content/stack.ts` |
| Services grouping | `src/content/services.ts` |
| Blueprint product types and feature suggestions | `src/content/blueprint.ts` |

`ru.ts` must have exactly the same keys as `en.ts`. TypeScript reports anything
missing.

Run `npm run check:content` to list everything still left as a placeholder. It exits
with an error until the name, email, links and sample projects are replaced.

### Adding a real project

1. Add an entry to `src/content/projects.ts` with `status: "live"` and only links that exist.
2. Add its text under `projects["your-slug"]` in both locale files (title, category,
   summary, role, challenge, solution, outcome) and add the slug to `ProjectSlug` in
   `src/content/types.ts`.
3. Use one of the four cover compositions (`art`) or swap the cover for a screenshot
   (put the image in `public/work/your-slug/` and render it with `next/image`).

Never invent clients, results or numbers. The sample entries are labelled on the
site, excluded from the sitemap and marked `noindex` until you replace them.

## Contact form

The form posts to `src/app/api/contact/route.ts`, which validates again on the
server and sends the message through [Resend](https://resend.com):

```bash
cp .env.example .env.local
# then set:
RESEND_API_KEY=re_...
CONTACT_TO_EMAIL=you@your-domain.com
CONTACT_FROM_EMAIL="Portfolio <hello@your-domain.com>"   # domain verified in Resend
NEXT_PUBLIC_SITE_URL=https://your-domain.com
```

Without the Resend variables the route answers `503 not_configured`, and the form
tells the visitor that nothing was sent. It then offers your email address, a copy
button and a pre-filled email draft. The form never claims a message was sent unless
the provider accepted it.

## Deploy

**Vercel (recommended).** Import the repository, add the environment variables above
and deploy. Rewrites, redirects, the API route and Open Graph images work out of the box.

**Other Node hosts.** `npm run build && npm start` behind any reverse proxy.

**Static hosting.** The site can be exported (`output: "export"`) for hosts without a
server. In that case remove `src/app/api`, remove `rewrites`, `redirects` and `headers`
from `next.config.ts`, set `trailingSlash: true` and `images.unoptimized: true`, and
build with `NEXT_PUBLIC_CONTACT_MODE=static`. The form then validates and gives the
visitor the message to copy or email. English pages are exported under `/en/`, so
serve or copy them at the root.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run lint` | ESLint (Next.js core-web-vitals + TypeScript rules) |
| `npm run typecheck` | Generate route types and run `tsc` |
| `npm run test:e2e` | Playwright tests against a production build |
| `npm run check:content` | Pre-launch placeholder check |

### Tests

```bash
npx playwright install chromium   # first time only
npm run build
npm run test:e2e
```

The suite covers both languages, navigation, mobile menu focus management, every
interactive section, the whole Blueprint flow (including draft restore and hand-off),
form validation and states, the API contract, case studies, SEO files, reduced motion
and axe-core accessibility audits. To use an existing Chrome, set
`CHROME_PATH=/path/to/chrome`.

## Project structure

```
src/
  app/
    [locale]/            pages (root layout lives here: <html lang> per language)
      page.tsx           home
      work/[slug]/       case studies (+ per-page Open Graph image)
      opengraph-image.tsx
      not-found.tsx
    api/contact/         inquiry endpoint
    global-not-found.tsx 404 for unmatched URLs
    sitemap.ts, robots.ts, manifest.ts, icon.svg
    fonts.ts, fonts/     self-hosted variable fonts (Latin + Cyrillic subsets)
    globals.css          design tokens and global styles
  components/
    hero/                hero + alignment field canvas
    sections/            home sections
    blueprint/           Project Blueprint (logic.ts is pure and framework-free)
    case/                case-study layouts
    graph/               interactive node graph (stack + architecture)
    contact/             inquiry form
    navigation/          header, mobile menu, footer, transition links
    providers/           smooth scroll, page transitions, brief hand-off
    ui/                  shared primitives
  content/               all editable content
  lib/                   i18n, validation, SEO helpers, utilities
tests/                   Playwright end-to-end and accessibility tests
docs/DESIGN.md           design system, concept and build plan
```

## Internationalization

English is served at the root (`/`, `/work/...`) and Russian under `/ru`. Internally
both are rendered by `app/[locale]`: `next.config.ts` rewrites root paths to the `en`
segment and redirects `/en/...` to the canonical root URLs. Every page declares
`hreflang` alternates and the sitemap lists both languages.

## Design

See [`docs/DESIGN.md`](docs/DESIGN.md) for the concept ("the drafting table"), tokens,
type, layout rules and the review against the brief. Fonts: Unbounded, Onest and
JetBrains Mono, all under the SIL Open Font License (see `src/app/fonts/OFL-LICENSES.txt`).

## Pre-launch checklist

- [ ] `src/content/profile.ts`: name, email, location, time zone, availability, links
- [ ] Replace the two sample projects with real work (or remove them)
- [ ] Add a repository link to the portfolio project if the code is public
- [ ] Review the About copy so every sentence is true for you
- [ ] Remove any technology you don't actually use from `src/content/stack.ts`
- [ ] Set `NEXT_PUBLIC_SITE_URL`, `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`
- [ ] Send yourself a test inquiry from the deployed site
- [ ] `npm run check:content` passes
