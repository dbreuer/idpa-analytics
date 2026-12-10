import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
import test from "node:test";
import vm from "node:vm";

import ts from "typescript";

const source = fs.readFileSync(new URL("../components/dashboard/ipsc-list-controls.tsx", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
}).outputText;
const exports = {};
const fallbackRequire = createRequire(import.meta.url);
vm.runInNewContext(compiled, {
  exports,
  require: (name) => name === "@/lib/utils" ? { formatNumber: String } : fallbackRequire(name),
});

test("IPSC lists preview three, paginate by ten, and preserve the final page", () => {
  const items = Array.from({ length: 24 }, (_, index) => `Entry ${index + 1}`);
  const select = (query, expanded, page) => exports.getIpscListPage(items, (item) => item, query, expanded, page);
  assert.deepEqual(Array.from(select("", false, 0).visible), items.slice(0, 3));
  assert.deepEqual(Array.from(select("", true, 0).visible), items.slice(0, 10));
  assert.deepEqual(Array.from(select("", true, 1).visible), items.slice(10, 20));
  assert.deepEqual(Array.from(select("", true, 2).visible), items.slice(20));
  assert.equal(select("", true, 9).currentPage, 2);
});

test("IPSC list search filters before paging and handles empty results", () => {
  const items = ["Alpha", "Bravo", "ALPHABET", "Charlie"];
  const search = (query) => exports.getIpscListPage(items, (item) => item, query, false, 0);
  assert.deepEqual(Array.from(search(" alpha ").visible), ["Alpha", "ALPHABET"]);
  assert.equal(search("missing").filteredCount, 0);
  assert.equal(search("missing").visible.length, 0);
});
