# ZEOLF website — design, accessibility & quality review

**Scope:** live build at https://zeolf-platform.vercel.app (deployment `dpl_HrhU28EXPQz5Saq6cgdWgpgzenHv`, commit `e240120`)
**Pages inspected:** `/`, `/services`, `/industries`, `/innovation`, `/partners`, `/resources`, `/contact`, `/terms-of-service`, `/login`, plus a deliberate 404 URL
**Method:** rendered each page, read the React source, and measured colour contrast / asset weights directly (no automated scanner was available, so findings are hand-verified against WCAG 2.2 AA)
**Review date:** 30 Nov 2026 — read-only, nothing was changed

---

## Scorecard

| Area | Score | One-line verdict |
|---|---|---|
| Visual design | **7.5 / 10** | Clean, consistent, modern — but it reads as a generic SaaS template, not a distinct brand |
| Accessibility | **4 / 10** | Solid colour contrast, but ~10 AA failures incl. blocked zoom, autoplay, unnamed buttons |
| Performance | **4.5 / 10** | 564 KB of JS, 4.7 MB images, fonts loaded twice, third-party script on every page |
| Content & credibility | **3 / 10** | Named partner claims (MIT, Tesla, NIH), leftover "TechFlow" branding, test data live |
| SEO | **4 / 10** | One shared `<title>`, no robots/sitemap, no per-page metadata, no structured data |
| Usability & mobile | **6.5 / 10** | Responsive and readable; but 404 redirects to login, several dead buttons |
| Code hygiene | **6 / 10** | Typed and working, but debug logs, a test component and a double-submit risk ship to prod |

### Overall: **5.2 / 10** as a public production site — **~7.8 / 10** after the P1 list below

It *works* now. The gap is polish and honesty of content, not functionality.

---

## 1. Visual design — 7.5 / 10

**Working well**
- Coherent system: Inter, slate/blue palette, one accent gradient, consistent 8px spacing rhythm, `max-w-7xl` container everywhere.
- Clear hierarchy on every page: eyebrow → H1 → lead paragraph → card grid → CTA band.
- Cards, hero and CTA bands share one visual language across 6 marketing pages — no page looks like it belongs to another site.
- Nice touches: gradient text on the hero headline, blurred floating orbs, `hover:scale-105` CTA affordances.

**Holding it back**
- **Template signature.** Blue-gradient hero + "Innovation that Transforms Industries" + three stat blocks is the default B2B innovation template. Nothing is distinctly ZEOLF (no logo lockup in the hero, no Rwandan/African context, no team, no real facility imagery).
- **Hero is `min-h-screen` with a 600 px carousel** — above-the-fold content is almost entirely chrome; on a 1440×900 screen the first service card is below the fold.
- **Repetition.** Services page repeats the identical sub-heading "Professional R&D Solutions" under all six cards; Partners repeats "Active Partners" as the label on 50+, 150+ and 25+ blocks.
- **Rhythm fatigue.** Industries, Innovation, Partners and Services all use the same 3-column card grid with the same weight — long pages with no visual break.
- Admin pages are unstyled compared to the marketing site (plain form on `bg-slate-100`), so the product feels split in two.

---

## 2. Accessibility — 4 / 10

**Good** (verified, not assumed)
- `lang="en"` present; every one of the 10 `<img>` elements has a non-empty `alt`.
- Main form fields use real `<label for>` + `id` pairs, visible `*` markers and native `required`.
- Focus rings are defined in the design system (`focus-visible:ring-2 ring-offset-2`).
- **Contrast is largely compliant.** 13 of 14 colour pairs I measured pass AA, e.g. hero body `#dbeafe` on `#1e3a8a` = 8.49:1, nav links 10.35:1, button label on primary 4.95:1.

**Failures, by severity**

