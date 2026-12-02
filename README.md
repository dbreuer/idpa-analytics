# Range Journal Statistics

Next.js dashboard and Python data pipeline for Hungarian MDLSZ sportlövészeti
eredmények. Discovery, PDF extraction and result normalization are implemented
for all seven listed disciplines. IDPA, IPSC and IMSSU have discipline-specific
public season analytics. Gyorskombinált has a dedicated source-based participation
dashboard, and Steel Challenge has a dedicated placement-percentile based season
analytics page; the remaining two disciplines stop after source-linked normalized ingestion.

The planned canonical domain is `https://statisztika.lovesznaplo.hu`. `/idpa`
opens the latest available season (currently `/idpa/2026`); older seasons remain
available in that season page's selector. Each season has a stable URL such as
`/idpa/2026`, `/ipsc/2026`, or `/steel-challenge/2026`. The root page introduces the platform and links to every discipline;
disciplines without validated analytics lead to noindex “coming soon” pages. Existing
`hero-of-idpa.hu/<year>` URLs permanently redirect to their `/idpa/<year>`
counterparts. DNS and Vercel domain configuration are not changed by this repository.

The public interface is in Hungarian (`lang="hu"`), with Hungarian date and number
formatting. Sporting terminology uses *divízió*, *egyesület*, *helyezés*, and
*dobogós helyezés*. Club Power is displayed as *egyesületi összpontszám* and
Club Strength as *tagok átlagpontszáma*. Missing values display *Nincs adat*.
Official names, division codes, source records, and original technical diagnostics
remain unchanged.

The shared interface follows the supplied Range Journal identity: charcoal
surfaces, orange actions, Orbitron display type and Montserrat UI text.
Brand assets and font licences are served locally from `public/brand/` and
`public/fonts/`; see [DESIGN.md](DESIGN.md) for the as-built visual system.

## Stack

- Next.js 16
- TypeScript
- Tailwind CSS 4
- Framer Motion
- Recharts
- Lucide Icons
- Python data pipeline with Requests, BeautifulSoup, pdfplumber, PyMuPDF, and pandas

## Installation

```bash
npm install
python3 -m pip install -r requirements.txt
```

## Development

```bash
npm run dev
```

Open http://localhost:3000.

## Data Pipeline

The pipeline is designed to keep missing data and parsing failures visible instead of silently hiding them.

```bash
python3 scripts/discover-competitions.py --discipline idpa --year 2025
python3 scripts/download-results.py --discipline idpa --year 2025
python3 scripts/extract-pdfs.py --discipline idpa --year 2025
python3 scripts/normalize-data.py --discipline idpa --year 2025
python3 scripts/calculate-statistics.py --discipline idpa --year 2025
```

Or run everything in sequence:

```bash
npm run pipeline:all -- --discipline idpa --year 2025
npm run pipeline:all -- --discipline idpa --year 2026
npm run pipeline:all -- --discipline imssu --year 2026
npm run pipeline:all -- --discipline ipsc --year 2026
npm run pipeline:all -- --discipline gyorskombinalt --year 2026
npm run pipeline:all -- --discipline steel-challenge --year 2026
npm run pipeline:all -- --discipline gyorspont-es-hazai-versenyszamok --year 2026
npm run pipeline:all -- --discipline iprf --year 2026
```

Every stage accepts `--discipline` and `--year`; omitted values default to `idpa`
and the current local calendar year for CLI compatibility. Automation passes both
explicitly. The all-stage runner forwards both values and stops on failure.
Downstream stages reject missing or mismatched discipline/year/schema metadata.
All seven calendar aliases and result PDF links are ingested. The IPSC match-report
format has its own division-aware extractor; other supported MDLSZ result PDFs use
the shared table extractor. Normalization preserves discipline-specific class,
division, power-factor and raw-result fields without interpreting them as IDPA
scores.

For an ingest-only season, for example:

```bash
npm run pipeline:all -- --discipline ipsc --year 2026
python3 scripts/validate-ingestion.py --discipline ipsc --year 2026
```

For a staged snapshot, run
`python3 scripts/review-ingestion.py --discipline ipsc --year 2026 --data-dir <staging-root>`
to validate it and print file hashes and known quality issues. This report does
not approve or publish data.

The non-IDPA runner stops after normalized source records and the ingestion
validation gate. IPSC season ranks are calculated separately by the Next.js
application: only Level 1–3 matches with at least two competitors in a division
are included, and each competitor's season rank is the average of their official
within-match placement percentiles for that division. The calculation is not an
IDPA score and does not combine divisions. IPSC uses the official competitor
license ID when available to connect results; otherwise it uses the normalized name.
`calculate-statistics.py` deliberately rejects non-IDPA scoring requests; IDPA
retains its existing statistics behavior.

