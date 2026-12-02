# Telemetry Pulse redesign implementation tracker

**Status:** Complete — the implementation and release checks are finished, and
the sampled final finish review found no material mismatches. Unsupported
telemetry remains intentionally deferred.

**Updated:** 2026-10-22 · **Working branch:** `redesign/telemetry-pulse`
**Design authority:** [Telemetry Pulse](stitch_shooting_wrapped_infographic_redesign/telemetry_pulse/DESIGN.md)

Use this document as the implementation checklist. Update task status and notes
when a milestone is completed; do not treat planned telemetry or mockup metrics
as available product data.

## Product and data guardrails

- Keep the Next.js dashboard on its static JSON data architecture. Do not add a
  database or API as part of this redesign.
- Preserve existing discipline/year URLs, Hungarian content, source links,
  filters, and publication behavior. A separate Wrapped route is not part of the
  current implementation.
- Keep each sport's ranking and eligibility rules in its own statistics
  adapter. In particular, the IPSC Wrapped score is an average of within-match,
  within-division placement percentiles—not a hit factor, stage score, or
  official championship result.
- Only present metrics supported by published sources. Shot splits, first-shot
  times, hit zones, and other shot-level telemetry are unavailable unless
  verified in a public source.
- Keep unpublished disciplines descriptive and clearly unavailable for
  validated rankings. Never imply endorsement, certification, or cryptographic
  verification without evidence.
- Keep optional telemetry separate from the required season-artifact publication
  gate so existing seasons continue to load.

## Completed

- [x] Confirmed the redesign scope: all disciplines, with pipeline expansion
  treated as a separate, source-gated phase.
- [x] Adopted the supplied Telemetry Pulse palette and composition as the visual
  direction while keeping sport-specific data and claims evidence-based.
- [x] Built the shared visual foundation: midnight surfaces, coral/cyan/gold
  signals, locally hosted Outfit and Inter fonts, updated UI primitives,
  dashboard controls, and chart colors. Shipped in `a01593f` (`feat: Redesign
  the app`).
- [x] Added the first IPSC Wrapped studio slice: competitor search and selection,
  four appearance presets, responsive preview, 1080×1920 Story PNG and
  1920×1080 landscape PNG actions, a copyable season/competitor/division/theme
  link, and an official-result source link. The new navigation entry is limited
  to IPSC. Shipped in `e270881` (`feat: Wrapped tool added`).
- [x] Kept the Wrapped score and labels tied to the existing IPSC percentile
  calculation and disclosed that the recap is descriptive, not an official
  title.
- [x] Completed a first responsive and interaction smoke pass: desktop and
  mobile layouts, no horizontal overflow at 1440px and 390px, competitor search,
  theme selection, both export actions, copy-link feedback, and Wrapped
  navigation behavior.
- [x] Completed public share-link resolution: exact links restore the selected
  competitor, division, and theme; ambiguous name-only links show explicit
  profile choices. Share signatures use public competition IDs and placements,
  not competitor or license identifiers.
- [x] Added the A4 print recap with season metrics, PDF coverage, result history,
  source links, and clear non-official-summary wording.
- [x] Verified both generated PNGs at 1080×1920 and 1920×1080 using a long
  Hungarian name and partial coverage (50/57 PDFs processed, 7 failed); checked
  the A4 print output is one A4 page with the source URL and coverage text.
- [x] Completed production-browser checks for search, profile ambiguity,
  share-link reload, themes, empty/error/progress/disabled states, desktop and
  mobile overflow, and the IPSC-only Wrapped navigation. `npm run build`,
  `npm run lint`, 29 Node tests, and 21 Python tests passed. Shipped in
  `702eab0` (`feat: complete IPSC Wrapped exports and sharing`).
- [x] Completed the IPSC season-page composition: the first three competitors
  in each division now have a distinct, source-traceable ranking tier, with
  ranks 4–10 in compact continuation rows. The page explicitly identifies this
  as a descriptive ranking rather than an official championship. Production
  checks covered ranking selection and profile sources, division/club/
  competition filters, empty results, and desktop (1440px), tablet (820px),
  and mobile (390px) layouts without horizontal overflow. Build, 29 Node tests,
  and 21 Python tests passed; lint completed with 0 errors and existing
  `.github/skills` warnings. Shipped in `fffb1ef`
  (`feat: compose IPSC season rankings`).
