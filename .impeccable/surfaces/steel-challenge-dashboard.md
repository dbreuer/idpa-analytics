# Steel Challenge telemetry dashboard

- **Scope and mode:** The Steel Challenge season page established the site-wide telemetry design system; retain its discipline-specific ranking behavior within the shared operate surface.
- **Audience and task:** Hungarian Steel Challenge competitors compare division standings, season activity, competitor histories, and official event records.
- **Proof and constraints:** Use only normalized season results, competition-calendar facts, and official source links. Preserve season routing, filters, section navigation, data-quality diagnostics, and calculated placement-percentile rankings. Do not invent national records, stage timings, plate layouts, shooter ratings, or coaching advice.
- **Chosen direction:** Use the shared Telemetry Pulse system documented in the root [`DESIGN.md`](../../DESIGN.md) and pinned brief. Keep the Lövésznapló identity and functional navigation, with coral as the primary signal, cyan for focus, and green reserved for positive or available data state.
- **THESIS:** Read each division ranking as a traceable competition-field benchmark, not a collection of unverified record claims.
- **WORLD:** Midnight `#0b1326` canvas, layered navy panels, translucent rules, coral `#ff5451` signal, cyan `#4cd7f6` focus, and gold `#ffb95f` supporting emphasis. Green is reserved for positive or available data state.
- **TYPOGRAPHY:** Use Outfit for the season title, section and division headings, and large result figures. Use Inter for explanatory copy, controls, and names; reserve monospaced tabular figures for compact measurements.
- **FORM:** Follow the pinned Telemetry Pulse brief and current shared implementation. Keep every figure tied to normalized Steel Challenge season data.
- **FIRST VIEWPORT:** Fixed filters and section navigation lead into a Steel Challenge season masthead, source/update context, comparable-field count, and a compact season-facts ledger.
- **VISITOR PATH:** Scan division leaders, expand the remaining field, inspect a selected competitor's source-backed results, compare season activity, then review the event archive and data-quality exclusions.
- **SIGNATURE INTERACTION:** Division cards expose a concise top-three board; native disclosure expands the full division field without hiding ranking identity or removing keyboard access.
- **RESPONSIVE:** Preserve readable tables through horizontal overflow containers; collapse division cards and the compact, ruled season-facts ledger to one column on narrow screens.
- **HONEST RISK:** The reference image includes unsupported stage records, raw times, and calculator outputs; omit those rather than imply official or computed facts that the pipeline does not contain.
