import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import config from "../../.releaserc.mjs";

const { success } = config.plugins.at(-1);

test("successful site releases expose their own tag without overwriting step outputs", async (t) => {
  const directory = mkdtempSync(path.join(tmpdir(), "release-output-"));
  t.after(() => rmSync(directory, { recursive: true }));

  for (const gitTag of ["main-v1.2.3", "main-v2.0.0"]) {
    const output = path.join(directory, gitTag);
    writeFileSync(output, "existing=value\n");
    await success(
      {},
      { env: { GITHUB_OUTPUT: output }, nextRelease: { gitTag } },
    );
    assert.equal(
      readFileSync(output, "utf8"),
      `existing=value\ntag=${gitTag}\n`,
    );
  }
});

test("local releases do not require a GitHub Actions output file", async () => {
  await success({}, { env: {}, nextRelease: { gitTag: "main-v1.2.3" } });
});

test("an unwritable output fails instead of silently losing the deployment", async () => {
  await assert.rejects(
    success(
      {},
      {
        env: { GITHUB_OUTPUT: "/dev/null/output" },
        nextRelease: { gitTag: "main-v1.2.3" },
      },
    ),
    { code: "ENOTDIR" },
  );
});