- [x] Completed the IDPA season-ranking composition: the top three
  competitors now have distinct podium cards, followed by compact ranks 4–5.
  The filtered standings, score values, club ranking, selection-to-profile
  behavior, official source links, and empty state remain intact. Production
  browser checks covered podium and continuation-row selection, club filtering,
  source links, section anchors, season navigation to `/idpa/2025`, and desktop
  (1440px), tablet (820px), and mobile (390px) layouts without horizontal
  overflow. The production build and 29 Node tests passed; lint completed with
  0 errors and existing `.github/skills` warnings. The scoped accessibility
  audit reported no violations; two contrast checks were incomplete because
  the section background uses a   gradient. Shipped in `ac601aa`
  (`feat: compose IDPA season rankings`).
- [x] Completed the IMSSU division-ranking composition: each division now has
  a distinct top-three tier followed by compact ranks 4–10, without changing
  hit-based, division-local ordering or tied-hit handling. All five existing
  season metrics, filter behavior, selection-to-profile interaction, and
  source links remain available. Production-browser checks covered podium and
  continuation selection, profile sources, division filtering, and desktop
  (1440px), tablet (820px), and mobile (390px) layouts without horizontal
  overflow. `npm run build`, `npm run lint`, and all 29 Node tests passed; the
  browser console and page-error checks were clear. Shipped in `5e7cad2`
  (`feat: compose IMSSU division rankings`).
- [x] Completed the Steel Challenge division-ranking composition: the top
  three are presented in a distinct tier and ranks 4+ remain available in the
  expandable full field. Official placement-percentile ordering, filters,
  selection-to-profile behavior, and result-source links remain intact.
  Production-browser checks covered podium and continuation selection,
  profile sources, competition/division/club filtering, and desktop (1440px),
  tablet (820px), and mobile (390px) layouts without horizontal overflow.
  `npm run build`, `npm run lint`, and all 29 Node tests passed; browser console
  and page-error checks were clear. Shipped in `4203503`
  (`feat: compose Steel Challenge division rankings`).
- [x] Verified the Gyorskombinált source-based participation dashboard and
  corrected its long wordmark so it no longer overlaps desktop navigation.
  The participation table, original result values, source links, filters, and
  explicit no-ranking disclosure remain intact. Production-browser checks
  covered desktop (1440px), tablet (820px), and mobile (390px) layouts,
  mobile navigation/filter controls, division filtering, and source links
  without horizontal overflow; browser console and page-error checks were
  clear. `npm run build`, `npm run lint`, and all 29 Node tests passed. Shipped
  in `fd3791f` (`fix: prevent Gyorskombinalt header overlap`).
- [x] Verified the unpublished Gyorspont and IPRF surfaces remain descriptive
  and noindex. Production-browser metadata checks confirmed `noindex, follow`
  and canonical URLs for `/iprf` and the Gyorspont 2026 season; the latter
  retains source-linked reporting with no ranking, and its mobile layout has
  no horizontal overflow. No analytics or indexability behavior was added.
- [x] Completed the shared-surface pass for the discipline gateway, landing and
  coming-soon pages, methodology, footer, and not-found page. All remain in the
  Telemetry Pulse visual system; mobile fixes prevent gateway card-grid
  overflow at 320–360px and stack the methodology navigation without overlap.
  Production checks covered 320px, 360px, 375px, 390px, 820px, and 1440px,
  canonical/noindex metadata, the 404 response, and clear browser console and
  page-error output. `npm run build`, `npm run lint`, and all 29 Node tests
  passed.
- [x] Completed the source-feasibility gate for the available representative
  MDLSZ result PDFs. The per-discipline evidence, existing supported metrics,
  units, denominators, formulas, and unavailable shot-level fields are recorded
  in [the source review](telemetry-source-feasibility.md). No new telemetry
  schema or unsupported analytics were introduced.
- [x] Corrected IDPA license/time note parsing in both normalizers and
  regenerated the 2021–2026 IDPA results and dependent statistics. The 2026
  pilot and all six season artifacts preserve row counts and schema versions;
  regression tests cover the previously misread note shapes.
- [x] Refreshed the as-built design documentation to match the shipped
  Telemetry Pulse palette and Outfit/Inter typography. The pinned source brief
  remains unchanged; the prior Hero of IDPA design document is marked as
  historical, and asset and surface references no longer prescribe the
  superseded charcoal/orange and Barlow/DM Sans system.

## Remaining implementation plan

### 1. Complete the IPSC vertical slice

- [x] Finish the season-page composition against the supplied season and
  champion references while preserving ranking values, filters, source
  traceability, and data-quality disclosures.
- [x] Complete Wrapped identity selection and ambiguity handling for duplicate
  names and division-specific entries; verify a copied link reloads the exact
  intended selection.
