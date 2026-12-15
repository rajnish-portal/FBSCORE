# FBScore ⚽

**Every Match. Every Moment.**

[Live dashboard](https://rajnish-portal.github.io/FBSCORE/) · [Matches](https://rajnish-portal.github.io/FBSCORE/matches/) · [Privacy](https://rajnish-portal.github.io/FBSCORE/privacy-policy/) · [Terms](https://rajnish-portal.github.io/FBSCORE/terms/)

I built FBScore as a personal learning and portfolio project to explore how a football dashboard can deliver live updates to many visitors while keeping data collection centralised. It is an independent experiment and has no official affiliation with any club, player or competition.

## Explore the project

- Follow live matches, upcoming fixtures and results. Filter by date, competition or team.
- Open a match to compare statistics and browse events and lineups where available.
- Explore standings, team pages, player rankings and match results.
- Customise dashboard widgets. Preferences stay in the browser.

## What I practised

- **Full-stack development** with Next.js App Router, React and TypeScript.
- **Responsive design** with Tailwind CSS, custom CSS, Lucide icons and shared accessible controls.
- **Data engineering** with scheduled Supabase Edge Functions, PostgreSQL, provider IDs and cached snapshots.
- **Access control** with row-level security and server-side credentials.
- **Deployment** with GitHub Actions and a static GitHub Pages export. A CSS build check guards against missing utility styles.

## How updates reach the screen

Scheduled functions collect data centrally. The public dashboard reads Supabase and supplements its coverage with snapshots in `src/data`. The Pages build polls scores while the tab is visible. Some images load directly from external hosts.

| Area | Location |
| --- | --- |
| Next.js routes and styling | `src/app` |
| Dashboard, search and profiles | `src/components` |
| Provider adapters and database reads | `src/lib` |
| Database changes and scheduled jobs | `supabase/migrations` |
| Ingestion | `supabase/functions` |
| Static site entry point and build | `github/pages-app`, `scripts/build-pages.mjs` |

## Data and limitations

Powered by [SportScore](https://sportscore.com/). See the [API terms](https://sportscore.com/developers/terms/). The UI uses local artwork, including 78 independent competition badges. The team badges and fictional player avatars are original, unofficial illustrations. Third-party rights remain with their respective owners. Verify permissions before reuse or commercial deployment.

Scores can lag. Saved snapshots reflect their collection date. Player rankings are partial and do not represent full squads. Coverage varies across competitions. Check official sources for important decisions.

## FBScore Studio artwork

The current release needs the Studio SVGs and mappings in `public/assets` (1,102 avatars and 1,118 full and compact badge pairs). These directories are included in the repository. The artwork task stops if this collection is missing to prevent replacing it with unrelated generated designs. Player files use player and team IDs. Team files include compact symbols and full unofficial crests. The build runs `npm run artwork` to supplement missing snapshot IDs. Live records outside the indexes use the supplied fallback artwork.

## Getting Started

### 1. Install dependencies

```bash
npm ci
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
3. Deploy `sync-matches`, `sync-standings` and `sync-feed` from the project root using the checked-in `supabase/config.toml`. These functions use custom `x-cron-secret` authentication. Requests with a missing or incorrect secret must return HTTP 401.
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

## Contact, rights and licences

The footer links to About, Contact, Privacy, Terms, Copyright removal and Licences. Public GitHub issue drafts are for non-sensitive reports only. There is currently no private project inbox. The [blank request template](public/removal-request.txt) is for offline use. See [GitHub’s formal copyright process](https://docs.github.com/en/site-policy/content-removal-policies/guide-to-submitting-a-dmca-takedown-notice) for GitHub-hosted content.

Maintainers should acknowledge reports, review the source and permissions, restrict disputed content if appropriate and document the outcome without disclosing personal details. Check scheduled feeds to prevent removed items from returning.

Run `npm run licenses` after dependency updates. Development and production builds also generate [third-party notices](THIRD_PARTY_NOTICES.md), the public download and the expandable package list. Review any new dependencies, exceptions and third-party media separately.

## Reporting issues

[Report a display bug or incorrect result](https://github.com/rajnish-portal/FBSCORE/issues) with the page, device and steps to reproduce. Never include secrets or personal details in a public issue.

## Next learning goals

- Improve automated tests for navigation, refreshes and empty states.
- Measure accessibility and performance on real devices.

## Artwork and publication review

Run `node scripts/competition-list.mjs` to refresh `competitions.csv` from the featured snapshot and active public competition directory. The export lists stable filenames, not permissions to copy marks.

Design independent symbols with a transparent square viewBox. Avoid traced badges, official trophy outlines, wordmarks and confusingly similar designs. Record the designer, source, date and commercial-use permission for each file. Review SVGs for scripts, embedded images and external references. Only put cleared files in `public/assets/competitions/` and add their IDs without extensions to `src/data/approved-competition-art.json`. Everything in public is downloadable even if omitted from the list.

Before publishing, review all supplied graphics including the brand, footballer, teams and avatars. Keep the FootyStats preview local. The local sync-feed code retires the ESPN import. An older deployed worker and existing public football_news records require separate review. Disable legacy scheduled imports and restrict public access to legacy publisher material before commercial release. Do not delete archived records as part of a frontend change.

Before enabling advertising, review hosting and data terms, establish a private contact channel, update disclosures for the actual advertising partner and implement applicable consent controls.
