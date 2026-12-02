# AGENTS.md — Hungarian Sport Shooting Statistics

This file is the repository-wide operating contract for AI coding agents and human contributors. Read it before making changes. More focused specialist guidance lives in `.agents/skills/*/SKILL.md`.

## 1. Mission

Build a trustworthy, bilingual (Hungarian and English) statistics platform for Hungarian competitive sport shooting. Start with IPSC and IDPA; keep the core extensible to other disciplines. The experience combines an interactive annual sports yearbook with useful exploration of shooters, clubs, competitions, rankings and historical trends.

**Priority order:** data correctness and provenance → security and privacy → maintainability → accessibility → performance → visual polish.

## 2. Non-negotiable rules

1. Inspect the repository and existing instructions before changing code.
2. Never invent competition results, shooters, clubs, official records, rules or ranking conclusions.
3. Clearly label mock/demo data and never mix it with production data.
4. Keep IPSC and IDPA scoring logic separate. Do not infer one discipline's rules from the other.
5. Distinguish unique shooters, competition entries/participations, completed results, competitions and stages.
6. Preserve original source files and raw imported values. Every published result must be traceable to its source and import batch.
7. Do not assume names uniquely identify people. Ambiguous identity matches require review.
8. Clearly distinguish official source rankings from independently calculated platform rankings. Never claim federation endorsement or official status without authorization.
9. Enforce authorization on the server. Client-side checks are not security controls.
10. Do not expose private contact details or unnecessary personal data.
11. Do not add dependencies or architectural complexity without a reason.
12. Never claim a command, test, build or deployment succeeded unless it was actually run and verified.

## 3. First-run repository procedure

Before implementation:
- Read this file and all relevant existing README/CONTRIBUTING/agent instructions.
- Inspect package manifests, lockfiles, source tree, tests, database schema and CI configuration.
- Identify the actual framework, package manager, runtime and deployment target.
- Run the existing validation commands where practical.
- Summarize the current architecture and gaps.
- Propose a small plan with acceptance criteria.

Do not replace an existing working stack just because the preferred stack below differs.

## 4. Agent coordination

The lead/solution-architect agent owns decomposition, interfaces, architecture and final integration.

Use specialist skills from `.agents/skills/` when relevant:
- `solution-architecture`
- `sports-analytics-ux`
- `design-system`
- `frontend-development`
- `data-visualization`
- `database-architecture`
- `data-ingestion`
- `ipsc-domain`
- `idpa-domain`
- `sports-ranking-engine`
- `internationalization`
- `accessibility`
- `testing-qa`
- `application-security`
- `performance-optimization`
- `technical-documentation`

Parallelize only tasks with stable interfaces and minimal shared-file conflicts. The lead agent must review all specialist output, resolve inconsistencies and run final integration checks. If the environment does not support subagents, perform the same roles sequentially.

## 5. Preferred architecture

Use existing repository conventions first. If creating a new project, the default direction is:
- Next.js App Router, React and TypeScript
- Tailwind CSS and accessible component primitives
- PostgreSQL with Prisma or a justified alternative
- next-intl or an equivalent maintained i18n solution
- Apache ECharts for complex data visualizations
- Motion for React for restrained UI animation
- MapLibre GL only when geographic features are implemented
- Background jobs for expensive imports and recalculations
- Object storage for original result documents
- CI checks, application monitoring and managed database backups

Prefer a modular monolith initially. Keep domain logic independent of UI and persistence details. Introduce separate services only when a concrete operational or scaling need exists.

## 6. Domain boundaries

### Shared core
Potential shared concepts: Discipline, Shooter, ShooterAlias, Club, ShooterClubHistory, Competition, Season, Division, Category, ResultSource, ImportBatch, AuditEvent.

### Discipline-specific modules
IPSC and IDPA must own their own scoring semantics, penalties, statuses, calculations and rule-version assumptions. Shared entities must not imply shared scoring formulas.

### Ranking methodology
Every platform-calculated ranking must define:
- Purpose and whether it is official or independent
- Season boundaries and timezone semantics
- Eligible competitions and results
- Participation thresholds, if any
- Exclusions and result statuses
- Tie-breaking rules
- Calculation version and input dataset version
- Last recalculation/publication timestamp

