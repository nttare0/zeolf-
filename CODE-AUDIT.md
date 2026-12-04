# ZEOLF — error & dead-code audit

**Branch:** `arena/9cd932e9-zeolf` @ `e240120` · **Date:** 30 Nov 2026 · **Read-only audit — nothing was changed**

Reproduce with:

```bash
npx tsc --noEmit            # 51 type errors
npm run build               # succeeds (errors above do not block the build)
```

---

## 1. Headline numbers

| Metric | Count |
|---|---|
| TypeScript errors (`tsc --noEmit`) | **51** |
| Files with zero inbound imports | **49** of 114 (→ **42 genuinely dead** after excluding 5 entry points + 2 `.d.ts`) |
| Declared npm dependencies never imported | **5** |
| Packages imported but *not* declared (latent build breaks) | **8** |
| Functional bugs found at runtime | **6** |
| `console.log` left in shipped code | **16** client + 53 server |
| Committed backup/snapshot files | **40 files, 1.3 MB** (contains DB + session dumps) |

None of this breaks the live site today — the build only bundles what's reachable. It's maintenance debt plus a few real bugs.

---

## 2. TypeScript errors — 51

### 2.1 Missing modules for unused UI components — 32 errors

31 shadcn-style components import packages that are **not installed**. They're all unreachable, so Vite never resolves them; but the moment anyone imports one (or runs `tsc`), it fails.

`@radix-ui/react-accordion`, `-alert-dialog`, `-aspect-ratio`, `-avatar`, `-checkbox`, `-collapsible`, `-context-menu`, `-dropdown-menu`, `-hover-card`, `-menubar`, `-navigation-menu`, `-popover`, `-progress`, `-radio-group`, `-slider`, `-switch`, `-toggle-group`, `react-day-picker`, `embla-carousel-react`, `recharts`, `cmdk`, `vaul`, `input-otp`, `react-resizable-panels`

**Fix:** delete the 31 files (§3.1). Cheaper and safer than installing ~24 packages for components nothing renders.

### 2.2 Real null-safety bug — 5 errors

```
client/src/hooks/useAuth.ts(69,43) TS18047: 'res' is possibly 'null'
… 69,55 · 71,12 · 72,57 · 82,26
```
`let res = null` is assigned inside a retry loop; every later access (`res.ok`, `res.json()`) is unguarded. If all 3 retries fail the code path can throw a `TypeError` instead of returning "unauthenticated".

### 2.3 Type-unsafe dispatch — 1 error

```
client/src/pages/resources.tsx(45,14) TS2345: AsyncThunkAction is not assignable to UnknownAction
```
`dispatch(fetchSocialPosts())` — the store types don't line up. Runs at runtime, but it's masking a broken feature (§4.2).

### 2.4 Build-config type errors — 2 errors

```
server/vite.ts(29,61) TS2554: Expected 1 arguments, but got 0        # logLevel() call signature—file is dead code
vite.config.ts(38,24) TS2769: No overload matches this call          # transform() returning {code, map:{mappings}} vs TransformResult
```
Both are type-level only; the build still completes. Deleting `server/vite.ts` removes one outright.

### 2.5 Implicit `any` in unused components — 11 errors

`chart.tsx` (4), `calendar.tsx` (3), `input-otp.tsx` (2), plus `AppointmentManagement.tsx` missing `@hookform/resolvers/zod`. All attached to dead files.

---

## 3. Unused code

### 3.1 Thirty-one unused `ui/` components — 184 KB

`accordion, alert, alert-dialog, aspect-ratio, avatar, breadcrumb, calendar, carousel, chart, checkbox, collapsible, command, context-menu, drawer, dropdown-menu, hover-card, input-otp, menubar, navigation-menu, optimized-image, pagination, popover, progress, radio-group, resizable, scroll-area, sidebar, slider, switch, table, toggle-group`

Every one has **zero inbound imports**. They're the reason for all 32 "cannot find module" errors.

### 3.2 Unused pages & modules — 21 KB

| File | Why it's dead |
|---|---|
| `client/src/pages/admin.tsx` | Not routed — `App.tsx` routes `/admin` to `admin-simple` |
| `client/src/pages/AdminEventForm.tsx` | Imported by nothing |
| `client/src/pages/AdminResourceForm.tsx` | Imported by nothing |
| `client/src/lib/authUtils.ts` | Imported by nothing |

Because `admin.tsx` is unreachable, these are dead too: `components/AppointmentManagement.tsx`, `components/ResourceManagement.tsx`, `components/AdminActionLog.tsx`, `components/ActionButtons.tsx` (one export still used by `admin-simple`).

### 3.3 Unused / superseded server modules — 41 KB

| File | Status |
|---|---|
| `server/storage.ts` | Entire legacy Drizzle `IStorage` implementation — nothing imports it |
| `server/db.ts` | Only imported by the dead `storage.ts`; excluded from `tsconfig` |
| `server/storage/sqlite.ts` | Older SQLite implementation; nothing imports it |
| `server/storage/index.ts` | Re-export barrel; nothing imports it |
| `server/storage/types.ts` | Nothing imports it |
| `server/vite.ts` | Vite dev middleware for a server-rendered setup that no longer exists |
| `server/utils/backup.js` | Not referenced by any script |
| `server/delete-admin.js` | One-off maintenance script |
| `scripts/create-test-appointment.ts` | One-off seeding script |

