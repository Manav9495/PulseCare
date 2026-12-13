# PulseCare — Design System

The reference PNG is used as reference only for content anatomy (section
order). The hero was first kept from the PNG, then redesigned (editorial
copy left, photo + overlapping glass booking form right) at the owner's
request. Colour comes from the supplied
Ocean Breeze palette (`IMG_2659.jpg`): primary `#0B3D91`, secondary
`#3BA7F2`, tertiary `#7FE7D6`, background `#E8F6FF`.

## Direction

- **Product.** Book pathology tests, radiology tests and health
  checkups at home or at a partner centre, with reports delivered to your phone.
- **Character.** Blunt, clinical, calm.
- **World.** The printed lab report on a cool desk by the sea: ice-blue
  paper, ruled hairlines, tabular mono figures.
- **Moments.** (1) The redesigned hero — full-width photo shell (max 1950px),
  flush to the left screen edge with square left corners and 50px right
  corners, copy and booking form constrained to a 1350px inner container,
  carousel arrows/dots, and the Quick Test Booking card on the photo.
  (2) One phone in the app
  section showing a real lipid report with bars. Nothing else is decorated.
- **Signature.** Accession codes (`PC-P-001`, `PC-R-004`, `PC-H-001`) in IBM
  Plex Mono on every test and package, plus numbered sections (`01 — Pathology tests`,
  `02 — Radiology tests`) on ruled ledger rows.

## What changed below the hero (v2 vs PNG and vs v1)

- Category cards → a single ruled index bar (`01 Pathology tests …`).
- Photo-card test grids → grouped ruled ledgers: each test family (X-Ray,
  MRI, Thyroid…) is a row with thumb, code, sample/report meta and a `from`
  price; it expands to its bookable sub-tests with per-test price and Add
  button. Counts and an Expand all control sit above the ledger, and
  filtering auto-opens matching families. Catalogue sections use a sticky
  left rail (radiology rail flips right on desktop).
- Diagonal banner with tilted phones → one quiet white panel, one
  straight phone, deep-blue store buttons.
- Partner pitch + repeated form → ruled trust rows beside a reception-desk
  booking slip.
- Four equal pricing cards → full-width ruled rows; the popular package is
  the single inverted deep-blue row.
- Numbered step cards → one ruled flow with a detail strip underneath.
- Three equal testimonial cards → one large deep-blue quote + two stacked cards.
- Gold block → deep-blue panel with price rows and a straight white membership
  card built in code (aqua used only on the card + highlights on dark).
- Photo blog cards → editorial ledger rows (date / title / thumb / arrow).
- Wall of city links → two-column numbered index with an accordion panel.
- Footer → dark inset panel (deep-blue gradient, dotted texture, 28px radius):
  brand + email pill, Useful Links, Our Services, Opening Hours, a
  Medical Address / Email / Call band (placeholder number), circular socials
  and a circular back-to-top.

## Tokens (`css/tokens.css`)

| Role | Token | Value | Use |
| --- | --- | --- | --- |
| Background | `--paper` | `#E8F6FF` | Ocean Breeze background (palette exact) |
| Card | `--surface` | `#FFFFFF` | Form, rows on hover, panels |
| Raised | `--surface-2` | `#DDEFFD` | Alt sections, thumbs, chips off-state (derived) |
| Ink | `--ink` | `#0B2447` | Primary text, darkened primary (14.0:1 on paper) |
| Ink 2 | `--ink-2` | `#36546F` | Secondary text (derived) |
| Muted | `--muted` | `#4F6A82` | Captions, meta (derived, 5.0:1+ on white) |
| Line | `--line` | `#BFDDF6` | Ruled hairlines (derived) |
| Primary / Dark | `--coal`, `--accent` | `#0B3D91` | Palette primary exact: buttons, popular row, Gold panel, featured quote. White on it = 10.0:1 |
| Secondary | `--sky` | `#3BA7F2` | Palette secondary exact: chart bars. Highlights only, never body text (2.6:1 on white) |
| Tertiary | `--aqua` | `#7FE7D6` | Palette tertiary exact: highlights on dark (6.8:1 on primary), membership card chip/border |

## Type

- **Archivo** 400/500/600 for interface and headings below hero; **IBM Plex
  Mono** 400/500 for codes, prices and meta. Tabular figures everywhere.
- Hero headline is Archivo 800 with an aqua underline accent on
  "personalized" (documented waiver of the 400–600 rule for the hero only).
- Scale: display `clamp(2rem, 3.6vw, 3.25rem)`, h2 `clamp(1.75rem, 3vw, 2.5rem)`,
  body 1rem/1.55, small 0.875rem. Sentence case; no tracked uppercase labels.

## Spacing, radius, motion

- 4px spacing grid. Equal things, equal sizes.
- Radius by nesting: controls 8px, cards 16px, panels 20px, hero photo
  shell 0 / 50px (square at the screen edge, soft on the content side).
- One easing (`--ease-out`), 160ms feedback / 280ms entrance. Transform and
  opacity only; movement on hover capped at 2px. Entrance is one 12px
  fade-rise on scroll, disabled under `prefers-reduced-motion`, visible with
  JS off.

## Components

Glass sticky header (PulseCare pulse wordmark, glass pill nav — Home ·
About Us · Pathology Tests + Radiology Tests, each with a full-width glass mega menu and
scroll-spy, Health Packages, basket icon, Login, primary call-back) · redesigned hero
(editorial copy, glass badges, glass booking form with category tabs and a
live price/report summary) · category
index · catalogue rail + grouped test
ledger (search, filter chips, expandable families with sub-test Add toggles,
Expand all) · app panel with code-built phone ·
trust rows + partner form · package ledger · steps flow · stories ·
Gold panel + card · blog ledger · city index accordion · FAQ accordion ·
dark inset footer panel with contact band.
Basket drawer and booking confirmation use native `<dialog>` semantics.

## Accessibility floor

Skip link, landmarks, one `h1`, no skipped heading levels, real
`<button>`/`<a>` controls with visible `:focus-visible`, 44px targets,
labelled fields with inline errors, `aria-expanded` accordions, `aria-live`
basket count and toast, descriptive alt text.

## Files

- `index.html` — page in reference section order; hero redesigned
- `css/tokens.css` — colour/type/spacing tokens (single source)
- `css/base.css` — resets, type, buttons, fields
- `css/app.css` — header, hero, ledger system, panels, dialogs, footer
- `js/data.js` — demo catalogue (tests, packages, blogs, cities)
- `js/app.js` — rendering, search/filter, basket, booking, accordion, reveal

Demo data in `js/data.js` is plausible placeholder content. Replace prices,
people, counts and photos with verified PulseCare content before production.