| # | Issue | WCAG | Where |
|---|---|---|---|
| A1 | `<meta name="viewport" content="… maximum-scale=1">` blocks pinch-zoom on mobile | 1.4.4 | `client/index.html` |
| A2 | Hero carousel auto-advances every 5 s with **no pause/stop control** | 2.2.2 | `hero-section.tsx` |
| A3 | Mobile menu button is icon-only with **no accessible name** | 4.1.2 | `navigation.tsx` |
| A4 | Mobile drawer is a Radix Dialog with **no `SheetTitle`/`SheetDescription`** → focus lands in an unnamed dialog | 4.1.2 / 2.4.3 | `navigation.tsx` |
| A5 | Footer "Admin" link at 3.07:1 — fails for 12 px text | 1.4.3 | `footer.tsx` |
| A6 | `<Button>` rendered **inside** `<Link>` → `<button>` nested in `<a>` (invalid, double tab stop, ambiguous activation) — 6 occurrences in nav + hero | 4.1.2 / 2.4.4 | `navigation.tsx`, `hero-section.tsx` |
| A7 | Contact form: `<Label htmlFor="industry">` points at nothing (Radix trigger has no `id`) | 1.3.1 / 3.3.2 | `contact-section.tsx` |
| A8 | `SelectContent` wraps items in a plain `<div>` (Radix needs `SelectViewport`) → broken keyboard/typeahead | 2.1.1 | `contact-section.tsx` |
| A9 | Login page: `<label>` with no `htmlFor`, input with no `id`; error text has no `role="alert"`; page starts at `<h2>` (no `<h1>`) | 1.3.1 / 4.1.3 / 1.3.1 | `login.tsx` |
| A10 | Form success/error toasts have **no `role="status"`/`aria-live`** → never announced | 4.1.3 | `CustomToast.tsx` |
| A11 | SPA route changes don't move focus, announce the page, or update `document.title` (one title site-wide) | 2.4.2 / 2.4.8 | `App.tsx` |
| A12 | No skip-link past the 7-item nav | 2.4.1 | `App.tsx` |
| A13 | Carousel dots are 12×12 px with `title` only (below the 24×24 minimum target, no visible label) | 2.5.8 | `hero-section.tsx` |
| A14 | No `prefers-reduced-motion` handling for the autoplay, `scale` hovers and 1 s opacity fades | 2.3.3 | global |
| A15 | Heading order skips levels: `h1` → `h3` (hero stats/slides), `h4` used as card titles | 1.3.1 | most pages |

Also: inactive carousel slides stay in the DOM at `opacity-0`, so a screen reader reads all three slide titles and descriptions before the user reaches the content.

---

## 3. Performance — 4.5 / 10

| Metric (measured) | Value | Comment |
|---|---|---|
| Main JS bundle | **516 KB** (`index-DW8vHbjw.js`) + 48 KB vendor | ~170 KB gzip; Redux Toolkit + react-redux + `react-icons` are pulled in for what is mostly static content |
| CSS | 72 KB | fine |
| Largest images in `attached_assets` | **4.7 MB, 4.7 MB, 4.2 MB, 4.2 MB, 3.5 MB** | served as-is, no resizing, no WebP/AVIF |
| Hero images | ~200 KB each × 3, all loaded eagerly in one `<img>` per slide | no `srcset`, no `sizes` |
| Fonts | Google Fonts requested **twice** — `<link>` in `index.html` *and* `@import` in `index.css` | duplicate render-blocking request, no `preconnect` |
| Third-party | `https://replit.com/public/js/replit-dev-banner.js` loaded in production | dev-only script, unexplained on a live business site |
| `loading="lazy"` | used on **2** images site-wide | everything else is eager |
| `width`/`height` on images | none | layout shift risk on every image |

Because media is streamed through a Lambda (`api/assets.js`) rather than the CDN, every hero image is a cold-start-sensitive function invocation instead of an edge hit.

---

## 4. Content & credibility — 3 / 10 (highest-risk area)

This is the section I'd fix first, because it's a legal/reputational exposure, not a polish issue.

- **Named partnerships that ZEOLF may not have.** `/partners` lists "MIT, Stanford, Oxford, ETH Zurich, Tokyo University", "Tesla, Johnson & Johnson, Google, NIH, DOE, European Commission" and case studies citing "reducing treatment time by 50%", "$500M market opportunity", "$2B+ value created". If these aren't real and documented, this is misrepresentation on a live commercial site.
- **Wrong company name, twice.** `/partners` has a section titled **"Why Partner with TechFlow?"**; the `/contact` FAQ asks **"What makes TechFlow different from other R&D firms?"** — template leftovers from whatever site this was built from.
- **Placeholder data published.** `/resources` publicly lists **"Test Resource — This is a test resource"** by **"Test Author"**, marked "Published".
- **Contradictory geography.** Contact FAQ claims offices in "North America, Europe" and "partnerships across Asia-Pacific", while the site's actual presence is KK31Ave, Kicukiro, Kigali.
- **Unverifiable statistics everywhere:** 500+ projects, 100+ researchers, 50+ awards, 95% success rate, 60% faster TTM, "$2M+ market value created" — no source, no date.
- **Stale footer:** "© 2017 ZEOLF".
- **Dead links:** Privacy Policy (`#`), Cookie Policy (`#`) — and no privacy policy page exists at all, though the form says "you agree to our Privacy Policy".
- **Dead buttons:** `/resources` "Browse All Resources" and "Subscribe to Updates" have no handlers.
- **Empty states shipped:** `/resources` shows "No posts found matching your search", "No upcoming events", "0 Published" in two category cards.

