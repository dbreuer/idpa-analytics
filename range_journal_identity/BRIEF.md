# Range Journal — Brand Identity

Version 2.0 · Production sources: `svg/` · Generator: `../../scripts/build-brand-svgs.py` ·
Raster pipeline: `../../scripts/build-brand-assets.sh` · Live tokens: `../../packages/shared/src/tokens.ts`

**Tagline:** SHOOT · TRACK · IMPROVE (secondary element; never in app icons or compact lockups)

---

## 1. Concept

A confident, modern sport-performance identity for competitive shooters: precise, technical,
energetic and community-oriented — closer to performance motorsport than tactical gear.

**The mark** is an **RJ monogram inside an open crosshair ring**. The R and J lean forward (10°
shear) for speed; the ring is interrupted at the four cardinal points by crosshair ticks. R carries
the foreground colour; J and the ring carry Range Orange.

Never use firearms, bullets, casings, camouflage or military styling as brand imagery.

## 2. Colour

| Colour | Hex | Use | Print approximation* |
|---|---|---|---|
| Charcoal | `#252A2E` | Backgrounds, text, apparel | CMYK ≈ 72 / 60 / 54 / 62 · Pantone 432 C |
| Orange | `#FF6A00` | Accent, J, ring, key actions | CMYK ≈ 0 / 70 / 100 / 0 · Pantone 1585 C |
| White | `#FFFFFF` | Contrast, reversed logos | — |

\*Closest practical approximations only. Confirm final values with the printer.

No other brand colours. In the app, neutral tonal steps of charcoal are used for surfaces and
borders (see `tokens.ts`); success/info/danger colours remain functional, not brand colours.

**Contrast (WCAG 2.x)**
- White on charcoal ≈ 13.9:1 · Orange on charcoal 5.05:1 (text OK)
- Charcoal on orange 5.05:1 → button labels on orange use charcoal (`onPrimary`), never white (2.87:1)
- Orange on white is 2.87:1 — do **not** use for body text. Light-mode accent *text* uses the darker
  derived `#B83806` (5.1:1); orange stays for fills, icons ≥ 24 px and large graphics.

## 3. Logo system

Everything derives from one construction on a 100 × 100 grid (see `build-brand-svgs.py`).

| Lockup | File stem | Use |
|---|---|---|
| Primary horizontal | `RJ_logo-primary-horizontal` | Headers, web, documents |
| Stacked | `RJ_logo-stacked` | Splash, onboarding, print |
| Monogram (full crosshair) | `RJ_logo-monogram` | Avatars, social, apparel, patches |
| Compact | `RJ_logo-compact` | ≤ 32 px, app icons, favicon (heavier ring, vertical ticks only) |

Colour suffixes: `_color` (light backgrounds: charcoal + orange), `_color-reversed` (dark
backgrounds: white + orange), `_white`, `_black` (one-colour print, engraving, embroidery).

- **Clear space:** ½ ring diameter on all sides. **Minimum size:** monogram 24 px / 8 mm; compact
  16 px; horizontal lockup 120 px / 30 mm wide; stacked 80 px.
- **Don't:** stretch, skew, rotate, outline, add shadows or gradients, recolour outside the
  variants, place on busy photos without a charcoal scrim, set the wordmark on a curve, or redraw
  the letters.
- All artwork is filled vector paths (no strokes, raster or live text).

### Wordmark

`RANGE JOURNAL` — Orbitron ExtraBold (800), outlined, sheared 10° to match the mark. `RANGE` in
text colour, `JOURNAL` in orange. The English brand name is used on every locale; do not localise
the lockup.

## 4. Typography

| Role | Font | Notes |
|---|---|---|
| Display / titles / numerals | **Orbitron** 700–800 | Wide face; allow ~1.5× the width of a condensed face |
| Body / UI / support | **Montserrat** 400–800 | |
| Data / timers | JetBrains Mono | Existing app convention, unchanged |

Licences: Orbitron and Montserrat are SIL Open Font License 1.1 (`fonts/*-OFL.txt`; web copies in
`apps/web/public/fonts/`). Source: github.com/google/fonts (`ofl/orbitron`, `ofl/montserrat`).
Orbitron has no Hungarian double-acute glyphs (ő, ű); the web stack falls back per glyph to
Montserrat.

## 5. App icons

Square 1024 px masters with no baked corners (the platform applies its mask) and no text.

| File | Background | Symbol |
|---|---|---|
| `ios-icon.svg` / `RJ_logo-app-icon_charcoal.png` | Charcoal | White R, orange J + ring |
| `ios-icon-orange.svg` / `…_orange.png` | Orange | White R, charcoal J + ring |
| `ios-icon-white.svg` / `…_white.png` | White | Charcoal R, orange J + ring |
| `ios-icon-dark.svg`, `ios-icon-tinted.svg` | iOS appearance variants (tinted = luminance master) | |
| `android-foreground/background/monochrome.svg` | Adaptive; mark inside the 66 dp safe zone | |

The mark occupies ~66% of the canvas (~58% on Android adaptive).

## 6. Splash, web, social

- **Splash:** flat charcoal, centred reversed stacked lockup (`splash-icon.svg`); native launch
  images are generated for phone and tablet.
- **Web:** header lockups (`apps/web/public/brand/lockup-horizontal-{light,dark}.svg`), inline
  monogram in the sticky header, favicon (SVG + 32 px PNG), `apple-touch-icon.png`, 192/512 icons,
  Open Graph card `og-image.png` (1200 × 630, includes the tagline).

## 7. Export naming

`RJ_logo-<lockup>_<variant>.<ext>`; raster exports add `@1x/@2x/@4x`. Transparent PNGs are sRGB;
opaque icons have no alpha. Exports live in `export/`; `svg/` is the source of truth.

## 8. Regenerating

```bash
bash scripts/build-brand-assets.sh   # needs python3 + fonttools, rsvg-convert, ImageMagick
```

Never hand-edit generated SVGs or PNGs; change `build-brand-svgs.py` and re-run. Native icon and
splash changes require a new native build (not OTA).

## 9. Not yet produced

Merchandise artwork/mockups, marketing templates, brand-guidelines PDF, and a new UI icon family.
Existing `svg/nav` and `svg/performance` icons are unchanged. The mockups supplied with the brief
are inspiration only; the production logo is rebuilt, not traced.
