---
name: Telemetry Pulse
colors:
  surface: '#0b1326'
  surface-dim: '#0b1326'
  surface-bright: '#31394d'
  surface-container-lowest: '#060e20'
  surface-container-low: '#131b2e'
  surface-container: '#171f33'
  surface-container-high: '#222a3d'
  surface-container-highest: '#2d3449'
  on-surface: '#dae2fd'
  on-surface-variant: '#e4beba'
  inverse-surface: '#dae2fd'
  inverse-on-surface: '#283044'
  outline: '#ab8986'
  outline-variant: '#5b403e'
  surface-tint: '#ffb3ad'
  primary: '#ffb3ad'
  on-primary: '#68000a'
  primary-container: '#ff5451'
  on-primary-container: '#5c0008'
  inverse-primary: '#b91a24'
  secondary: '#4cd7f6'
  on-secondary: '#003640'
  secondary-container: '#03b5d3'
  on-secondary-container: '#00424e'
  tertiary: '#ffb95f'
  on-tertiary: '#472a00'
  tertiary-container: '#ca8100'
  on-tertiary-container: '#3e2400'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#ffdad7'
  primary-fixed-dim: '#ffb3ad'
  on-primary-fixed: '#410004'
  on-primary-fixed-variant: '#930013'
  secondary-fixed: '#acedff'
  secondary-fixed-dim: '#4cd7f6'
  on-secondary-fixed: '#001f26'
  on-secondary-fixed-variant: '#004e5c'
  tertiary-fixed: '#ffddb8'
  tertiary-fixed-dim: '#ffb95f'
  on-tertiary-fixed: '#2a1700'
  on-tertiary-fixed-variant: '#653e00'
  background: '#0b1326'
  on-background: '#dae2fd'
  surface-variant: '#2d3449'
typography:
  headline-xl:
    fontFamily: Outfit
    fontSize: 56px
    fontWeight: '800'
    lineHeight: 64px
  headline-xl-mobile:
    fontFamily: Outfit
    fontSize: 38px
    fontWeight: '800'
    lineHeight: 44px
  headline-lg:
    fontFamily: Outfit
    fontSize: 40px
    fontWeight: '700'
    lineHeight: 48px
  headline-lg-mobile:
    fontFamily: Outfit
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 34px
  headline-md:
    fontFamily: Outfit
    fontSize: 28px
    fontWeight: '600'
    lineHeight: 36px
  headline-sm:
    fontFamily: Outfit
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  stat-display:
    fontFamily: Outfit
    fontSize: 64px
    fontWeight: '900'
    lineHeight: 64px
  stat-display-mobile:
    fontFamily: Outfit
    fontSize: 44px
    fontWeight: '900'
    lineHeight: 48px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
  label-lg:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '600'
    lineHeight: 18px
  label-md:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '700'
    lineHeight: 16px
  label-sm:
    fontFamily: Inter
    fontSize: 10px
    fontWeight: '700'
    lineHeight: 14px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1rem
  gutter-md: 1.5rem
  gutter-lg: 2rem
  margin: 1rem
  margin-md: 2rem
  margin-lg: 3rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.5rem
---

## Brand & Style

This design system delivers a high-impact, performance-driven telemetry aesthetic tailored for the seasonal recap of practical shooting athletes and high-speed sports competitors. Inspired by cutting-edge telemetry displays and year-in-sport retrospectives, it merges the relentless velocity of match day with refined, computational precision.

The visual direction centers on **Athletic Telemetry & Precision Futurism**:
- **Carbon Depth**: Immersive, multi-tiered anthracite and deep obsidian backdrops frame the experience, eliminating daylight glare and centering focus purely on performance metrics.
- **Electric Accent Calibration**: High-visibility competition red provides urgent, visceral energy for primary accomplishments and hit factor breakdowns, while secondary performance tiers deploy laser optics teal and championship gold.
- **High-Density Legibility**: Rapid-scanning visual architecture engineered for instant stat absorption—split times, hit factors, stage percentiles, and match points.
- **Controlled Kinetic Vibrancy**: Selective luminescence, hairline borders, and subtle back-surface diffusion convey a tactical, high-tech instrument cluster without devolving into visual noise.

## Colors

The palette operates in a calibrated dark mode engineered to highlight dynamic metrics, glowing counters, and podium milestones.

- **Primary (`#EF4444`)**: IPSC Electric Red. Used for primary calls to action, peak hit factor indicators, record splits, and dominant performance badges.
- **Secondary (`#06B6D4`)**: Optics Teal. Represents precision, clean alpha streaks, telemetry speed overlays, and comparative sector times.
- **Tertiary (`#F59E0B`)**: Championship Gold. Reserved for season honors, match podium finishes, grand master thresholds, and trophy milestones.
- **Accent Emerald (`#10B981`)**: Match progression, positive delta indicators, zero-penalty stage clears, and personal records.
- **Neutral Canvas (`#090D16` to `#0F172A`)**: Deep carbon slate foundation layered into surface containers:
  - Base canvas: `#090D16`
  - Elevated card tier 1: `#0F172A` with 80% alpha blur
  - Elevated card tier 2: `#1E293B`
  - High-contrast border stroke: `rgba(255, 255, 255, 0.08)` to `rgba(239, 68, 68, 0.25)` on active states.

## Typography

Typography balances athletic boldness with analytical rigor:

