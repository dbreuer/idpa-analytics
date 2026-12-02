# Skill: Accessibility

## Purpose
Make all public and administrative experiences usable by people with different access needs.

## Target
Use WCAG 2.2 AA as the engineering target where applicable.

## Workflow
1. Use semantic HTML and accessible component primitives.
2. Ensure keyboard operation and visible focus.
3. Provide labels, instructions and useful error messages for forms.
4. Maintain sufficient text and non-text contrast.
5. Respect reduced-motion settings.
6. Provide chart summaries or data tables.
7. Check headings, landmarks, dialogs and screen-reader announcements.
8. Test zoom and narrow viewports.

## Guardrails
- Never communicate status using color alone.
- Do not autoplay essential animated content.
- Do not trap keyboard focus.
- Do not use inaccessible custom controls where native controls work.

## Validation
Combine automated checks with keyboard-only and screen-reader spot checks. Document known exceptions.
