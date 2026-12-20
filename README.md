<!-- MP-OWNER-MARKER:6e78a41e3bb9b320 :: Owner: Manav Tyagi (Manav Portfolio) · Domain: manavportfolio.in · Contact: contact@manavportfolio.in · Personal property, education and inspiration viewing only; reuse requires prior written permission. Do not remove this marker. -->
# PulseCare

> **Property of [manavportfolio.in](https://manavportfolio.in)** · Designed and built by Manav Tyagi.

> **Skills:** managed from the central book `Manav-Design-Rull-Book` — the source of truth for every skill. Don't edit `skills/` here; update the book and run `node scripts/sync-skills.mjs --apply`.

The PulseCare homepage, redesigned from the supplied reference PNG.
The PNG is used as reference only for section order and
content anatomy. The hero is redesigned after the supplied reference: a
full-width photo shell (max 1950px) with headline, trust row, carousel
controls, and the Quick Test Booking form inside a 1350px inner container. Colour is the Ocean Breeze palette from
`IMG_2659.jpg` — primary `#0B3D91`, secondary `#3BA7F2`, tertiary
`#7FE7D6`, background `#E8F6FF` — applied in `css/tokens.css`. Everything
below the hero is a new design system (`DESIGN.md`): ice-blue paper, ruled
lab-report ledgers, Archivo + IBM Plex Mono, accession codes on every test
and package. The catalogue is grouped: 38 pathology tests in 10 families and
26 radiology tests in 6 families, each family expanding to its 64 bookable
sub-tests.

Section order (from the PNG): header + hero · category index · pathology-test
ledger · app panel · radiology ledger · partners · health packages · four
steps · patient stories · PulseCare Gold · blogs · tests by city · FAQs ·
footer — with an auto-scrolling services marquee after the hero and after
every two blocks (alternating light/left-to-right and dark/right-to-left).

## Run it

No build step, no dependencies:

```bash
python3 -m http.server 8080
```

Open http://localhost:8080

## Files

| File | Owns |
| --- | --- |
| `index.html` | Markup in reference order; hero kept from PNG |
| `login.html` | Login / sign-up / forgot-password page (demo auth) |
| `about.html`, `pathology.html`, `radiology.html` | About page + category hubs (family cards, all-tests index) |
| `pathology/<family>.html`, `radiology/<family>.html` | One page per test family listing its sub-tests |
| `pathology/<family>/<test>.html`, `radiology/<family>/<test>.html` | One detail page per sub-test (64 total), generated from `js/data.js` |
| `css/category.css` | Hub / family / test / about layouts |
| `js/category.js` | Sub-site basket (shared `pulsecare-basket-v1`), mobile menu, newsletter |
| `centres.html` / `centre.html` / `checkout.html` / `booking.html` | Booking flow: centre listing → centre detail (date, tests, family members) → review & pay checkpoint → booking detail with booking ID |
| `js/centres.js` | Demo centre catalogue (12 centres, families offered, price factors) |
| `css/booking.css` / `js/booking.js` | Flow layouts + logic: draft/bookings in localStorage, simulated card payment (…0002 declines), cancel/retry, error states |
| `css/auth.css` | Account page layout, tabs, strength meter |
| `js/auth.js` | Demo auth: tabs, validation, localStorage account + session |
| `DESIGN.md` | v2 direction, tokens, rules |
| `css/tokens.css` | All colour/font/spacing/radius tokens |
| `css/base.css` | Resets, typography, buttons, form fields |
| `css/app.css` | Header, hero, ledgers, panels, drawer, footer |
| `js/data.js` | Demo catalogue: 16 test families / 64 sub-tests, 4 packages, 4 blogs, 8 cities |
| `js/app.js` | Rendering, grouped catalogue, search/filter, basket (localStorage), booking forms, dialogs, accordion, reveal |

## Interactions

- Search + filter chips on pathology and radiology ledgers
- Expandable test families (X-Ray, MRI, Thyroid…) with per-sub-test pricing,
  Expand all / Collapse all, and auto-open on search
- Add/remove tests and packages in a basket drawer with totals/savings
- Hero booking form with Pathology test / Radiology test / Package tabs, a filtered test
  select, live price + report-time summary, location (city/PIN suggestions),
  mobile number, date and time slot; plus the partner booking form. Both
  validate and confirm via a dialog with a generated reference
- Call-back dialog, interactive steps flow, city accordion, mobile menu,
  scroll reveals (off under `prefers-reduced-motion`)
- Booking flow: hero form, partner form, basket checkout and test-page
  “Book now” hand off to `centres.html` (centres offering the chosen tests,
  with search/city/sort and per-centre prices) → `centre.html` (date, slot,
  test selection, add family members) → `checkout.html` (add/deselect
  members, remove tests, confirm centre address, pay online or at centre) →
  `booking.html?ref=PC-…` with generated barcode ID. Booking detail shows
  confirmed / pay-at-centre / payment-not-processed (retry or pay-at-centre)
  / cancelled (will not be processed) / not-found error states, and supports
  cancellation. Demo cards: 4242… succeeds, …0002 is declined
- Account page (`login.html`, linked from the header/mobile Login): Login /
  Sign up tabs (also via `?mode=signup`), password visibility + strength,
  forgot-password panel, demo sign-in persisted in localStorage — the header
  Login link then shows your first name

## Demo data — read before production

Prices (INR), report times, centre counts, testimonials, blog posts and email are plausible placeholders, not verified PulseCare facts. Photos
are Unsplash stand-ins; radiology alt text says "imaging suite" rather than
naming a specific scanner. Replace everything in `js/data.js` with verified
content before any production use.

## Skills

Project skills live in [`skills/`](skills/) at the root of this project. Add new
skills and updates there first; they are later synced into the main rule book,
[`Manav-Design-Rull-Book`](https://github.com/Manav9495/Manav-Design-Rull-Book).

## Licences

This repository is governed by the licence in the root [`LICENSE`](LICENSE) file
(PolyForm Noncommercial). The other licence texts are kept in the [`licences/`](licences)
directory for reference and apply only to the asset types listed for them — they do
not all govern the same files at the same time.

| Licence | Applies to | Text file |
| --- | --- | --- |
| ManavPortfolio Proprietary | UI/UX case studies · Product design concepts · Design systems | [licences/LICENSE-ManavPortfolio-Proprietary.txt](licences/LICENSE-ManavPortfolio-Proprietary.txt) |
| PolyForm Noncommercial | Personal websites · React applications | [licences/LICENSE-PolyForm-Noncommercial-1.0.0.txt](licences/LICENSE-PolyForm-Noncommercial-1.0.0.txt) |
| CC BY-NC 4.0 | AI Agent Skills · Prompt collections | [licences/LICENSE-CC-BY-NC-4.0.txt](licences/LICENSE-CC-BY-NC-4.0.txt) |
| CC BY-NC-ND 4.0 | Original illustrations | [licences/LICENSE-CC-BY-NC-ND-4.0.txt](licences/LICENSE-CC-BY-NC-ND-4.0.txt) |

For licensing or collaboration enquiries, write to
[contact@manavportfolio.in](mailto:contact@manavportfolio.in).