- **Headlines & Metric Readouts (`Outfit`)**: High-energy geometric proportions provide impact for oversized percentage readouts, hit-factor tallies, and match division titles. Numbers feature tabular alignment characteristics where applicable to prevent layout shift during animated stat counter rollups.
- **Body & Data Grid (`Inter`)**: Pure utilitarian neutral type ensures extreme legibility across micro-labels, stage split comparisons, and penalty breakdowns under low ambient light.
- **Micro-Labels & Classifiers**: Uppercase styling with expanded tracking (`+0.05em` to `+0.08em`) applied to technical identifiers (e.g., `HIT FACTOR`, `STAGE 07`, `OVERALL PERCENTILE`, `IPSC PRODUCTION OPTICS`).

## Layout & Spacing

The layout employs a responsive 12-column fluid grid system engineered for modular story-driven progression, similar to mobile telemetry cards that expand into full analytical dashboards on larger screens:

- **Mobile Viewports (<768px)**: 4-column structure with edge margins of `1rem`. Cards stretch fluidly; hero statistics prioritize vertical narrative sequencing with `space-md` gaps.
- **Tablet Viewports (768px–1024px)**: 8-column layout with `1.5rem` margins and gutters. Metrics pair into complementary telemetry split cards (e.g., hit factor vs. raw time).
- **Desktop & Widescreen (>1024px)**: 12-column grid capped at 1280px max-width, `2rem` gutters, and `3rem` margins. Supports multi-pane seasonal data visualization: radar charts, stage breakdown heatmaps, and leaderboard progression tables.

## Elevation & Depth

Visual hierarchy uses deep-layer luminescence, edge highlights, and high-tech glassmorphism instead of heavy drop shadows:

- **Base Layer (Ground)**: Pitch carbon `#090D16` overlaid with a subtle 32px radial gradient mesh in electric red or cyan at 4–8% opacity to simulate ambient stadium lighting.
- **Level 1 (Telemetry Glass Cards)**: Translucent surface background (`rgba(15, 23, 42, 0.75)`) backed by a `16px` backdrop-filter blur. Encased in a micro hairline border (`1px solid rgba(255, 255, 255, 0.08)`).
- **Level 2 (Podium & Highlight Cards)**: Elevated containers with a `1px` top-edge highlight (`rgba(255, 255, 255, 0.18)`), lower edge shadow (`0 12px 32px rgba(0, 0, 0, 0.65)`), and a targeted drop-glow matching the accent color (e.g., `0 0 24px rgba(239, 68, 68, 0.15)` for Red or `0 0 24px rgba(245, 158, 11, 0.15)` for Gold).
- **Interactive States**: Hover and active card states introduce an elevated border brilliance (`rgba(239, 68, 68, 0.45)`) and slight upward y-axis translation (-2px).

## Shapes

The design system adopts roundedness level `2`:

- **Metric Cards & Modals**: `0.5rem` (`rounded-md`) to `1rem` (`rounded-lg`), creating modern athletic telemetry panels that feel technological yet ergonomic.
- **Interactive Controls & Buttons**: `0.5rem` corner radius maintain tight, industrial consistency.
- **Telemetry Badges & Division Tags**: Fully pill-shaped (`9999px`) or clipped corner chamfers exclusively for high-contrast division pills (Open, Standard, Production, Production Optics) to mimic competition timing tags.

## Components

### Buttons
- **Primary Action (Competition Red)**: Solid `#EF4444` background, `#FFFFFF` bold text (`Outfit` SemiBold), `0.5rem` border radius, high-contrast hover state featuring an ambient red box-glow (`0 0 16px rgba(239, 68, 68, 0.4)`).
- **Secondary Telemetry Action**: Translucent dark fill (`rgba(15, 23, 42, 0.8)`), `1px solid rgba(6, 182, 212, 0.4)`, electric teal text with subtle hover brightening.
- **Ghost Action**: Borderless with subdued neutral text (`#94A3B8`), illuminating to `#FFFFFF` on interaction.

### Telemetry & Wrapped Cards
- **Stat Counter Pod**: Compact card with a tiny micro-label at top (e.g., `AVG SPLIT TIME`), massive tabular numeral display (`Outfit`, `stat-display`), and a comparative trend badge at bottom (+0.12s vs 2025).
- **Leaderboard Podium Card**: Tiered ranking card with metallic foil borders:
  - 1st Place: `#F59E0B` Championship Gold hairline rim with soft radial bloom.
  - 2nd Place: Platinum `#E2E8F0` hairline rim.
  - 3rd Place: Bronze `#B45309` hairline rim.

### Badges & Chips
- **Division Indicators**: Condensed pill badges containing category tags (`OPEN`, `PROD OPTICS`). Solid `#1E293B` background with colored dot beacon (green for active classification, red for IPSC sanctioned match status).
- **Hit Factor Badges**: High-contrast, inverted pill chips. Background in primary red or optics teal with high-contrast text for critical thresholds (e.g., `HF 10.42` or `100.0%`).

### Data Visualizations & Progress Rails
- **Hit Distribution Rails (Alpha / Charlie / Delta / Miss)**: Segmented horizontal bar graphs utilizing Emerald for Alphas, Gold for Charlies, Dark Orange for Deltas, and Electric Red for Misses.
- **Percentile Ring Guages**: Dual-stroke circular SVG tracks with glowing progress heads and center-docked percentage values.

### Input Fields & Selectors
- **Search & Filter Inputs**: Recessed anthracite background (`#090D16`), `1px solid rgba(255, 255, 255, 0.1)`, `0.5rem` radius, placeholder text in muted cool slate (`#64748B`), focusing with an electric cyan border halo (`rgba(6, 182, 212, 0.35)`).