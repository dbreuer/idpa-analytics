# Skill: Sports Ranking Engine

## Purpose
Calculate transparent, reproducible season statistics and rankings from validated competition data.

## Workflow
1. Define the ranking purpose and whether it is official or platform-calculated.
2. Specify eligible competitions, results, participants and season boundaries.
3. Define inclusion/exclusion rules, minimum participation and tie-breaking.
4. Implement deterministic, versioned calculations.
5. Store calculation version, input dataset/version and execution timestamp.
6. Generate explainable ranking details for each participant.
7. Reconcile aggregates against source results and publish methodology.

## Required metric distinctions
Unique shooters, entries/participations, completed results, competitions, stages and clubs must not be conflated.

## Guardrails
- Never mix IPSC and IDPA scoring formulas.
- Never silently change methodology between seasons.
- Do not call a platform-created ranking official without authorization.
- Preserve disqualified, withdrawn, incomplete and excluded statuses distinctly.
- Make recalculation reproducible.

## Validation
Create fixtures for boundary dates, ties, duplicate results, disqualifications, missing stages, changing rule versions and zero-result seasons.
