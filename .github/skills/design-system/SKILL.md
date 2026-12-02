# Skill: Design System

## Purpose
Maintain a consistent, accessible visual language across the platform.

## Use when
Creating or modifying tokens, typography, components, layouts, interaction states or themes.

## Baseline tokens
- Background: #181A1D
- Surface: #24282C
- Elevated: #30353A
- Border: #41464B
- Primary orange: #F28C28
- Orange highlight: #FFAA4D
- Primary text: #F5F5F5
- Secondary text: #A8ADB3
- Headings: Barlow Condensed
- Interface/body: Inter
- Technical values: IBM Plex Mono

## Workflow
1. Inspect existing tokens and components.
2. Extend semantic tokens rather than scattering raw values.
3. Define component anatomy, variants, states and responsive behaviour.
4. Use accessible primitives and consistent focus indicators.
5. Document usage and anti-patterns.
6. Add visual regression coverage for important components where available.

## Guardrails
- Do not create one-off styling when a reusable token or component is appropriate.
- Do not rely on color alone to communicate status.
- Avoid tiny text, low-contrast borders and excessive orange.
- Preserve light/dark theme support if already in scope.

## Validation
Check contrast, focus visibility, component states, responsive layout and consistency with existing patterns.
