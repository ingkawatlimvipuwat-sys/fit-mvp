# Fit MVP

A fit-checker web app for a Thai clothing retailer. Customers open a public shop link, enter
their body measurements, and get a per-dimension fit verdict — instead of guessing at a size
chart.

**Live:** https://fit-mvp-eight.vercel.app

Next.js 14 (App Router) · TypeScript · Tailwind · Supabase (Auth + Postgres + Storage) · Vercel

## For shops

Shops manage the catalogue. Customers never log in.

1. Create an account at `/signup`, or log in at `/login`.
2. Open the dashboard. Add a **product** (one listing), then add **versions** — each version is
   one size or colour, with a photo and the garment's own measurements.
3. Optional: set fit-rule presets, colour swatches, and fabric details so shoppers can check
   more than size.
4. Copy the public shop link (or a product's shopper link) and send it to customers.

Local demo shop login: `demo@example.com` / `password123`. After `setup:local`, the dashboard
already has a sample product, **เสื้อบาส Demo**, with sizes S / M / L.

## For customers

Customers use the link the shop sent. There is no customer account.

1. Open the shop link, for example http://localhost:3000/shop/demo locally.
2. Pick a product. If it has sizes or colours, choose those first.
3. Enter body measurements in centimetres. **Not sure of your measurements?** can fill them
   from a usual size, or estimate the blanks from what you already know.
4. Read the fit result: each measurement is too tight, snug, a good fit, or loose.
5. Use the Colour and Fabric tabs for true colour and cloth details. Try-on needs a photo of
   you and a configured `RUNPOD_API_KEY`.

The sample product is http://localhost:3000/shop/demo/p/11111111-1111-4111-8111-111111111101.
A women's M body (chest 87 cm) against size M of that jersey should read as a good fit.

## Running locally

Local development uses a **local** Postgres + Auth + Storage stack (via Docker). It does not
talk to the hosted Supabase project, so nothing you do here can change live data.

1. Install dependencies: `npm install`
2. Start Docker. On this Mac that is Colima (`colima start`); Docker Desktop works too.
3. One-time (or whenever the local stack is down):

```bash
npm run setup:local
```

That starts local Postgres/Auth/Storage, applies `supabase/migrations/0001_schema.sql`, seeds a
demo shop with sample catalogue rows, uploads the sample jersey photo into local Storage, and
writes `.env.local` pointing at `http://127.0.0.1:54321`.

If the stack is already running from an older schema, wipe and re-seed:

```bash
npm run db:reset
```

4. Run the app:

```bash
npm run dev
```

Open http://localhost:3000.

| | |
|---|---|
| Demo login | `demo@example.com` / `password123` |
| Demo shop | http://localhost:3000/shop/demo |
| Sample product | http://localhost:3000/shop/demo/p/11111111-1111-4111-8111-111111111101 |
| Local Studio | http://127.0.0.1:54323 |

Other database commands: `npm run db:stop`, `npm run db:reset` (wipe and re-seed),
`npm run db:status`.

Production on Vercel still uses the hosted project. Those keys live in the Vercel dashboard,
not in `.env.local`. Try-on also needs `RUNPOD_API_KEY` in `.env.local` (see `.env.example`).

## Checks

```bash
npm test && npm run build
```

Both must pass before merging. They catch different problems: `npm run build` runs `next lint`,
which rejects unused imports that the typechecker ignores. A clean `tsc` is not enough.

## Deploying

**Vercel builds `main` and only `main`.** Pushing a `feature/*` branch puts your code on GitHub
but changes nothing on the live site.

```bash
git checkout main && git merge --ff-only feature/your-branch && git push origin main
```

The deploy runs automatically and takes 1–2 minutes. Confirm it landed rather than assuming —
open the Vercel dashboard's Deployments tab, or probe a route that exists only in the new code
(a 404 means it hasn't deployed yet).

The local stack applies `supabase/migrations/0001_schema.sql` on `setup:local` / `db:reset`.
The hosted project already has this schema and is still updated by hand through the
Supabase SQL editor — schema files are not run by the Vercel deploy. Do not paste
`0001_schema.sql` into the live SQL editor.

## Documentation

Start with **`docs/superpowers/resume.md`** — it opens with a plain-language summary of what
the app does today, then lists what's live and everything still to do.

- `docs/superpowers/resume.md` — status of record: what's live, the to-do list, environment.
- `docs/superpowers/decisions-and-lessons.md` — why the product is built the way it is (§2),
  and traps already paid for.
  
- `CLAUDE.md` — orientation for AI coding agents: shipping procedure, checks, landmines.
  Worth reading for humans too.
- `docs/superpowers/specs/` and `plans/` — design doc and task plan per feature.
- `docs/superpowers/archive/` — old handoff notes, kept for history.
