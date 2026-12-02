# Editorial dashboard assets

Bundled marks are official source artwork. They remain in their original colors and
are linked to the corresponding organization's or discipline's official website.
They are not sponsorship or endorsement claims.

| Local file | Description | Source |
| --- | --- | --- |
| `public/logos/mdlsz.png` | MDLSZ organization mark | https://mdlsz.com/wp-content/uploads/2023/03/mdlsz_szines_logo-hueng.png |
| `public/logos/idpa.svg` | IDPA organization mark | https://www.idpa.com/wp-content/themes/idpa/assets/images/theme-images/idpa-logo.svg |
| `public/logos/ipsc.png` | IPSC discipline mark | https://mdlsz.com/wp-content/uploads/2026/03/IPSC-szakag.png |
| `public/logos/imssu.png` | IMSSU discipline mark | https://mdlsz.com/wp-content/uploads/2026/03/3-1.png |
| `public/logos/idpa-discipline.png` | IDPA discipline mark | https://mdlsz.com/wp-content/uploads/2026/03/4-1.png |
| `public/logos/gyorskombinalt.png` | Gyorskombinált discipline mark | https://mdlsz.com/wp-content/uploads/2026/03/6-1.png |
| `public/logos/steel-challenge.png` | Steel Challenge discipline mark | https://mdlsz.com/wp-content/uploads/2026/03/2-1.png |
| `public/logos/gyorspont.png` | Gyorspont és hazai versenyszámok discipline mark | https://mdlsz.com/wp-content/uploads/2026/03/5-1.png |
| `public/logos/iprf.png` | IPRF discipline mark | https://mdlsz.com/wp-content/uploads/2026/03/7-1.png |

The MDLSZ homepage links each discipline image to its official discipline page; the
typed link-to-image associations are maintained in `lib/associations.ts`.

## Range Journal identity

The supplied `range_journal_identity/BRIEF.md` defines the production identity.
The header/footer lockup is copied unchanged from
`range_journal_identity/svg/logo/RJ_logo-primary-horizontal_color-reversed.svg`
to `public/brand/lockup-horizontal-dark.svg`. The SVG favicon comes from
`range_journal_identity/svg/app-icon/favicon.svg`; the touch icon is the supplied
`range_journal_identity/export/RJ_logo-web-icon_192.png`.
Reference UI: https://github.com/dbreuer/range-trainer-app/tree/main/apps/web.

## Fonts

Orbitron (display) and Montserrat (interface) are copied from the supplied brand
kit with their Open Font License notices into `public/fonts/`. Orbitron falls
back to Montserrat for Hungarian double-acute glyphs. No external font service
is used. Legacy font files remain but are not loaded by the current interface.

- Orbitron: https://github.com/google/fonts/tree/main/ofl/orbitron
- Montserrat: https://github.com/google/fonts/tree/main/ofl/montserrat
