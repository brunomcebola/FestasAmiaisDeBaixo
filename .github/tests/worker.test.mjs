import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { pathToFileURL } from "node:url";

const output = path.resolve(".cloudflare/output/v1/workers/default");
const { default: worker } = await import(
  pathToFileURL(path.join(output, "bundle/index.js"))
);

const context = { waitUntil() {}, passThroughOnException() {} };
const assets = {
  fetch: async (request) => new Response(new URL(request.url).pathname),
};

test("the built Worker serves the Instagram endpoint without requiring secrets", async () => {
  const response = await worker.fetch(
    new Request("https://validation.invalid/api/instagram"),
    { ASSETS: assets },
    context,
  );
  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), { error: "feed_not_configured" });
});

test("the built Worker accepts only GET on the Instagram endpoint", async () => {
  const response = await worker.fetch(
    new Request("https://validation.invalid/api/instagram", { method: "POST" }),
    { ASSETS: assets },
    context,
  );
  assert.equal(response.status, 405);
  assert.equal(response.headers.get("Allow"), "GET");
});

test("the built Worker forwards other requests to static assets", async () => {
  for (const route of ["/", "/historia/", "/manutencao/", "/api/unknown"]) {
    const response = await worker.fetch(
      new Request(`https://validation.invalid${route}`),
      { ASSETS: assets },
      context,
    );
    assert.equal(await response.text(), route);
  }
});

test("the deployment runs the Worker only for API routes", () => {
  const config = JSON.parse(
    readFileSync(path.join(output, "worker.config.json"), "utf8"),
  );
  assert.equal(config.name, "festas-amiais-de-baixo");
  assert.deepEqual(config.assets.runWorkerFirst, ["/api/*"]);
});

test("the deployment includes the maintenance page and its routing rules", () => {
  const page = readFileSync(
    path.join(output, "assets/manutencao/index.html"),
    "utf8",
  );

  const rules = readFileSync(path.join(output, "assets/_redirects"), "utf8")
    .trim()
    .split("\n");
  if (rules[0] === "/ /manutencao/ 200") {
    assert.equal(rules.at(-1), "/* / 302");
    assert.ok(rules.includes("/_next/* /_next/:splat 200"));
    assert.ok(rules.includes("/logo.jpg /logo.jpg 200"));
    assert.ok(rules.includes("/api/* /api/:splat 200"));
  } else {
    assert.deepEqual(rules, ["/manutencao/ / 302"]);
  }
});
