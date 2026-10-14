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

## Fonts

Outfit (display) and Inter (interface) are subsets of the Google Fonts upstream
distributions. Their font binaries and Open Font License notices are self-hosted
in `public/fonts/`, so page rendering does not depend on a live font service.
Legacy Barlow Condensed and DM Sans files remain in the directory but are not
loaded by the current interface.

- Outfit: https://github.com/google/fonts/tree/main/ofl/outfit
- Inter: https://github.com/google/fonts/tree/main/ofl/inter
