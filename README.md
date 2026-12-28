# FBScore

A football dashboard for live scores, fixtures, standings and player rankings. Scheduled jobs collect match data centrally so visitors can follow the same game without each browser calling the football provider.

[Live dashboard](https://rajnish-portal.github.io/FBSCORE/) · [Matches](https://rajnish-portal.github.io/FBSCORE/matches/) · [Privacy](https://rajnish-portal.github.io/FBSCORE/privacy-policy/) · [Terms](https://rajnish-portal.github.io/FBSCORE/terms/)

**Next.js · React · TypeScript · Tailwind CSS · Supabase · PostgreSQL**

## Explore the dashboard

- Choose a date and filter matches by team or competition.
- Open a match for statistics, events and lineups where coverage permits.
- Follow a team from its league table to recent results and player rankings.
- Customise the dashboard widgets. Preferences stay in your browser.

## How a score reaches the screen

| Stage | What happens | Source |
| --- | --- | --- |
| Collect | Scheduled Edge Functions fetch updates for matches, standings and the feed. | [Functions](./supabase/functions) |
| Store | PostgreSQL holds shared records. Migrations define database changes and scheduled jobs. | [Migrations](./supabase/migrations) |
| Read | The client reads public data from Supabase and supplements it with saved snapshots. | [Data access](./src/lib) · [Snapshots](./src/data) |
| Display | The Pages dashboard polls every 60 seconds while the tab is visible. | [Components](./src/components) · [Routes](./src/app) |

The polling interval tells you when the browser checks for changes. It does not guarantee that the provider has published a new score. Some images load from external hosts.

I used AI assistance to build this learning project. My focus was tracing a score from the provider to the UI and understanding how scheduled ingestion, row-level security and a static frontend fit together. FBScore is independent and has no official affiliation with any club, player or competition.

## Data and limitations

Powered by [SportScore](https://sportscore.com/). See the [API terms](https://sportscore.com/developers/terms/). The UI uses local artwork, including 78 independent competition badges. The team badges and fictional player avatars are original, unofficial illustrations. Third-party rights remain with their respective owners. Verify permissions before reuse or commercial deployment.

Scores can lag. Saved snapshots reflect their collection date. Player rankings are partial and do not represent full squads. Coverage varies across competitions. Check official sources for important decisions.

## Local development

Use Node.js 24 to match the [Pages workflow](./.github/workflows/pages.yml), npm and a Supabase development project. Use a separate database for testing because the scheduled cleanup removes records for inactive competitions.

### 1. Install dependencies

~~~sh
git clone https://github.com/rajnish-portal/FBSCORE.git
cd FBSCORE
npm ci
cp .env.local.example .env.local
~~~

### 2. Configure environment variables

Fill in your Supabase project values in `.env.local`.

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

## Check a change

| Command | Purpose |
| --- | --- |
| `npm run lint` | Check the code with ESLint |
| `npx tsc --noEmit` | Check TypeScript types without writing output |
| `npm run build` | Build the Next.js application |
| `npm run pages:build` | Build the static site in `out/` for GitHub Pages |

For a manual check, filter matches by date, open a match and return to the dashboard. Check a day without fixtures as well as one with results. To investigate stale scores, compare the latest `sync_log` entry with the stored match before checking the browser refresh.

## GitHub Pages

The GitHub Actions workflow builds a static export and publishes it to GitHub Pages on every push to `main`. Set **Settings → Pages → Build and deployment → Source** to **GitHub Actions** if it is not already enabled. The workflow also runs daily at 03:15 UTC. Scheduled and manual runs attempt to refresh the competition snapshots before building.

The site is served at `https://rajnish-portal.github.io/FBSCORE/`. Public football data is read from the existing Supabase project and refreshed every 60 seconds while the tab is visible. Scheduled ingestion remains in Supabase. GitHub Pages does not run a Next.js server.

`github/public-config.json` contains the public Supabase URL and publishable client key used by the static build. These values are visible to visitors. Never put a service-role key, Vault secret or other private credential there.

To test the export, run `npm run pages:build`. The generated site is in `out/`. The default base path is `/FBSCORE`; set `NEXT_PUBLIC_PAGES_PATH` for a different repository name.

The static entry point lives in [github/pages-app](./github/pages-app). The [build script](./scripts/build-pages.mjs) prepares the export and checks the generated styles.

## Reporting issues

[Report a display bug or incorrect result](https://github.com/rajnish-portal/FBSCORE/issues) with the page, device and steps to reproduce. Never include secrets or personal details in a public issue.

## Next learning goals

- Improve automated tests for navigation, refreshes and empty states.
- Measure accessibility and performance on real devices.

## Contact, rights and licences

The footer links to About, Contact, Privacy, Terms, Copyright removal and Licences. Public GitHub issue drafts are for non-sensitive reports only. There is currently no private project inbox. The [blank request template](public/removal-request.txt) is for offline use. See [GitHub’s formal copyright process](https://docs.github.com/en/site-policy/content-removal-policies/guide-to-submitting-a-dmca-takedown-notice) for GitHub-hosted content.

Maintainers should acknowledge reports, review the source and permissions, restrict disputed content if appropriate and document the outcome without disclosing personal details. Check scheduled feeds to prevent removed items from returning.

Run `npm run licenses` after dependency updates. Development and production builds also generate [third-party notices](THIRD_PARTY_NOTICES.md), the public download and the expandable package list. Review any new dependencies, exceptions and third-party media separately.

<details>
<summary><strong>Maintainer guide · Studio artwork and publication review</strong></summary>

## FBScore Studio artwork

The current release needs the Studio SVGs and mappings in `public/assets` (1,102 avatars and 1,118 full and compact badge pairs). These directories are included in the repository. The artwork task stops if this collection is missing to prevent replacing it with unrelated generated designs. Player files use player and team IDs. Team files include compact symbols and full unofficial crests. The build runs `npm run artwork` to supplement missing snapshot IDs. Live records outside the indexes use the supplied fallback artwork.

## Artwork and publication review

Run `node scripts/competition-list.mjs` to refresh `competitions.csv` from the featured snapshot and active public competition directory. The export lists stable filenames, not permissions to copy marks.

Design independent symbols with a transparent square viewBox. Avoid traced badges, official trophy outlines, wordmarks and confusingly similar designs. Record the designer, source, date and commercial-use permission for each file. Review SVGs for scripts, embedded images and external references. Only put cleared files in `public/assets/competitions/` and add their IDs without extensions to `src/data/approved-competition-art.json`. Everything in public is downloadable even if omitted from the list.

Before publishing, review all supplied graphics including the brand, footballer, teams and avatars. Keep the FootyStats preview local. The local sync-feed code retires the ESPN import. An older deployed worker and existing public football_news records require separate review. Disable legacy scheduled imports and restrict public access to legacy publisher material before commercial release. Do not delete archived records as part of a frontend change.

Before enabling advertising, review hosting and data terms, establish a private contact channel, update disclosures for the actual advertising partner and implement applicable consent controls.

</details>
