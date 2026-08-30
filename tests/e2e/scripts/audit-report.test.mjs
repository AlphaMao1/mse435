import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import test from "node:test";

const script = join(dirname(fileURLToPath(import.meta.url)), "audit-report.mjs");

test("JS budget audit fails when a local script is missing", () => {
  const scratch = mkdtempSync(join(tmpdir(), "mse435-js-budget-"));
  const dist = join(scratch, "dist");
  const out = join(scratch, "qa");
  mkdirSync(dist, { recursive: true });
  writeFileSync(
    join(dist, "index.html"),
    '<!doctype html><script type="module" src="/missing.js"></script>',
    "utf8",
  );

  try {
    const result = spawnSync(process.execPath, [script], {
      encoding: "utf8",
      env: { ...process.env, MSE435_DIST: dist, MSE435_QA_OUT: out },
    });
    assert.notEqual(result.status, 0, "a missing script must fail the audit");
    assert.match(result.stderr, /ENOENT|no such file/i);
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
});
