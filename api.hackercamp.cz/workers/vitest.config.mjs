// The suite runs INSIDE workerd, on the same runtime wrangler deploys to.
// The pipelines binding is not emulated locally (no Basin emulator); when P1
// exercises the lane, tests will pass env explicitly and stub POSTMARK_LOG.
import { cloudflareTest } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [cloudflareTest({ main: "./src/index.js", miniflare: { compatibilityDate: "2026-09-01" } })],
  test: {
    include: ["test/**/*.spec.js"],
    testTimeout: 20000,
    hookTimeout: 20000
  }
});
