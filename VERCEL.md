# Deploying ZEOLF to Vercel

This project is a Vite React SPA plus an Express API. On Vercel it runs as:

- **Static client** built from `client/` into `dist/public` (served by the CDN).
- **One serverless function** at `api/index.ts` that mounts the same Express app
  (`server/app.ts`) used locally.
- **SQLite seed database** (`sqlite.db`) and uploaded images (`attached_assets/`)
  bundled with the function via `vercel.json` → `functions.includeFiles`.

## Vercel project

| Setting | Value |
| --- | --- |
| Project | `zeolf-platform` (`prj_z5AJezcyKP0nVGcz4IGu9k8lD7ti`) |
| Repo | `nttare0/zeolf-` |
| Build command | `npm run build` |
| Output directory | `dist/public` |
| Install command | `npm install` |
| Node version | 22.x |

Production URL: <https://zeolf-platform-nttare.vercel.app>
(also aliased as <https://zeolf-platform.vercel.app>)

## Environment variables (recommended)

Set these in **Vercel → Project → Settings → Environment Variables**:

| Name | Purpose |
| --- | --- |
| `SESSION_SECRET` | Signs session cookies. If unset a random secret is generated per instance, so logins reset whenever a cold start happens. |
| `ADMIN_PASSWORD` | Optional env-var login fallback. If unset only the bcrypt hashes stored in the database can log in (safer). |
| `ALLOWED_ORIGINS` | Optional comma-separated origin allowlist (same-origin requests always work). |

## Redeploying

The project is connected to GitHub. Push to the branch and either:

- click **Redeploy** on the latest deployment, or
- create a deployment from the Vercel API / dashboard for the branch.

`vercel.json` is committed, so build settings and rewrites come from the repo.

## Known serverless limitations

Vercel functions have a read-only filesystem except `/tmp`. The app copies the
committed `sqlite.db` seed to `/tmp/zeolf.db` on cold start (`server/db-path.ts`)
so reads work out of the box, but:

- Writes (appointments, resources, admin actions, uploaded hero images) live in
  that instance's `/tmp` and are **lost when the instance recycles**.
- Sessions are stored per instance, so a login can be dropped when a different
  instance handles the next request.

For durable production data, move the storage layer to Postgres/Supabase
(`DATABASE_URL` is already part of the project’s env conventions) or use an
external SQLite host (Turso/LibSQL).

## Local development

```bash
npm install
npm run dev:all      # API on :3000, Vite on :5000 (open http://localhost:5000)
```

Other useful scripts:

```bash
npm run server       # API only (tsx watch)
npm run build            # client → dist/public, then the serverless bundle
npm run build:server     # server bundle → dist/index.cjs (npm start)
npm run build:serverless # Express app → dist/serverless.cjs (Vercel function)
npm start                # production-style server serving dist/public
npm run smoke            # renders the built client in jsdom to catch blank pages
```

## Deployment architecture

TypeScript files under `api/*.ts` did **not** execute on this project (they
returned 500 while an identical plain-JS function returned 200), so the API is
served by two plain CommonJS functions:

- `api/index.js` — requires `dist/serverless.cjs`, the Express app bundled by
  `npm run build:serverless`. Every `/api/*` request and every non-static page
  rewrite lands here (SPA fallback included).
- `api/assets.js` — serves media from `attached_assets/` (and `/tmp` uploads),
  because Vercel's filesystem handler only knows about `dist/public`.

`vercel.json` wires the order: hashed build assets come from the CDN, `/assets/*`
falls through to the asset function, `/api/*` to the app, everything else to the
app for the SPA fallback.

Set these project env vars before relying on admin features:
`SESSION_SECRET`, `ADMIN_PASSWORD`, `ALLOWED_ORIGINS`, `COOKIE_SECURE=true`.
