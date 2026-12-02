# Skill: IPSC Domain

## Purpose
Apply IPSC-specific terminology and scoring concepts correctly in the data model, import pipeline and user experience.

## Use when
Implementing IPSC competitions, match results, stages, divisions, categories, scoring, penalties or rankings.

## Workflow
1. Identify the applicable rulebook/version, match level and source format.
2. Confirm which fields are actually present in the source.
3. Model match, stage and competitor results separately where required.
4. Keep points, hit factor, stage percentage, penalties, status and overall placement semantically distinct.
5. Document calculation precision, rounding and tie behaviour from the applicable rules.
6. Validate calculations against authoritative examples.
7. Record rulebook/version assumptions with the calculation.

## Guardrails
- Do not infer rules from a field name alone.
- Do not substitute IDPA concepts or formulas.
- Do not invent missing stage data.
- Do not describe an independently calculated season table as an official IPSC ranking.
- When rules or source semantics are unclear, stop and request domain review.

## Validation
Use known match examples and independently verify intermediate stage and match calculations against the applicable authoritative rule source.
