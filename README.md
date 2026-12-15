# FootScore

A minimal, dark-mode football (soccer) web application showing live scores, upcoming fixtures in the visitor's local timezone, season results, standings, and top scorers for **currently running competitions**.

## Features

- **Live Matches (`/`)**: In-play matches grouped by country and league with real-time updates via Supabase Realtime, `Last updated` timestamp, and stale-data warnings.
- **Upcoming Fixtures (`/upcoming`)**: Next 14 days of fixtures with a horizontal date picker and automatic local-timezone conversion.
- **Results (`/results`)**: Finished matches from currently active competitions.
- **Leagues (`/leagues` & `/leagues/[id]`)**: Searchable running competitions with league/group standings tables, fixtures, and top scorers.
- **Match Detail (`/matches/[id]`)**: Scoreboard, status, and conditional sections (events/lineups shown only when supplied by the active provider).
- **Quick Search (`Ctrl/Cmd + K`)**: Instant search modal for active leagues and teams.

## Architecture

```text
SportScore API
   └─> Supabase Edge Functions (scheduled via pg_cron)
          └─> Supabase Postgres (RLS enabled, public read-only)
                 └─> Next.js App Router + Supabase Realtime
```

- **Browser never calls external football APIs.** All ingestion happens inside Supabase Edge Functions behind the `FootballProvider` interface.
- **Row Level Security (RLS)** is enabled on all tables (`competitions`, `teams`, `matches`, `match_events`, `standings`, `player_stats`, `sync_log`). Public visitors have read-only access to football data; `sync_log` has no public access.

## Tech Stack

- **Frontend**: Next.js (App Router), TypeScript (strict), Tailwind CSS, `lucide-react`
- **Backend & Database**: Supabase (Postgres, Edge Functions, `pg_cron`, Realtime)
- **Hosting**: Vercel

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.local.example` to `.env.local` and fill in your Supabase project values:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
FOOTBALL_PROVIDER=sportscore
```

### 3. Set up Supabase

1. In Supabase Vault, store the project URL without a trailing slash as `project_url` and a strong random secret as `cron_secret`. Set the same value as `CRON_SECRET` in Edge Function secrets. Never use a public environment variable for this secret.
2. Apply pending migrations in filename order. Review the scheduled cleanup before applying it to an existing database. It deletes matches, standings, and player stats for inactive competitions.
3. Deploy both functions from the project root using the checked-in `supabase/config.toml`. Only these two functions use custom `x-cron-secret` authentication. Requests with a missing or incorrect secret must return HTTP 401.
4. Check `sync_log` as an administrator after scheduled runs. Expect matches every minute and up to 15 competitions per standings run every 30 minutes. Verify that rows appear in `matches` and that `standings_checked_at` advances across active competitions.

### 4. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

- `npm run dev` — Start development server
- `npm run lint` — Run ESLint
- `npx tsc --noEmit` — Run TypeScript typecheck
- `npm run build` — Create production build

## GitHub Pages

The GitHub Actions workflow builds a static export and publishes it to GitHub Pages on every push to `main`. Set **Settings → Pages → Build and deployment → Source** to **GitHub Actions** if it is not already enabled.

The site is served at `https://rajnish-portal.github.io/FBSCORE/`. Public football data is read from the existing Supabase project and refreshed every 60 seconds while the tab is visible. Scheduled ingestion remains in Supabase. GitHub Pages does not run a Next.js server.

`github/public-config.json` contains the public Supabase URL and publishable client key used by the static build. These values are visible to visitors. Never put a service-role key, Vault secret or other private credential there.

To test the export, run `npm run pages:build`. The generated site is in `out/`. The default base path is `/FBSCORE`; set `NEXT_PUBLIC_PAGES_PATH` for a different repository name.
