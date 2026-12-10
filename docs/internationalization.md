# Public language coverage

The existing unprefixed URLs remain Hungarian. `/en` is the translated English
landing page; names and official discipline labels remain as published. Its
discipline links explicitly lead to Hungarian pages. Season dashboards,
methodology and other discipline pages do not yet have English translations;
unsupported `/en/...` URLs return an English 404, not Hungarian content.
The 404 is a minimal standalone HTML response rather than the dashboard shell.
The language links therefore connect the two home pages rather than pretending
to preserve untranslated pages. The sitemap advertises hreflang only for those
two equivalent pages.

The `(hu)` and `(en)` route groups have separate static root layouts, each
setting its own document language in the server-rendered HTML. Navigation
between root layouts performs a full page load. Existing unprefixed URLs do not
change, and the dashboard continues to read the local JSON at build time.
The global unmatched-route fallback uses the Hungarian 404; the English
catch-all returns its own English 404.
English copy is kept in `lib/i18n.ts`; adding an English route requires a complete
translation, locale-aware formatting, and an equivalent-page mapping before
advertising it via navigation or hreflang.
