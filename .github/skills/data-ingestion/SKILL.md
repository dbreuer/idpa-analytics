# Skill: Data Ingestion

## Purpose
Import official or authorized competition results from PDF, XLSX and CSV sources into a validated, traceable data pipeline.

## Workflow
1. Store the original file immutably with checksum, source, timestamp and uploader metadata.
2. Identify format, competition and discipline; reject or quarantine ambiguous files.
3. Parse into a staging representation without directly publishing records.
4. Normalize names, clubs, divisions, categories, dates and result statuses.
5. Validate required fields, duplicates, totals and discipline-specific rules.
6. Generate a review report for uncertain mappings and identity conflicts.
7. Require authorized approval before publication.
8. Preserve parser version, mapping decisions and import audit history.
9. Make retries idempotent.

## States
UPLOADED → PROCESSING → VALIDATION_REQUIRED → APPROVED → PUBLISHED
Failures should be represented explicitly and remain inspectable.

## Guardrails
- Never silently discard rows or errors.
- Never invent missing scores or identities.
- Preserve source row/page references where possible.
- Keep raw, staged and published data distinct.
- Treat uploaded files as untrusted input.

## Outputs
Import summary, row-level errors/warnings, proposed mappings, validation totals and audit metadata.

## Validation
Use fixtures from real authorized examples, malformed files, duplicate imports and edge cases. Reconcile published records against source documents.
