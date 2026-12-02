# Skill: Testing & QA

## Purpose
Provide confidence that application behaviour, domain calculations and data integrity remain correct.

## Workflow
1. Inspect test tooling and conventions.
2. Derive tests from acceptance criteria and failure modes.
3. Unit-test pure domain calculations and validation.
4. Integration-test persistence, APIs, imports and authorization.
5. E2E-test important user journeys.
6. Add regression fixtures for every confirmed defect.
7. Run lint, typecheck, tests and production build.
8. Report exact commands and outcomes.

## Guardrails
- Never claim tests passed if they were not run.
- Avoid brittle tests coupled to implementation details.
- Do not mock the domain calculation in tests intended to validate it.
- Treat data correctness tests as release-critical.

## Outputs
Test plan, automated tests, reproducible defect reports and release-readiness summary.