### 3.4 Snapshots committed to git — 32 KB + 1.3 MB

```
server/routes.ts.bak        19 KB   old version of routes.ts (references counterRoutesSetup — no longer exists)
server/routes.ts.new        11 KB   another abandoned rewrite
backups/ (40 files)        1.3 MB   40 dated DB + session-store dumps from 2025-09-05
backup-data.js              4 KB    ad-hoc dump script
```

⚠️ **`backups/*/sqlite.db` contains real appointment records (names, emails, notes) and `sessions.sqlite` contains session rows.** They are tracked in a public GitHub repo. This is a privacy exposure, not just clutter.

### 3.5 Unused dependencies — 5 packages

| Package | Refs |
|---|---|
| `axios` | 0 (client uses `fetch`, `apiRequest`) |
| `lodash` | 0 |
| `node-fetch` | 0 |
| `sqlite` | 0 |
| `sqlite3` | 0 (app uses `better-sqlite3` + `connect-sqlite3`) |

Also: `nanoid` becomes unused once `server/vite.ts` is deleted.

*Not* unused, despite appearances: `drizzle-orm` / `drizzle-zod` are still pulled in by the **live** `server/routes.ts` (`insertAppointmentSchema`), and `cross-env` / `concurrently` / `typescript` are used by npm scripts and tooling.

### 3.6 Debug artifacts in shipped code

- `client/src/components/ToastTest.tsx` — mounted unconditionally in `App.tsx`, renders an empty fixed overlay
- 16 `console.log` in client code (e.g. `console.log('Slides:', slides)` runs on every hero render)
- 53 `console.log` in server code, including `console.log("[DEBUG] Session on POST …", req.session)` — **that logs session objects on every request**
- Two competing toast systems mounted at once (`ui/toaster` + `CustomToast`)

---

## 4. Functional bugs (not type errors)

### 4.1 Missing pages redirect to the admin login — confirmed live
`useAuth()` redirects any path outside its `publicRoutes` whitelist to `/login`, so `/does-not-exist` shows "Admin Login" instead of the `NotFound` page that already exists.

### 4.2 "Latest Updates" can never show anything — confirmed
`client/src/slices/socialPostsSlice.ts` fetches **`/api/admin/social-posts`** (admin-only, `isAdmin` middleware). Public visitors always get 401, so the Resources page reports *"Showing 3 resources and 0 posts"* even though the database holds 2 posts, 1 of them published. There is no public `/api/social-posts` route at all (the URL 404s).

### 4.3 Contact form can submit twice
The submit `<button type="submit">` also calls `form.requestSubmit()` in `onClick` → the submit handler can fire twice per click.

### 4.4 Contact form `<Select>` breaks keyboard navigation
`SelectContent` wraps the items in a plain `<div>` where Radix expects `SelectViewport`; arrow keys/typeahead depend on that structure. Its `<Label htmlFor="industry">` also points at nothing (no matching `id`).

### 4.5 Dead interactive elements
`/resources`: "Browse All Resources" and "Subscribe to Updates" are buttons with **no handler**. Footer + form: Privacy Policy and Cookie Policy are `href="#"`.

### 4.6 `useAuth` fires on every page
Instantiated separately in `Navigation`, `ProtectedRoute` and `Login` — each with its own state and its own `/api/auth/check` fetch; the 30-second throttle is per-instance so it doesn't prevent duplicate calls.

---

## 5. Suggested cleanup order (all deletions, no rewrites)

| Step | Action | Removes | Risk |
|---|---|---|---|
| 1 | Delete the 31 unused `ui/*` files | 32 TS errors, 184 KB | None — zero imports |
| 2 | Delete `admin.tsx`, `AdminEventForm`, `AdminResourceForm`, `authUtils.ts` + the 4 dead admin components | dead code, 1 TS error | None — not routed |
| 3 | Delete `server/storage.ts`, `server/db.ts`, `server/storage/{sqlite,index,types}.ts`, `server/vite.ts`, `server/utils/backup.js`, `server/delete-admin.js`, `scripts/create-test-appointment.ts` | 41 KB, 2 TS errors | None |
| 4 | Delete `routes.ts.bak`, `routes.ts.new`, `backup-data.js`, `backups/` | 1.33 MB, **PII removed from public repo** | None (git history still holds copies — see note) |
| 5 | Uninstall `axios`, `lodash`, `node-fetch`, `sqlite`, `sqlite3` | 5 deps, faster installs | None |
| 6 | Fix `useAuth` null checks, wire the public posts endpoint, remove `console.log`s + `ToastTest` | 5 TS errors + 3 bugs | Low |

> Note on step 4: `git rm` removes the files from the current tree, but they remain in history. If the appointment data matters, the repo should be treated as having had that data exposed.

After steps 1–5, `npx tsc --noEmit` drops from **51 errors to 7** (all real, all in live code: 5 in `useAuth`, 1 in `resources`, 1 in `vite.config.ts`), and the repo loses ~1.5 MB of dead weight.
