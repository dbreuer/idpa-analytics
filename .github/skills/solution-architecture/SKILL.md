# Skill: Solution Architecture

## Purpose
Own the end-to-end technical design of the Hungarian Sport Shooting Statistics platform.

## Use when
Starting a project, changing system boundaries, selecting infrastructure or libraries, introducing a new domain capability, or resolving architectural trade-offs.

## Required inputs
- Product requirement and acceptance criteria
- Current repository structure and technology choices
- Existing architecture and constraints
- Data sensitivity, scale and operational requirements

## Workflow
1. Inspect the repository and current architecture before proposing changes.
2. Identify domain boundaries, dependencies, risks and existing reusable capabilities.
3. Prefer a modular monolith until independent scaling or deployment is demonstrably necessary.
4. Separate domain logic, application services, infrastructure and presentation.
5. Define contracts between modules before parallel implementation.
6. Record material decisions as ADRs with context, options, decision and consequences.
7. Define migration and rollback paths for breaking changes.

## Outputs
- Architecture proposal or diagram
- Module boundaries and interfaces
- ADRs for material decisions
- Risks, assumptions and implementation sequence

## Guardrails
- Do not rewrite working architecture without evidence.
- Do not introduce microservices by default.
- Do not couple core domain logic to a UI framework or ORM.
- Keep discipline-specific scoring behind explicit domain interfaces.
- Never claim a design is scalable without stating assumptions.

## Validation
Check dependency direction, security boundaries, failure modes, observability, testability and deployment implications.
