// The suite runs INSIDE workerd, on the same runtime wrangler deploys to.
// The pipelines binding is not emulated locally (no Basin emulator); when P1
// exercises the lane, tests will pass env explicitly and stub POSTMARK_LOG.
// The CampDO binding mirrors production: SQLite-backed from day one
// (MIGRATION-DESIGN.md §2.4 — P2 adds SQL tables to the same object).
import { cloudflareTest } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [
    cloudflareTest({
      main: "./src/index.js",
      miniflare: {
        compatibilityDate: "2026-09-01",
        durableObjects: { CAMPS: { className: "CampDO", useSQLite: true } }
      }
    })
  ],
  test: {
    include: ["test/**/*.spec.js"],
    testTimeout: 20000,
    hookTimeout: 20000
  }
});