---

## 5. SEO — 4 / 10

- **One `<title>` for the whole site** (`ZEOLF - Advanced R&D Solutions`); `/services`, `/contact`, `/partners` are indistinguishable in a browser tab, in search results and to screen readers.
- No per-route `<meta name="description">`, no canonical URLs.
- `og:url` points to **`https://zeolf.com`** while the site is served from `zeolf-platform.vercel.app`; **`og:image` is missing entirely** → no preview card on WhatsApp/LinkedIn/X.
- No `robots.txt`, no `sitemap.xml`.
- No structured data (`Organization`, `LocalBusiness` with the Kigali address/phone, `Service`).
- All content is client-rendered; crawlers get a shell HTML (Vercel serves the same `index.html` for every route), so nothing is indexable beyond the meta tags.
- Unknown URLs **redirect to `/login`** instead of returning a real 404 with `noindex` — see below.

---

## 6. Usability & mobile — 6.5 / 10

**Bugs**
- **The 404 page can never be shown.** `useAuth()` in `client/src/hooks/useAuth.ts` redirects any path not in `publicRoutes` to `/login`, so `/does-not-exist` lands on "Admin Login". Confirmed live. Visitors hitting a stale link see a password box, and the existing `NotFound` component (which also still says *"Did you forget to add the page to the router?"*) is dead code.
- **Possible duplicate appointment submissions.** The submit `<Button type="submit">` *also* calls `form.requestSubmit()` in `onClick`, so a click can fire the submit handler twice.
- Every main CTA calls `window.location.href` inside an `<a>` → full page reload, discarding the SPA and re-downloading 516 KB of JS on each navigation.
- `/resources` search input appears to rely on placeholder text only (no label/`aria-label`).

**Working**
- Responsive grids degrade cleanly (1 → 2 → 3 columns); nav collapses to a sheet at `md`.
- Tap targets on primary CTAs and nav links are ≥44 px.
- Mobile sheet closes after navigating.
- Forms have sensible placeholders, help text and a confirmation checkbox before submit.

---

## 7. Code hygiene — 6 / 10

- 8 `console.log` calls left in client code (including `console.log('Slides:', slides)` on every hero render).
- `<ToastTest />` — a test component with an empty fixed overlay — is mounted in `App` in production.
- `useAuth()` is instantiated separately in `Navigation`, `ProtectedRoute` and `Login`; each has its own state and its own `/api/auth/check` fetch, so the 30 s throttle doesn't actually prevent repeated calls.
- Two competing toast systems (`useToast` + `CustomToast`) are both mounted.
- `server/vite.ts` has a standing TypeScript error (`Expected 1 arguments, but got 0`) that `tsc --noEmit` reports on every run.
- Admin UIs use `aria-label` well on inputs, but the admin area otherwise bypasses the design system.

---

## Priority list (nothing implemented — this is the recommendation)

**P1 — before this site is used commercially**
1. Remove or substantiate the named partner claims and the revenue/impact figures; fix "TechFlow" → ZEOLF in `/partners` and `/contact`.
2. Unpublish "Test Resource"; seed real content or hide empty sections.
3. Add a Privacy Policy (and Cookie Policy) page; wire the two dead links.
4. Make the admin password private (the seeded list is published in the public repo).
5. Fix the 404 → login redirect so missing pages show a real 404.

**P2 — accessibility AA blockers (≈1 day of work)**
6. Drop `maximum-scale=1`; add pause control + reduced-motion support to the carousel.
7. Give the mobile menu button and drawer accessible names; add `SheetTitle`.
8. Replace `<Link><Button/></Link>` with styled links; add `aria-current` for the active page.
9. Fix the industry `<Select>` label/viewport and the login label; add `role="alert"`/`aria-live` to error and toast output.
10. Add a skip link, per-route `document.title`, and focus management on navigation.

**P3 — performance & SEO**
11. Compress/resize the five 3.5–4.7 MB images, add `srcset` + `width`/`height` + `loading="lazy"`.
12. Load Inter once (drop the CSS `@import`), add `preconnect`, remove the Replit banner script.
13. Strip Redux/react-icons if the data flow allows; code-split the admin routes.
14. Add per-page titles/descriptions, `og:image`, `robots.txt`, `sitemap.xml`, and `LocalBusiness` JSON-LD for the Kigali address.

**P4 — polish**
15. Remove `console.log`s, `<ToastTest />` and the duplicate toast system.
16. Update the footer copyright, unify admin styling with the marketing site, fix the double-submit risk.