Keep historical calculation versions reproducible.

## 7. Data import and publication

Use a staged, auditable pipeline:

`UPLOADED → PROCESSING → VALIDATION_REQUIRED → APPROVED → PUBLISHED`

A failure state may be added where needed. Keep raw files immutable and record a checksum, source, uploader, timestamp, parser version and source references. Parsing must not directly publish results.

Show row-level errors and warnings. Preserve uncertain mappings for human review. Imports and retries must be idempotent. Publication and correction actions must be authorized and audited.

## 8. UX and visual language

The visual direction is premium sports analytics / motorsport telemetry, not military UI.

Baseline tokens (adapt only through documented design-system changes):
- Background `#181A1D`
- Surface `#24282C`
- Elevated `#30353A`
- Border `#41464B`
- Orange `#F28C28`
- Orange highlight `#FFAA4D`
- Primary text `#F5F5F5`
- Secondary text `#A8ADB3`

Typography direction: Barlow Condensed for display, Inter for interface/body, IBM Plex Mono for technical values. Check repository assets and licensing before adding fonts.

Use animation to support narrative, not obstruct it. Respect `prefers-reduced-motion`; do not hijack scrolling. Charts need accessible labels and a tabular/text alternative. Support desktop, tablet and mobile.

## 9. Internationalization

Hungarian and English are first-class locales. Prefer `/hu/` and `/en/` routes if compatible with the existing architecture. No hardcoded user-facing strings in components. Format dates and numbers by locale. Preserve official names and maintain a reviewed IPSC/IDPA glossary. Add canonical and hreflang metadata as appropriate.

## 10. Security and privacy

- Validate all untrusted input on the server.
- Enforce authorization at every protected API/action boundary.
- Keep secrets out of source control, logs and client bundles.
- Restrict and safely process uploaded files.
- Apply least privilege and rate limits where appropriate.
- Audit administrative changes.
- Minimize public personal data and provide a correction workflow.
- Follow applicable privacy and retention requirements; escalate legal uncertainty.

## 11. Engineering workflow

For every task:

1. **Inspect:** relevant code, docs, conventions and dependencies.
2. **Plan:** scope, affected modules, risks, acceptance criteria and tests.
3. **Implement:** small changes, typed contracts, reusable patterns.
4. **Validate:** relevant tests, lint, typecheck and production build.
5. **Document:** update docs and ADRs where behaviour or architecture changes.
6. **Report:** summarize changes, checks, outcomes and remaining limitations.

Avoid unrelated refactors. Do not silently change existing business rules. Do not suppress errors or loosen types to get a green build.

## 12. Quality gates

A task is done only when applicable checks pass:
- TypeScript/type checking
- Lint and formatting
- Unit tests for domain logic
- Integration tests for persistence, APIs and import workflows
- E2E tests for critical user journeys
- Production build
- Accessibility and responsive checks for UI changes
- Data reconciliation for statistics changes
- Security review for auth, uploads, personal data or admin changes

Report commands and actual outcomes. If a check cannot be run, state why and what remains unverified.

## 13. Documentation expectations

Keep relevant documentation current:
- `docs/architecture/` — system overview, data architecture, API architecture, ADRs
- `docs/domain/` — discipline definitions, IPSC/IDPA scoring references, ranking methodology
- `docs/data/` — import pipeline, data dictionary, quality rules
- `docs/design/` — design system, UX and accessibility
- `docs/operations/` — deployment, monitoring and security
- `docs/product/` — requirements and roadmap

Do not document planned behaviour as implemented.

## 14. Definition of done

A feature is complete when it meets acceptance criteria, follows architecture and design conventions, preserves data provenance, supports required locales, is responsive and accessible, has relevant passing tests, is documented, and has no unresolved critical issue.

## 15. Task completion report

Use this format:

- **Summary:** what changed
- **Files/modules:** key locations
- **Decisions:** important technical/domain decisions
- **Validation:** commands executed and actual results
- **Limitations:** known gaps or unverified behaviour
- **Next steps:** only concrete follow-up work

When domain facts are uncertain, stop, state the uncertainty and ask for an authoritative source or domain review. Trustworthiness is more important than guessing.
