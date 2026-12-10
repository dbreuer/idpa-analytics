// A real 404 response, not an English URL serving a Hungarian dashboard.
// Next's notFound() outside a prerendered route can emit an empty error shell
// before the nested boundary is rendered, so this response is self-contained.
export function GET() {
  return new Response(`<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex"><title>Page not found | Range Journal Statistics</title></head>
<body><main><h1>Page not found</h1>
<p>This page is not available in English. Season dashboards and methodology are currently available in Hungarian only.</p>
<p><a href="/en">Return to the English homepage</a></p></main></body></html>`, {
    status: 404,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
