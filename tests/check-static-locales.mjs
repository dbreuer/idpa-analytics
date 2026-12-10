// Run after `npm run build`: verifies the actual prerendered output.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const app = path.join(".next", "server", "app");
const manifest = JSON.parse(fs.readFileSync(path.join(".next", "prerender-manifest.json"), "utf8"));
const season = Object.keys(manifest.routes).find((route) => /^\/idpa\/\d{4}$/.test(route));
assert.ok(season, "an IDPA season must be prerendered");

for (const [route, file, lang, canonical] of [
  ["/", "index.html", "hu", "https://statisztika.lovesznaplo.hu"],
  ["/en", "en.html", "en", "https://statisztika.lovesznaplo.hu/en"],
  [season, `${season.slice(1)}.html`, "hu", `https://statisztika.lovesznaplo.hu${season}`],
  ["/idpa/methodology", "idpa/methodology.html", "hu", "https://statisztika.lovesznaplo.hu/idpa/methodology"],
]) {
  assert.equal(manifest.routes[route]?.compute, "static", `${route} must be prerendered`);
  const html = fs.readFileSync(path.join(app, file), "utf8");
  assert.match(html, new RegExp(`<html lang="${lang}"`));
  assert.ok(html.includes(`<link rel="canonical" href="${canonical}"/>`), `${route} canonical`);
}

assert.match(fs.readFileSync(path.join(app, "index.html"), "utf8"), /yearbook-shell/);
for (const file of ["index.html", "en.html"]) {
  const html = fs.readFileSync(path.join(app, file), "utf8");
  const official = html.match(/<a\b[^>]*href="https:\/\/mdlsz\.com\/idpa-szakag\/"[^>]*>[\s\S]*?<\/a>/);
  const internal = html.match(/<a\b(?=[^>]*href="\/idpa")(?=[^>]*class="home-discipline-link")[^>]*>[\s\S]*?<\/a>/);
  assert.ok(official, `${file} links the official IDPA artwork to its source`);
  assert.match(official[0], /<img\b/);
  assert.match(official[0], file === "en.html" ? /Official/ : /Hivatalos/);
  assert.ok(internal, `${file} links separately to the IDPA report`);
  assert.doesNotMatch(internal[0], /<img\b/);
}
console.log("Static locale HTML, canonical URLs and yearbook verified.");
