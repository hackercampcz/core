import { buildSync } from "esbuild";

/**
 * Bundle a Cloudflare Worker entrypoint into a single ESM string. Bundling
 * inlines local imports and npm dependencies (e.g. the Rollbar package) so
 * the deployed script is self-contained — Workers do not resolve node_modules
 * at runtime. Mirrors the fleet worker-builder (rarousnet/infrastructure).
 */
export function buildWorker(entrypoint: string, minify = true): string {
  const result = buildSync({
    platform: "browser",
    conditions: ["worker", "browser"],
    entryPoints: [entrypoint],
    sourcemap: true,
    logLevel: "warning",
    format: "esm",
    target: "es2024",
    bundle: true,
    minify,
    write: false
  });
  return result.outputFiles[0].text;
}
