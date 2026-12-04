# Vai Angola

> **Descobre mais. Vive Angola.** ("Discover more. Experience Angola.") A digital travel and discovery magazine for Angola.

A frontend engineering portfolio project: an editorial MVP with destinations, experiences, events, stories,
favorites and itineraries. **All content is demo content**: destinations have generic descriptions, events are
fictional, and generated SVG illustrations stand in for photographs. Nothing here is verified information about the
places shown, and the site is not deployed.

The interface language is **Portuguese (pt-AO)** by design; this README and the code are in English.

Per-phase status and decisions: [`PROJECT_STATUS.md`](PROJECT_STATUS.md).

## What it does

- **Editorial homepage** with a hero, featured destinations, browse by province, experiences, an events agenda and
  stories.
- **Destination discovery** (`/explore`): accent- and case-insensitive search, province filter (the 21 provinces from
  Law no. 14/24), categories, sorting and pagination. The state lives in the URL, so results are shareable and the
  form works without JavaScript.
- **Destination page** with an accessible gallery, categories, activities and related content (experiences, stories,
  events and other destinations).
- **Experiences** with province and category filters.
- **Events** with dates, a province filter and handling of finished events (hidden by default; a "days to go" status
  computed from today's date in Luanda).
- **Stories** with a reading page, a reading time computed from the text, and a related destination.
- **Favorites and itineraries** stored in the browser (`localStorage`): create, rename, delete with confirmation, add
  and remove stops, and reorder them with buttons (keyboard accessible).
- Empty states, a 404 page and an error page.

**Out of scope** (by design, per the project brief): bookings, payments, authentication, a backend, cross-device
sync, public reviews and AI recommendations.

## Screenshots

All screenshots show demo content (generated illustrations and fictional data). Image files are expected in
[`docs/screenshots/`](docs/screenshots/).

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/home-desktop.png" alt="Homepage on desktop"><br><sub>Homepage (desktop)</sub></td>
    <td width="50%"><img src="docs/screenshots/explore-desktop.png" alt="Destination discovery with filters on desktop"><br><sub>Destination discovery (desktop)</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/destination-desktop.png" alt="Destination page with gallery on desktop"><br><sub>Destination page with gallery (desktop)</sub></td>
    <td width="50%"><img src="docs/screenshots/events-desktop.png" alt="Events agenda on desktop"><br><sub>Events agenda (desktop)</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/story-desktop.png" alt="Story reading page on desktop"><br><sub>Story reading page (desktop)</sub></td>
    <td width="50%"><img src="docs/screenshots/itineraries-desktop.png" alt="Itinerary editor with reorderable stops on desktop"><br><sub>Itinerary editor (desktop)</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/favorites-desktop.png" alt="Favorites page on desktop"><br><sub>Favorites (desktop)</sub></td>
    <td width="50%"></td>
  </tr>
</table>

<table>
  <tr>
    <td width="25%"><img src="docs/screenshots/home-mobile.png" alt="Homepage on mobile"><br><sub>Homepage (mobile)</sub></td>
    <td width="25%"><img src="docs/screenshots/menu-mobile.png" alt="Open navigation menu on mobile"><br><sub>Navigation menu (mobile)</sub></td>
    <td width="25%"><img src="docs/screenshots/explore-mobile.png" alt="Destination discovery on mobile"><br><sub>Discovery (mobile)</sub></td>
    <td width="25%"><img src="docs/screenshots/favorites-mobile.png" alt="Favorites on mobile"><br><sub>Favorites (mobile)</sub></td>
  </tr>
</table>

## Tech stack

Next.js 16.4 (App Router, `cacheComponents`), React 19, TypeScript in strict mode, Tailwind CSS 4, Zod 4,
Vitest 4 + Testing Library + jsdom, `axe-core` and Playwright. No component or icon library: the heart icon is an
inline SVG. Fonts (Playfair Display and Manrope, OFL license) are bundled with the project, so there are no
third-party requests.

## Getting started

Requirements: **Node 20.9 or later** and npm.

```bash
npm install
npm run dev        # http://localhost:3000
```

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` / `build` / `start` | Development server, production build and production server |
| `npm run lint` | ESLint |
| `npm test` | Unit and integration tests (Vitest + jsdom). `npm run test:watch` runs them in watch mode |


Before running `tsc` for the first time, generate the route types with `npx next typegen` (or run `dev` / `build`).

### Environment variables

| Variable | Default | Purpose |
|---|---|---|
| `SITE_URL` | `http://localhost:3000` | Public address, used in the sitemap and metadata |
| `ALLOW_INDEXING` | off | Only the exact value `true` lets search engines index the site |

By default the site sends `noindex` and a `robots.txt` that blocks everything, because the content is fictional.

## Architecture

```text
src/
├── app/                  routes (groups (marketing) and (personal)), layout, 404, error, robots, sitemap, fonts
├── components/           layout, navigation, image/illustration, feedback and shared styles
├── features/
│   ├── destinations/     types, repository, pure search/filter/sort/pagination, URL parsing, gallery
│   ├── experiences/      filters and cards
│   ├── events/           status relative to today, listing, filters
│   ├── editorial/        articles, reading time
│   ├── personal/         favorites and itineraries: schema, storage, client store, components
│   └── home/             homepage sections
├── lib/                  constants (provinces, categories), date formatters, utilities
└── mocks/                deterministic demo data
tests/                    integration (jsdom), e2e (Playwright), utilities
docs/                     content guide and manual checklist (both in Portuguese)
scripts/                  accessibility and contrast audits
```

Key decisions:

- **Server-first.** Only components that need state or browser APIs are Client Components (menu, favorites,
  itineraries, gallery).
- **URL as state.** Search and filters are `GET` forms read on the server and validated with Zod; invalid values fall
  back to the defaults.
- **Pure logic outside the UI.** Search, filters, sorting, pagination, event status, reading time and every favorites
  and itinerary transition are pure, tested functions.
- **Safe persistence.** Stored state is versioned and validated on read. Damaged data is never deleted: a backup copy
  is kept, whatever is valid is recovered, and the page warns the user. Storage is an external store read with
  `useSyncExternalStore`, whose server snapshot matches the first client render, which avoids hydration mismatches.
- **Data behind an interface.** `DestinationRepository` lets you swap the demo data for an API without touching the
  components.
- **`cacheComponents` enabled.** Anything that reads the URL or the clock sits inside `<Suspense>`; "today" calls
  `connection()` before `new Date()`.

## Quality: what is verified and what is not

Results measured in a Linux environment with Node 22 (versions: Next 16.4.2, React 19.3.0, Tailwind 4.3.3,
TypeScript 5.9.3):

| Check | Result |
|---|---|
| `npm run lint`, `tsc --noEmit`, `npm run build` | pass |
| `npm test` | **168 tests in 17 files, all passing** |
| `axe-core` audit of the served HTML | **0 violations across 15 pages** |
| WCAG contrast (`npm run audit:contrast`) | **0 combinations in use below the minimum** (text ≥ 4.5:1; field borders and focus ring ≥ 3:1) |
| `npm run test:e2e` (Playwright, 40 tests) | **40/40 passed in one run on headless Chromium 153 (Linux)**, including `axe` with color contrast on 11 routes plus the open mobile menu, and no horizontal scroll at 360, 390, 768, 1024 and 1440 px on 11 routes |
| `npm audit --omit=dev` | 0 vulnerabilities in production dependencies |
| `npm audit` (everything) | 8 moderate, all in the lint toolchain (`eslint-config-next` → `typescript-eslint` → `minimatch`), development only |

Mutation checks were also done: deliberately breaking hydration or persistence makes the tests fail.

**Not verified:**

- **Lighthouse** (performance, accessibility, best practices, SEO) has not been measured. The brief's targets
  (90/95/95/90) are goals, not results. To measure SEO you need `ALLOW_INDEXING=true`, otherwise `noindex` lowers
  the score.
- **Other browsers and devices.** The Playwright suite only ran on Chromium; Firefox, WebKit/Safari and real touch
  devices were not tested.
- **Screen readers** and real-world keyboard use. Automated rules do not replace testing with people.
- **A systematic visual review** at 360, 390, 768, 1024 and 1440 px. Only the automated no-horizontal-scroll check
  was run at those widths.
- Deployment.


## Accessibility

What is implemented: semantic structure with landmarks and ordered headings, a "skip to content" link (rendered in
Portuguese as "Saltar para o conteúdo"), visible focus, labels on every field, buttons and fields with a minimum
height of 44 px (text links are smaller), errors announced with `role="alert"`, status messages with
`role="status"`, `prefers-reduced-motion` respected, and a menu, gallery and itineraries designed for keyboard-only
use. Contrast was computed and fixed (the `terracotta-deep` accent and the field borders were darkened to meet WCAG).

What is **measured**: automated `axe-core` rules (served HTML, components in jsdom, and a real browser) and the
contrast calculation. What is **not confirmed**: real use with a keyboard and screen readers, which automated rules cannot replace.


## Deployment

**Not done yet.** Suggested steps for Vercel (or any Node host):

1. Import the repository. The framework is detected as Next.js; use Node 20.9 or later.
2. Set `SITE_URL` to the final address. Leave `ALLOW_INDEXING` unset while the content is demo content.
3. Build and start (also on your own host): `npm run build && npm run start`.
4. After publishing, run Lighthouse and `npm run test:e2e` against the real address (`PORT` / `baseURL` in the
   Playwright config) and only then record the results.

## Licenses

Project code: choose a license before publishing. The Playfair Display and Manrope fonts are under the OFL license
(copies in `src/app/fonts/`).
