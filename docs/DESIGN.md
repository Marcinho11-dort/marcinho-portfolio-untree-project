# Design system and build plan

## Concept: the drafting table

A developer turns loose ideas into structure. The site borrows from technical
drawing: a graphite sheet, paper-white lettering, construction grids and title
blocks — plus one fluorescent marker, the colour of human decisions on a plan.

The signature moment is the hero **alignment field**: hundreds of loose strokes
drift at random until the cursor passes, then snap into a precise grid of
registration crosses. Structure follows attention.

## Tokens

| Token          | Value                    | Role                                   |
| -------------- | ------------------------ | -------------------------------------- |
| `ink`          | `#0f0f0e`                | Page background (deep graphite)        |
| `ink-raised`   | `#171716`                | Sheets, covers, inputs                 |
| `paper`        | `#ede8de`                | Primary text (warm off-white)          |
| `paper-dim`    | `#a8a297`                | Secondary text — 7.5:1 on ink          |
| `paper-faint`  | `#85807a`                | Tertiary text — 4.9:1 on ink           |
| `marker`       | `#ff4da6`                | The one electric accent — 6.3:1 on ink |
| `sage`         | `#8e9b85`                | Muted secondary (diagrams, art)        |
| `steel`        | `#7a8995`                | Muted secondary                        |
| `sand`         | `#bfae93`                | Muted secondary                        |

Marker is never used as a text background with light text: buttons on marker
use `ink` text (6.3:1).

### Type

- **Unbounded** (variable 200–900): display. Wide, modern, full Cyrillic. Set
  light (300) at large sizes with tight tracking.
- **Onest** (variable): body and UI. Designed with Cyrillic in mind.
- **JetBrains Mono** (variable): technical details only — technology names,
  code, timestamps, brief IDs.

All three are self-hosted with separate Latin and Cyrillic files, so English
pages never download Cyrillic glyphs.

Fluid scale (`--text-*` in `globals.css`): hero → display → title → subtitle →
lead → body (16px) → micro (12px).

### Shape rule

Structure is square, interaction is round: sheets, covers and fields have
square corners; buttons, chips and toggles are pills.

### Layout

12-column grid with fluid gutters. Content is left-aligned and asymmetric:
headlines hang from the left edge, supporting text sits on the opposite side of
the grid, project entries alternate their cover and text columns.

## Review against the brief

Before building, the plan was checked for generic defaults and revised:

- **Accent hue.** A near-black page with acid green or vermilion is the most
  common "creative developer" look. The brief fixes the dark ground and asks for
  one electric accent, so the hue went to fluorescent marker pink — the riso and
  redline-markup pink of editorial print.
- **Headline.** No single coloured word. The headline's personality comes from
  its scale, light weight and staggered line indents.
- **Labels.** Sentence case everywhere; no tracked capital eyebrows.
- **Numbering** only where content is a sequence or the brief asks for it:
  process steps, case-study chapters, Blueprint sheets and project sheets.
- **Motion budget.** One orchestrated intro (loader → headline rise); scroll
  motion only where it carries information (reading progress, process position,
  manifesto reading). Everything respects `prefers-reduced-motion`.

## Build plan (as executed)

1. Design system: tokens, fonts, base styles.
2. Layout shell: header, mobile menu, loader, cursor, smooth scroll, page
   transitions, footer.
3. Sections: hero, manifesto, work, about, services, stack, process, contact.
4. Project Blueprint (reducer-driven, five steps, brief export).
5. Case studies, contact API, SEO (metadata, hreflang, OG images, sitemap,
   robots, JSON-LD), 404.
6. Responsive passes at 360 / 390 / 834 / 1440 px, reduced motion, tests.
