# Telemetry source-feasibility review

**Review date:** 2026-10-14  
**Scope:** Representative public MDLSZ result PDFs available in the checked-in
2026 season data. This review records what those sources support; it does not
expand the published data schema.

## Evidence reviewed

| Discipline | Official result source |
|---|---|
| IDPA | [MDLSZ result PDF 3606](https://portal.mdlsz.com/eredmeny/3606/2026_54.pdf) |
| IPSC | [MDLSZ result PDF 3603](https://portal.mdlsz.com/eredmeny/3603/2026-51_import_2026-01-24%20-%2001-25.pdf) |
| IMSSU | [MDLSZ result PDF 3600](https://portal.mdlsz.com/eredmeny/3600/2026_49.pdf) |
| Steel Challenge | [MDLSZ result PDF 3628](https://portal.mdlsz.com/eredmeny/3628/2026_76.pdf) |
| Gyorskombinált | [MDLSZ result PDF 3727](https://portal.mdlsz.com/eredmeny/3727/2026_175.pdf) |
| GyorsPont | [MDLSZ result PDF 3632](https://portal.mdlsz.com/eredmeny/3632/2026_80.pdf) |
| IPRF | No 2026 result PDF or normalized season artifact was available in the local dataset to inspect. This is an evidence gap, not a finding that the discipline has no such source. |

The sampled result PDFs are event summaries. Their published rows can support
the discipline-specific result and participation views already represented in
the normalized data. They do not expose stage-by-stage results, shot splits,
first-shot times, target hit zones, or a reproducible hit-factor breakdown.
Those measures must not be estimated from placements, totals, or summary rows.

## Metric feasibility

| Discipline | Supported result signal and provenance | Units, denominator, and current calculation | Not supported by this sample |
|---|---|---|---|
| IDPA | Official placement; the `Megjegyzés` field carries a slash-separated value on some rows. The parser retains the raw note, recognizes one- and two-letter license prefixes, prefers a positive decimal suffix after `/`, and preserves a positive decimal time before `/` when the suffix is only a marker. | Placement is ordinal. Time is stored in seconds (`timeSeconds`), consistent with IDPA's [official match rules](https://www.idpa.com/wp-content/uploads/2023/12/2026-IDPA-Rulebook-2.pdf). Integer placeholders and zero/negative values are not treated as elapsed times. Existing normalized speed is the event's fastest recorded time divided by the competitor's time, averaged over that competitor's timed entries. It is descriptive, not an official ranking. | Stage/split times, first-shot time, hit zones, and a stage hit-factor breakdown. |
| IPSC | Official placement and published result percentage, with division and match context. | Placement percentile is `100 × (n − r) / (n − 1)`, where `n` is the number of eligible unique competitors in that match and division, and `r` is placement (ties use average rank). The season summary averages those event percentiles; it is a descriptive comparison, not an official championship result. | Stage-by-stage hit factor, shot splits, first-shot time, and hit-zone detail. |
| IMSSU | The source's `Eredmény` value is the silhouette hit count, with event and division context. | Unit is hits. Comparisons remain within the same event and division because target counts can differ between events. The existing event percentile uses the eligible field in that event/division; the season summary averages those percentiles. | Shot timing, individual target zones, and cross-event raw-hit comparisons. |
| Steel Challenge | Official placement with event and division context. | Placement percentile uses the same `100 × (n − r) / (n − 1)` formula, with average rank for ties and `n` limited to the event/division field. The season summary averages those values. | Stage strings/times, shot splits, first-shot time, and hit-zone detail. |
| Gyorskombinált | Published event, division, placement, and source result values are retained for the participation view. | Source values keep their published representation and units; the dashboard does not infer a champion or a cross-event score from row order. No derived denominator or ranking formula is introduced. | Shot-level timing, target zones, and a validated season-ranking model. |
| GyorsPont | Published event, division, placement, and source result values are retained in normalized rows. | Values remain source-linked and descriptive. There is no validated public ranking formula for this dataset, so no aggregate score or denominator is inferred. | Shot-level timing, target zones, and a validated season-ranking model. |
| IPRF | Not assessed: no representative local 2026 result source was available. | No metric, unit, denominator, or formula is approved from this review. | All additional analytics remain unverified until a representative official source is identified and reviewed. |

For IPSC, IMSSU, and Steel Challenge, the percentile calculation is dimensionless
and normalized to 0–100. Fields with fewer than two eligible competitors cannot
produce a meaningful percentile and are excluded by the existing adapters.
The formulas above describe the existing adapters; this source review adds no
new ranking, score, or public claim.

## IDPA parsing correction and compatibility

The IDPA samples exposed parsing defects: notes shaped like
`<license>/<decimal-time>` could be interpreted as a number beginning with the
license digits, one-letter license prefixes were not recognized, and numeric
zero placeholders could become elapsed times. Some notes put a valid decimal
time before `/` and a license or marker after it; DNF stage numbers could also
be mistaken for time. Both the Python pipeline and the TypeScript helper now
prefer a positive decimal value after `/`, fall back to a positive decimal
before `/`, recognize one- or two-letter license prefixes, and reject
integer-only, zero, or negative values as elapsed times.

The correction was piloted on 2026, then applied to the checked-in 2021–2026
IDPA artifacts. All six seasons retain their result row counts and schema
versions; normalized changes are limited to corrected `timeSeconds`,
recognized license IDs, and corresponding parsing-error diagnostics, while
dependent time/speed statistics are regenerated. The data-quality files are
also regenerated with current metadata. Tests cover decimal-comma values,
alternate license-prefix shapes, numeric-only decimal notes, zero placeholders,
both slash-separated time orders, DNF notes, license-only notes, and
non-IDPA notes.

## Gate outcome

- Existing, source-backed result-level metrics remain in place.
- No optional telemetry artifact or new metric was added: the reviewed summary
  PDFs do not contain the fields or denominators needed to calculate shot-level
  analytics reproducibly.
- Stage, hit-factor, split, first-shot, and hit-zone panels remain unavailable
  until a suitable official source is identified and reviewed for the relevant
  discipline and season.
- The IPRF source question remains open because no representative local sample
  was available.
- Any future source must be checked for identity, units, denominator,
  provenance, and a reproducible formula before implementation. Missing or
  failed source data must remain visible in pipeline diagnostics.
