# Skill: Database Architecture

## Purpose
Design a durable, auditable PostgreSQL data model for competitions, shooters, clubs, seasons and results.

## Core concepts
Shared entities may include Discipline, Shooter, ShooterAlias, Club, ShooterClubHistory, Competition, Season, Division, Category, ResultSource, ImportBatch and AuditEvent. Keep discipline-specific scoring details in explicit extension tables or typed domain records.

## Workflow
1. Inspect existing schema and migration history.
2. Define entity identity, ownership, cardinality and lifecycle.
3. Add constraints, indexes and uniqueness rules based on real business identifiers.
4. Preserve source provenance and raw imported records.
5. Design migrations to be safe and reversible where practical.
6. Consider query patterns for rankings and annual aggregation.
7. Document retention, correction and deletion behaviour.

## Guardrails
- Do not assume a shooter's name is a unique identifier.
- Do not overwrite raw source data with normalized values.
- Do not combine incompatible discipline scoring fields into ambiguous columns.
- Avoid premature denormalization; use materialized views or aggregates when measured need exists.
- Store timestamps consistently and define timezone semantics.

## Validation
Test constraints, duplicate handling, migration rollback strategy, referential integrity and representative query performance.
