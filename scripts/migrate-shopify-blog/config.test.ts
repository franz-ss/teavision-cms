import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

import {
  DEFAULT_BLOG_HANDLE,
  getBlogHandle,
  getSanityWriteToken,
  loadMigrationEnv,
  requireEnv,
  shouldExecute,
} from "./config";

test("loadMigrationEnv lets .env.local override .env without overriding shell env", () => {
  const cwd = mkdtempSync(join(tmpdir(), "teavision-migrate-"));

  try {
    writeFileSync(
      join(cwd, ".env"),
      [
        "SHOPIFY_STORE_DOMAIN=base.example",
        "SANITY_API_WRITE_TOKEN=\"base-token\"",
        "SHELL_VALUE=from-env",
        "# ignored",
        "",
      ].join("\n"),
    );
    writeFileSync(
      join(cwd, ".env.local"),
      [
        "SHOPIFY_STORE_DOMAIN=local.example",
        "SANITY_API_WRITE_TOKEN='local-token'",
        "SHELL_VALUE=from-local",
      ].join("\n"),
    );

    const env: NodeJS.ProcessEnv = { SHELL_VALUE: "from-shell" };

    loadMigrationEnv(cwd, env);

    assert.equal(env.SHOPIFY_STORE_DOMAIN, "local.example");
    assert.equal(env.SANITY_API_WRITE_TOKEN, "local-token");
    assert.equal(env.SHELL_VALUE, "from-shell");
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});

test("getBlogHandle prefers explicit CLI input over env defaults", () => {
  assert.equal(
    getBlogHandle(
      { MIGRATE_BLOG_HANDLE: "from-env" },
      ["node", "script", "--blog", "from-cli"],
    ),
    "from-cli",
  );
});

test("getBlogHandle falls back to env then default blog handle", () => {
  assert.equal(
    getBlogHandle({ MIGRATE_BLOG_HANDLE: "from-env" }, ["node", "script"]),
    "from-env",
  );
  assert.equal(getBlogHandle({}, ["node", "script"]), DEFAULT_BLOG_HANDLE);
});

test("shouldExecute requires the explicit execute flag", () => {
  assert.equal(shouldExecute(["node", "script"]), false);
  assert.equal(shouldExecute(["node", "script", "--execute"]), true);
});

test("requireEnv trims values and reports missing values", () => {
  assert.equal(requireEnv("TOKEN", { TOKEN: " token " }), "token");
  assert.throws(() => requireEnv("TOKEN", {}), /Missing environment variable/);
});

test("getSanityWriteToken falls back to SANITY_AUTH_TOKEN when API token is blank", () => {
  assert.equal(
    getSanityWriteToken({
      SANITY_API_WRITE_TOKEN: " ",
      SANITY_AUTH_TOKEN: " cli-token ",
    }),
    "cli-token",
  );
});
