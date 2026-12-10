import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import vm from "node:vm";

import ts from "typescript";

function createRoute({ environment = "development", enabled = "1", generate } = {}) {
  const source = fs.readFileSync(new URL("../app/api/wrapped-art/route.ts", import.meta.url), "utf8");
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const exports = {};
  const calls = [];
  const logs = [];
  vm.runInNewContext(compiled, {
    exports,
    require: (name) => {
      assert.equal(name, "ai");
      return { generateImage: async (options) => {
        calls.push(options);
        return generate ? generate(options) : { images: [{ mediaType: "image/png", uint8Array: new Uint8Array([137, 80, 78, 71]) }] };
      } };
    },
    process: { env: { NODE_ENV: environment, WRAPPED_AI_LOCAL: enabled } },
    Request, Response, FormData, File, URL, Uint8Array, Error, RangeError,
    console: { error: (...args) => logs.push(args) },
  });
  return { post: exports.POST, calls, logs };
}

function request(form, { origin = "http://127.0.0.1:3000", url = "http://127.0.0.1:3000/api/wrapped-art", host = new URL(url).host } = {}) {
  return new Request(url, { method: "POST", headers: { origin, host }, body: form });
}

test("art generation is disabled outside opted-in local development", async () => {
  for (const options of [{ environment: "production" }, { enabled: "" }]) {
    const route = createRoute(options);
    assert.equal((await route.post(request(new FormData()))).status, 404);
    assert.equal(route.calls.length, 0);
  }
  const route = createRoute();
  assert.equal((await route.post(request(new FormData(), { origin: "https://example.com" }))).status, 403);
  assert.equal((await route.post(request(new FormData(), { origin: "http://localhost:3000" }))).status, 403);
  assert.equal((await route.post(request(new FormData(), { origin: "http://example.com", host: "example.com" }))).status, 403);
  assert.equal((await route.post(request(new FormData(), { host: "example.com@127.0.0.1:3000" }))).status, 403);
  assert.equal(route.calls.length, 0);
});

test("the incoming loopback host is used when Next.js normalizes the request URL", async () => {
  const route = createRoute();
  const response = await route.post(request(new FormData(), {
    url: "http://localhost:3000/api/wrapped-art",
    host: "127.0.0.1:3000",
  }));
  assert.equal(response.status, 200);
  assert.equal(route.calls.length, 1);
});

test("anonymous artwork uses only the fixed prompt and returns an uncached image", async () => {
  const route = createRoute();
  const response = await route.post(request(new FormData()));
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.equal(response.headers.get("content-type"), "image/png");
  assert.equal(route.calls.length, 1);
  assert.equal(typeof route.calls[0].prompt, "string");
  assert.doesNotMatch(route.calls[0].prompt, /competitor name|club name|season statistics/i);
});

test("photos require consent and unexpected personal fields are rejected", async () => {
  const route = createRoute();
  const photo = new File([new Uint8Array([0xff, 0xd8, 0xff, 0xd9])], "portrait.jpg", { type: "image/jpeg" });
  const withoutConsent = new FormData();
  withoutConsent.append("photo", photo);
  assert.equal((await route.post(request(withoutConsent))).status, 400);
  const personalData = new FormData();
  personalData.append("name", "Example");
  assert.equal((await route.post(request(personalData))).status, 400);
  const approved = new FormData();
  approved.append("photo", photo);
  approved.append("photoConsent", "yes");
  assert.equal((await route.post(request(approved))).status, 200);
  assert.equal(route.calls.length, 1);
  assert.equal(typeof route.calls[0].prompt.text, "string");
  assert.equal(route.calls[0].prompt.images.length, 1);
  assert.deepEqual(Array.from(route.calls[0].prompt.images[0]), [0xff, 0xd8, 0xff, 0xd9]);
});

test("invalid images and provider failures are surfaced without generating a card", async () => {
  const route = createRoute({ generate: async () => { throw new Error("private provider details"); } });
  const invalid = new FormData();
  invalid.append("photo", new File(["not jpeg"], "portrait.jpg", { type: "image/jpeg" }));
  invalid.append("photoConsent", "yes");
  assert.equal((await route.post(request(invalid))).status, 400);
  const response = await route.post(request(new FormData()));
  assert.equal(response.status, 502);
  assert.doesNotMatch(await response.text(), /private provider details/);
});

test("gateway unavailability and authentication failures have actionable, sanitized responses", async () => {
  for (const [name, upstreamStatus, expectedStatus, expectedText] of [
    ["GatewayInternalServerError", 503, 503, /átmenetileg/],
    ["GatewayInternalServerError", 403, 502, /megtagadta a hozzáférést/],
    ["GatewayAuthenticationError", 401, 502, /hitelesítés/],
    ["GatewayRateLimitError", 429, 429, /kéréshatárt/],
  ]) {
    const error = Object.assign(new Error("private provider details"), { name, statusCode: upstreamStatus });
    const route = createRoute({ generate: async () => { throw error; } });
    const response = await route.post(request(new FormData()));
    assert.equal(response.status, expectedStatus);
    const body = await response.text();
    assert.match(body, expectedText);
    assert.doesNotMatch(body, /private provider details/);
    assert.doesNotMatch(JSON.stringify(route.logs), /private provider details/);
  }
});

test("nested network error codes are logged without provider messages", async () => {
  const cause = Object.assign(new Error("private network details"), { code: "ENOTFOUND" });
  const error = Object.assign(new Error("private gateway details", { cause: new Error("private request", { cause }) }), {
    name: "GatewayInternalServerError",
    statusCode: 500,
  });
  const route = createRoute({ generate: async () => { throw error; } });
  const response = await route.post(request(new FormData()));
  assert.equal(response.status, 502);
  assert.equal(route.logs[0][1].causeCode, "ENOTFOUND");
  assert.doesNotMatch(JSON.stringify(route.logs), /private/);
});

test("known 403 access reasons are classified without logging the response", async () => {
  const error = Object.assign(new Error("customer_verification_required: private details"), {
    name: "GatewayInternalServerError",
    statusCode: 403,
  });
  const route = createRoute({ generate: async () => { throw error; } });
  await route.post(request(new FormData()));
  assert.equal(route.logs[0][1].accessReason, "customer_verification_required");
  assert.doesNotMatch(JSON.stringify(route.logs), /private/);
});

test("oversized requests and responses without images are rejected", async () => {
  const route = createRoute({ generate: async () => ({ images: [] }) });
  const body = new ReadableStream({
    start(controller) {
      controller.enqueue(new Uint8Array(4 * 1024 * 1024 + 1));
      controller.close();
    },
  });
  const oversized = new Request("http://127.0.0.1:3000/api/wrapped-art", {
    method: "POST",
    headers: { origin: "http://127.0.0.1:3000", host: "127.0.0.1:3000", "content-type": "multipart/form-data; boundary=test" },
    body,
    duplex: "half",
  });
  assert.equal((await route.post(oversized)).status, 413);
  assert.equal(route.calls.length, 0);
  assert.equal((await route.post(request(new FormData()))).status, 502);
});