IMSSU (`/imssu/<year>`) ranks metallic-silhouette results per division. `Eredmény`
is the hit count; hits are compared only within the same competition and
division, because target counts differ between events. Each competitor's field
position counts higher scores plus the average position of tied scores, giving
the percentile `100 × (n − position) / (n − 1)`; the season value is the mean
of those percentiles. Ties break on more matches, then the higher average share
of the winner's hits. Wins/podiums and national-championship division winners
use the official `Sorszám`. `Légpuska - Nemzetközi` and `Légpuska NK (41m)` are
merged (the 2026 OB PDF publishes the same table under both names); identical
repeated rows count once. Rows without a division, without integer hits, or with
an empty `Eredmény` but a numeric `Megjegyzés` (possible column shift) are listed
under data quality rather than ranked. Methodology: `/imssu/methodology`.

Gyorskombinált (`/gyorskombinalt/<year>`) shows division and club participation,
monthly calendar activity, searchable source results and competitor histories.
Numeric competitor-license identifiers connect records when available (including
the explicit `V.eng.` source field); otherwise normalized names are used.
Its qualification and precision source values are not combined into a season
score. `Sorszám` is displayed as a source row number, not a finishing place, and
numeric notes are not assumed to be times. All event/division names remain as
published. Top filters apply to participation, histories, results and competition
counts; season charts and highlights remain unfiltered. Methodology is documented
at `/gyorskombinalt/methodology`. No new Python scoring stage is required.

Steel Challenge (`/steel-challenge/<year>`) ranks competitors per division using
official placements. Within each competition/division field, the ranking converts
placement to percentile (`100 × (n − r) / (n − 1)`) so different field sizes are
comparable across the season. Season ranking is the average percentile; ties break
on more ranked matches, then lower average placement, then higher average share
of the winner's raw result where numeric source values are available. Rows with
missing division or invalid placement are excluded from ranking and listed in the
data-quality section. Methodology: `/steel-challenge/methodology`.

### Pipeline Outputs

