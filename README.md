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
`/idpa/2026`, `/ipsc/2026`, or `/steel-challenge/2026`. The root yearbook
indexes available discipline seasons, competition calendars and existing
competitor views for a selected year. Result-row counts are not counts of unique
people, and the index does not combine scoring across disciplines. The directory
also links to every discipline; those without a season lead to noindex “coming
soon” pages. Existing
`hero-of-idpa.hu/<year>` URLs permanently redirect to their `/idpa/<year>`
counterparts. DNS and Vercel domain configuration are not changed by this repository.

The existing public dashboard is in Hungarian (`lang="hu"`), with Hungarian date
and number formatting. An English landing page is available at `/en`; its links
identify when a destination is still in Hungarian. Season dashboards and
methodology pages are not yet translated. See
[language coverage](docs/internationalization.md) for the current boundaries.
Sporting terminology uses *divízió*, *egyesület*, *helyezés*, and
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
The IPSC overview shows whole-season highlights independently of the active
filters. Division rankings, competitor histories, competitions and diagnostic
lists preview three entries; their search and pagination expose up to ten entries
at a time without discarding the remainder. The IPSC Wrapped card supports an
optional local photo for PNG exports. It is only shown for the competitor it was
chosen for, never included in share links, and sent for AI generation only with
explicit consent.
`calculate-statistics.py` deliberately rejects non-IDPA scoring requests; IDPA
retains its existing statistics behavior.

### Local IPSC AI artwork

The Wrapped studio can generate optional artwork locally through Vercel AI
Gateway. Set `AI_GATEWAY_API_KEY` (or use a valid `VERCEL_OIDC_TOKEN`) and
`WRAPPED_AI_LOCAL=1` in `.env.local`, then start the development server bound
only to loopback with `npm run dev -- --hostname 127.0.0.1`. Open the site at
`http://127.0.0.1:3000`. Generation is disabled in production and must not be
exposed through a tunnel, proxy, or network-facing development server; the
local endpoint does not provide authentication or public abuse protection.
If the server reports `upstreamStatus: 403` with
`accessReason: access_restrictions`, a team owner should check the AI Gateway model and
provider allowlists for `bytedance/seedream-5.0-pro` and its serving
provider.

The service sends a fixed, anonymous artwork prompt to Vercel AI Gateway and its
ByteDance Seedream 5.0 Pro image model, which is listed as eligible for free-tier
credits. Requests consume available AI Gateway credits, not unlimited free usage;
team access restrictions still apply. A selected photo is sent only after the user explicitly
consents; it is resized and re-encoded in the browser without metadata. Names,
clubs, and results are never sent to the model. The AI artwork can be inaccurate;
the card's published statistics are overlaid separately in the browser. Photo
and artwork are not included in share links or stored by the app. Vercel's and
ByteDance's own data-handling policies apply, and generation may incur charges.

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
4. Configure and verify the review protections described under
   [Scheduled refresh](#scheduled-refresh) before enabling automated proposals.
   Verify deployment and production health separately after a reviewed merge.
5. Verify the old and new hosts in Search Console, submit the canonical sitemap,
   and retain the old-host redirects for at least one year, preferably indefinitely.

The host/domain and DNS cutover is an operator action; the code does not change
Vercel project settings, DNS, Search Console, or certificates.

## Refreshing Source Data

### Scheduled refresh

The `Propose current season refresh` workflow runs on the **1st of every month at
04:00 UTC** and can be dispatched manually on `main` for an IDPA year. It stages
the pipeline output, validates it and opens a pull request rather than pushing to
`main`. The proposal contains an initially empty acknowledgment file; it does not
publish or deploy data. GitHub may delay scheduled runs.

Reviewers should run the trusted `scripts/review-publication.py show` from a
separate checkout of the current `main` base against the proposal's data, inspect
every finding, and commit all listed IDs to the acknowledgment file. The report
may contain personal data and should not be posted to workflow logs or PR
comments. A trusted check recomputes the snapshot and verifies the acknowledgments
against both the candidate and the base; base or snapshot changes require renewed
review. Existing name-based identity grouping is not proof of identity, and source
PDFs are not durably archived or checksummed by this workflow.

For example, from a current `main` checkout:

```bash
python3 scripts/review-publication.py show --data-dir <proposal-worktree>/data --baseline-data-dir data --year <year>
```

**Repository configuration is required:** permit Actions to create pull requests,
protect `main` against direct pushes and bypasses, require independent approval,
dismiss stale approvals, require an up-to-date branch, and independently enforce
the trusted `reviewed-idpa-snapshot` check for the exact PR head and base. Protect
the workflow and validator from unreviewed changes as well. PRs created using
`GITHUB_TOKEN` may not trigger subsequent Actions workflows automatically; an
administrator must configure and verify a trusted check trigger and its required
check association before relying on this gate. These repository settings, review
enforcement, deployment, and post-deployment health checks are not configured or
verified by this repository.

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
