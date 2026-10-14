---
name: Telemetry Pulse
description: As-built shared visual system for source-traceable Hungarian shooting-sport analytics.
colors:
  background: "#0b1326"
  foreground: "#dae2fd"
  paper: "#131b2e"
  paper-raised: "#222a3d"
  paper-deep: "#060e20"
  ink: "#dae2fd"
  ink-muted: "#e4beba"
  rule: "rgb(255 255 255 / 10%)"
  signal: "#ff5451"
  signal-dark: "#ffb3ad"
  signal-wash: "rgb(255 84 81 / 12%)"
  positive: "#10b981"
  secondary: "#4cd7f6"
  tertiary: "#ffb95f"
  chart-ink: "#b7c5df"
  chart-grid: "rgb(255 255 255 / 10%)"
  footer-accent: "#4cd7f6"
  footer-copy: "#e4beba"
  footer-muted: "#e4beba"
typography:
  display:
    fontFamily: "Outfit, sans-serif"
    fontSize: "clamp(3.6rem, 9.2vw, 7rem)"
    fontWeight: 800
    lineHeight: 0.82
    letterSpacing: "-0.055em"
  headline:
    fontFamily: "Outfit, sans-serif"
    fontWeight: 600
    letterSpacing: "-0.015em"
  body:
    fontFamily: "Inter, sans-serif"
    fontSize: "1rem"
    lineHeight: 1.65
  label:
    fontFamily: "Inter, sans-serif"
    fontWeight: 700
    letterSpacing: "0.1em"
    textTransform: uppercase
  telemetry:
    fontFamily: "ui-monospace, SFMono-Regular, Consolas, monospace"
    fontVariantNumeric: tabular-nums
rounded:
  sm: "0.25rem"
  DEFAULT: "0.5rem"
  md: "0.75rem"
  lg: "1rem"
  xl: "1.5rem"
  full: "9999px"
spacing:
  gutter: "1rem"
  gutter-md: "1.5rem"
  gutter-lg: "2.25rem"
  section-gap: "clamp(3rem, 6vw, 5.25rem)"
---

# Telemetry Pulse

This is the as-built design reference for the shared application surfaces. It
records the shipped implementation; the pinned
[Telemetry Pulse brief](docs/stitch_shooting_wrapped_infographic_redesign/telemetry_pulse/DESIGN.md)
remains the source direction. The implementation is grounded in the current
tokens and components in `app/globals.css` and `components/ui/`.

## Visual direction

The interface is a midnight-blue competition console: layered navy surfaces,
cool pale text, fine translucent rules, and subtle red/cyan light over a
low-contrast 32px dot field. Outfit gives headlines and key figures a compact,
confident display voice; Inter keeps navigation, controls, explanations, and
competitor names legible. Data and official source links remain the subject,
not decorative telemetry or unsupported claims.

The shared system supports the home gateway, discipline and season dashboards,
methodology, descriptive and unavailable states, and common navigation and
footer. Page composition and analytics remain specific to each discipline.

## Color

- **Midnight surfaces:** `background` is the page canvas; `paper`,
  `paper-raised`, and `paper-deep` establish adjacent content and header layers.
- **Coral signal:** `signal` marks active navigation, important values, and
  primary actions. `signal-dark` is its light interaction/state counterpart;
  `signal-wash` is a restrained selection background.
- **Cyan and gold:** `secondary` supplies visible focus and supporting
  emphasis; `tertiary` is an additional warm signal where the surface needs it.
- **Positive state:** `positive` is reserved for genuinely positive or
  available data state. Do not use it as generic decoration.
- **Text and rules:** `ink` and `foreground` carry primary content, `ink-muted`
  carries supporting labels, and `rule` separates dense reporting surfaces.
- **Charts:** use `chart-ink` and `chart-grid` for legible axes and structure.
  Series colors and meanings remain discipline- and metric-specific; never
  imply that a shared color means the same measure across sports.

## Typography

- **Outfit:** display headlines, section headings, and large result figures.
  The season hero scales from `3.6rem` to `7rem`, with tight leading and
  tracking as implemented in `.hero-title`.
- **Inter:** body copy, navigation, controls, labels, and names. Body text uses
  relaxed line height for explanations and methodology.
- **Monospaced/tabular figures:** use for compact telemetry where aligned
  numbers improve scanning. The global interface also enables tabular numerals.
- Uppercase labels are compact and tracked; reserve them for short factual
  labels rather than paragraphs.

Both active families are self-hosted with Latin and Latin Extended subsets.
Inter is the interface family and Outfit is the display family.

## Layout and surfaces

- Keep content in a centered, responsive measure. The shared season hero and
  dashboard content use an 88rem maximum width; navigation uses a wider 96rem
  rail.
- Keep the fixed site header, season filters, and section navigation distinct
  from the content canvas. Active navigation uses a short coral underline.
- Organize season facts in ruled ledgers and analytics in clear, aligned
  sections. Increase section spacing on larger viewports without wasting
  narrow-screen space.
- Panels use layered navy fills, subtle borders, and restrained inset edge
  lighting. Reserve a soft shadow for floating chart tooltips rather than
  elevating every card.
- Preserve official organization and discipline marks as original artwork,
  in their actual linked context.

## Interaction and accessibility

- Keep visible keyboard focus; cyan is the shared focus outline.
- Maintain usable touch targets, labelled controls, semantic headings, and
  keyboard-operable navigation and filters.
- Respect `prefers-reduced-motion`; transitions communicate state and do not
  carry essential information.
- Keep charts, rankings, selected states, and availability understandable
  without color alone. Maintain readable contrast over the layered surfaces.
- Support narrow screens down to 320px without page-level horizontal overflow;
  wide tabular data should remain contained within its own surface.

## Product and data integrity

Visual consistency does not make scoring methods portable between disciplines.
Keep each dashboard's ranking, eligibility, denominator, and source attribution
specific to its validated data. Clearly distinguish descriptive surfaces from
validated rankings, preserve missing-data and parsing diagnostics, and do not
present shot-level telemetry unless a public source supports it.
