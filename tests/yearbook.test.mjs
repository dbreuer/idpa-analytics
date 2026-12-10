import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
import test from "node:test";
import vm from "node:vm";

import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";

const source = fs.readFileSync(new URL("../components/home/yearbook-index.tsx", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
}).outputText;
const exports = {};
const fallbackRequire = createRequire(import.meta.url);
const dependencies = {
  "next/link": { default: ({ children, ...props }) => React.createElement("a", props, children) },
  "next/image": { default: (props) => React.createElement("img", props) },
  "@/lib/discipline-paths": {
    disciplinePath: (slug) => `/${slug}`,
    seasonPath: (slug, year, hash = "") => `/${slug}/${year}${hash}`,
  },
  "@/lib/utils": { formatNumber: (number) => new Intl.NumberFormat("hu-HU").format(number) },
};
vm.runInNewContext(compiled, {
  exports,
  require: (name) => dependencies[name] ?? fallbackRequire(name),
});

test("yearbook selects the newest available season without mixing years or identities", () => {
  const disciplines = [
    { slug: "idpa", name: "IDPA", published: true, seasons: [{ year: 2025, competitions: 8, results: 12 }] },
    { slug: "ipsc", name: "IPSC", published: true, logo: { src: "/ipsc.png", width: 10, height: 10, href: "https://example.org/ipsc" }, seasons: [{ year: 2026, competitions: 4, results: 20 }] },
    { slug: "iprf", name: "IPRF", published: false, seasons: [{ year: 2026, competitions: 2, results: 5 }] },
  ];
  const html = renderToStaticMarkup(React.createElement(exports.YearbookIndex, { disciplines }));
  assert.match(html, /2026\. évi évkönyv/);
  assert.match(html, /href="\/ipsc\/2026#competitions"/);
  assert.match(html, /href="\/ipsc\/2026#details"/);
  assert.match(html, /href="https:\/\/example\.org\/ipsc"[^>]*aria-label="IPSC hivatalos szakági oldala"/);
  assert.match(html, /href="\/iprf\/2026"/);
  assert.doesNotMatch(html, /href="\/iprf\/2026#details"/);
  assert.doesNotMatch(html, /href="\/idpa\/2025/);
  assert.match(html, /eredménysorok száma nem azonos a versenyzők számával/);
});

test("yearbook explains an empty dataset without creating a season link", () => {
  const html = renderToStaticMarkup(React.createElement(exports.YearbookIndex, {
    disciplines: [{ slug: "idpa", name: "IDPA", published: true, seasons: [] }],
  }));
  assert.match(html, /Még nincs feldolgozott szezon/);
  assert.match(html, /Ebben az évben nincs elérhető szakági szezon/);
  assert.doesNotMatch(html, /for="yearbook-year"/);
  assert.doesNotMatch(html, /href="\/idpa\/\d{4}/);
});