- [x] Add the planned print-friendly A4/PDF recap. Keep it clearly labeled as a
  generated summary, never an official certificate.
- [x] Complete export validation for exact dimensions, long names, Hungarian
  diacritics, source attribution, errors, and partial-season coverage using
  decoded PNG blobs and a generated A4 PDF.
- [x] Review progress, empty, disabled, and failure states for the studio and
  ensure the selected competitor's source history remains easy to reach.

### 2. Bring the other discipline dashboards into the new visual system

- [x] IDPA: preserve its current scoring and eligibility semantics.
- [x] IMSSU: preserve division-local, hit-based comparisons.
- [x] Steel Challenge: preserve its own placement-percentile method.
- [x] Gyorskombinált: retain participation and original source values; do not
  infer champions from source row numbers.
- [x] Gyorspont and IPRF: retain honest descriptive/unavailable states and
  existing indexing restrictions until validated analytics exist.
- [x] Keep filters, source links, season selectors, methodology, and data-quality
  surfaces consistent without forcing a single cross-sport scoring model.

### 3. Finish the rest of the application

- [x] Restyle the discipline gateway, discipline landing pages, methodology,
  footer, not-found, and coming-soon surfaces in the Telemetry Pulse system.
- [x] Preserve current canonical URLs, redirects, noindex rules, static
  generation, and discipline/year isolation. Do not add subroutes or migrate
  hashes without an explicit product decision.
- [x] Update the repository's design/product documentation from the shipped UI
  after the redesign is complete; do not document unfinished surfaces as
  implemented.

### 4. Gate and implement the telemetry pipeline expansion

- [x] Inspect the available representative official sources and record
  supported metrics and evidence gaps in
  [the source review](telemetry-source-feasibility.md). IPRF remains unassessed
  because no representative local result PDF was available.
- [x] Record source identity, units, denominators, provenance, and formulas for
  existing supported metrics. No new derived metric was added.
- [x] Apply the source gate: no new optional telemetry artifacts or parser were
  justified by the summary PDFs. Preserve parsing errors and coverage gaps as
  visible diagnostics.
- [x] Pilot the IDPA note-parser correction on 2026, then regenerate and
  validate the 2021–2026 seasons without changing result row counts or schema
  versions. No telemetry schema expansion was made.
- [x] Do not estimate shot timings or hit distributions from match-result PDFs.
  The source review found no basis for those estimates; any new provider,
  account requirement, or service still requires a separate decision.

### 5. Add advanced analytics only when the source gate passes

- [x] Keep stage/hit-factor/history panels unavailable because the reviewed
  sources do not provide verified supporting data or sample sizes.
- [x] Preserve sport-specific comparison contexts in the existing adapters;
  do not compare raw metrics across incompatible events or disciplines.
- [x] Omit unsupported radar axes and charts rather than inventing normalized
  “skill” scores.

### 6. Final verification and release

- [x] Run `npm run lint`, `npm run build`, `node --test tests/*.test.mjs`, and
  `python3 -m unittest discover -s tests`. The latest run passed with 0 lint
  errors, a successful production build, 31 Node tests, and 22 Python tests;
  existing lint, workspace-root, Node module-format, and SWIG warnings remain.
- [x] Add focused regression coverage for existing ranking fixtures, identity
  ambiguity, filtering, source traceability, missing telemetry, schema
  compatibility, and exact export output. The Node and Python suites include
  the relevant parser, ranking, share-link, data-quality, and pipeline cases.
- [x] Review desktop, tablet, and mobile layouts, keyboard interaction,
  accessibility, route behavior, Hungarian formatting, canonical/noindex
  metadata, and legacy redirects. Production-browser checks covered 320px
  through 1440px viewports, key dashboard interactions, route metadata, and
  console/page errors.
- [x] Refresh design documentation from the shipped UI without changing the
  pinned Telemetry Pulse source brief.
- [x] Complete the final finish review after all intended surfaces are built.
  The reviewer found no material mismatches on the sampled home, dashboard,
  methodology, descriptive/unavailable, navigation, and responsive surfaces;
  unsampled routes were outside the review scope.

## Current release boundary

The shared foundation, complete IPSC vertical slice, IDPA, IMSSU, and Steel
Challenge season-ranking compositions, and Gyorskombinált participation
surface, descriptive Gyorspont/IPRF states, and shared application surfaces
are usable increments. The available-source review is complete; optional
telemetry artifacts and advanced shot-level analytics are intentionally
deferred because the reviewed sources do not support them. Final verification,
design documentation, and the sampled finish review are complete; this tracker
does not imply a production deployment.