- `data/<discipline>/<year>/competitions.json`
- `data/<discipline>/<year>/raw-extracted-results.json`
- `data/<discipline>/<year>/results.json`
- `data/<discipline>/<year>/data-quality.json`
- `data/idpa/<year>/statistics.json` (IDPA's validated analytics adapter only)
- `data/<discipline>/<year>/pdfs/` (ignored by Git)
- `data/club-aliases.json` (shared across seasons)

Each artifact records its discipline, season, and schema version. Only complete
seasons with complete ingestion data are prerendered. IDPA, IPSC, IMSSU and
Steel Challenge have discipline-specific ranking methods; Gyorskombinált has a
source-oriented participation dashboard without computed season scoring.
Disciplines without validated analytics still show noindex descriptive reports.
Disciplines without season data show a noindex “coming soon” page; unsupported
season and methodology routes return 404.
Malformed JSON, mixed seasons, mixed disciplines, and unsupported schemas fail
instead of producing misleading empty statistics.

Historical season directories have been migrated into `data/idpa/<year>/`. Use
`python3 scripts/migrate-discipline-data.py --dry-run` to inspect future migrations.
Root-level legacy JSON/PDF files that overlap a published year are preserved in
`data/idpa/legacy-root/` and are never treated as a public season.

### Environment

Available settings:

- `MDLSZ_CALENDAR_URL` (direct calendar table URL; `--year` replaces its `year` query parameter)
- `MDLSZ_REQUEST_TIMEOUT`
- `MDLSZ_USER_AGENT`

The Python scripts read these from the process environment, not automatically from `.env`.
`PIPELINE_DATA_DIR` selects an isolated output root for ingestion and CI; the
legacy `IDPA_DATA_DIR` environment variable remains accepted as a fallback.

### Design assets

The interface uses locally hosted Outfit display fonts and Inter interface fonts,
distributed under the Open Font License. Official MDLSZ and IDPA organization
marks and the seven MDLSZ discipline logos in `public/logos/` are locally hosted
source artwork linked to official federation pages. Their file-to-source mapping
is recorded in `docs/asset-sources.md`. They are not endorsements or sponsorship
claims.

## Production

```bash
npm run build
npm start
```

Discipline and season pages are prerendered from local JSON, with no database or API.
Rebuild after refreshing or adding seasons. Canonical metadata is configured for
`statisztika.lovesznaplo.hu`; a Vercel domain and DNS cutover still require
configuration in Vercel and at the DNS provider.

### Vercel domain cutover

1. In the existing Vercel project, add `statisztika.lovesznaplo.hu` and apply the
   exact DNS record value shown by Vercel. Do not change the `lovesznaplo.hu`
   apex or its mail records.
2. Keep `hero-of-idpa.hu` and, if used, `www.hero-of-idpa.hu` assigned to the
   same project so `proxy.ts` can map legacy IDPA URLs directly to their new
   canonical paths. Do not configure a blanket domain redirect; it would lose
   the discipline path mapping.
3. Verify TLS, `/idpa`, `/idpa/2026`, `/idpa/methodology`, sitemap and robots on
   the new host. Verify legacy home, methodology, and each old season path return
   a single `308` to the exact new-host destination. Unknown old paths remain 404.
4. Configure the GitHub Actions secrets/variable listed under [Scheduled refresh](#scheduled-refresh).
   Only then enable the monthly data publisher and its production smoke check.
5. Verify the old and new hosts in Search Console, submit the canonical sitemap,
   and retain the old-host redirects for at least one year, preferably indefinitely.

The host/domain and DNS cutover is an operator action; the code does not change
Vercel project settings, DNS, Search Console, or certificates.

## Refreshing Source Data

### Scheduled refresh

The `Refresh current season` GitHub Actions workflow runs on the **1st of every
month at 04:00 UTC**, within the first week of the month. On `main`, it can also
be run manually for the IDPA adapter with an optional season year.

The workflow selects the current year in the `Europe/Budapest` time zone, runs the
pipeline in an isolated staging directory, validates the results, runs regression
tests and a production build, and only then commits the five generated JSON files
under `data/idpa/<year>/` to `main`. If the fetch, extraction, validation, tests, or
build fail, the prior published season data is unchanged. Diagnostic PDF/result
parsing issues remain visible; empty, mixed-season, or mixed-discipline snapshots
are not promoted.

Before enabling the workflow, configure these GitHub Actions secrets and variable:

- Secret `VERCEL_DEPLOY_HOOK_URL`: Deploy Hook URL for the production project and `main`.
- Secret `VERCEL_TOKEN`: read-only-capable Vercel API token to inspect deployment status.
- Secret `VERCEL_PROJECT_ID`: Vercel project ID for this application.
- Optional secret `VERCEL_TEAM_ID`: Vercel team ID for team-scoped projects.
- Variable `PUBLIC_SITE_URL`: `https://statisztika.lovesznaplo.hu`.

After publishing data, the action first checks whether the Git push already caused a
production deployment. If not, it triggers the Deploy Hook, waits for a `READY`
deployment associated with the published commit, and smoke-tests the canonical
season URL. Missing configuration, failed builds, and failed smoke tests are
reported as workflow failures. No hook URL or token is stored in the repository.
No deployment is triggered when generated data has not changed.

Keep Vercel's Git integration connected because Deploy Hooks depend on it. The
workflow detects a Git-triggered deployment before requesting a hook, to avoid
duplicate production builds. GitHub schedule execution can be delayed; the first
day's run uses Budapest local time to select the year.

### Manual refresh

1. Run the discovery script with `--discipline idpa --year <year>` to rebuild that season's IDPA competition list from the official MDLSZ calendar.
2. Run the download script to resolve every `Eredmények` link and fetch available PDFs.
3. Run extraction and normalization to rebuild normalized competitor rows and parsing diagnostics.
4. Run statistics calculation to regenerate leaderboard and insight data.
5. Run `python3 scripts/validate-season.py --data-dir data --discipline idpa --year <year>` and review `data/idpa/<year>/data-quality.json` and `data/idpa/<year>/results.json` for parse errors, missing teams, and ambiguous identities before publishing.

## Notes Parsing

The normalization pipeline parses `Megjegyzések` values such as:

- `HU1018104 / 71,33`
- `HU1018104/71,33`
- `HU1018104 / 71.33`
- `HU1018104`
- `71,33`

The original raw value is preserved. Failed parsing is surfaced via `parseError` and the data quality report.

## Dashboard Features

- Championship-editorial season dashboard
- Fixed two-row filters and section navigation with mobile disclosure
- Full-width season hero and latest season totals
- MDLSZ and IDPA organization links, plus official MDLSZ discipline logo directory
- Separate season URLs, year navigation, and a latest-season homepage
- Competition, division, and club filters
- Top competitor leaderboard
- Club power and club strength ranking
- Competitor detail trends
- Competition timeline with source links
- Division, performance, and speed/consistency charts with season-scope labels
- Methodology page
- Data quality dashboard

## Validation

Verified in this repository with:

```bash
python3 -m unittest discover -s tests -p 'test_*.py'
node --test tests/year-data.test.mjs
node --test tests/site-navigation.test.mjs
npm run lint
npm run build
```
