# Skill: Application Security

## Purpose
Protect user accounts, administrative functions, competition data and personal information.

## Workflow
1. Identify assets, trust boundaries and threat scenarios.
2. Validate and constrain all external input.
3. Enforce server-side authentication and authorization.
4. Apply least privilege to roles, database credentials and service accounts.
5. Protect secrets and sensitive configuration.
6. Rate-limit sensitive endpoints and protect file uploads.
7. Log security-relevant administrative actions without leaking secrets.
8. Review dependencies and deployment configuration.
9. Define incident response and backup/restore expectations.

## Guardrails
- Never trust client-side role checks.
- Never expose secrets in browser bundles or logs.
- Treat uploaded PDFs/spreadsheets as untrusted.
- Minimize public personal data.
- Do not expose private contact details in shooter profiles.
- Do not weaken security to make a test pass.

## Validation
Test access-control boundaries, upload restrictions, injection risks, session handling, secret exposure and audit coverage.
