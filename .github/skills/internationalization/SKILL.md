# Skill: Internationalization

## Purpose
Deliver consistent Hungarian and English experiences across routes, content, metadata and data formatting.

## Workflow
1. Inspect the existing i18n library and locale routing.
2. Use `/hu/` and `/en/` route prefixes if consistent with project architecture.
3. Keep UI messages in locale files, not inline page components.
4. Format dates, numbers and units with locale-aware APIs.
5. Add language switch links that preserve the current page where possible.
6. Add correct metadata, canonical URLs and hreflang alternates.
7. Test long translations and Hungarian diacritics.

## Guardrails
- Do not translate personal names, club names or official competition titles.
- Maintain a reviewed glossary for IPSC and IDPA terminology.
- Avoid concatenating translated fragments.
- Do not silently fall back to the wrong language for critical content.

## Validation
Test both locales, missing keys, date/number formatting, route switching and SEO metadata.
