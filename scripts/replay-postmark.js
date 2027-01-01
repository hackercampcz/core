import { access, readFile, writeFile } from "node:fs/promises";

// Chunked driver for the postmark history replay (HANDOVER-P1.md inc 4).
//
// The worker route POST /v2/admin/import/postmark takes the whole NDJSON file
// in one request; two production runs of the full 8.8 MB file died on the
// isolate resource limit (error 1101) regardless of server-side batching, so
// the batching moves to the client: this script cuts data/postmark.ndjson into
// <=512 KB line-boundary chunks and pushes them one request at a time. Each
// invocation is small and bounded — body, parse, and a single stream send.
//
// Exactly once: the stream is append-only and Iceberg does not dedupe, so a
// chunk is never retried automatically. Progress lands in
// data/replay-progress.json after every successful chunk; re-running resumes
// from the first unfinished chunk (the file fingerprint must still match —
// chunk boundaries are deterministic from the file). Deleting the progress
// file restarts from zero and DOUBLES rows; do not do that after a partial
// run. A chunk that failed ambiguously (timeout, mid-flight 5xx) may be
// partially ingested — count Basin rows per record type before resuming if in
// doubt; the reconcile is the safety net.
//
//   ADMIN_JWT=<admin session token> node replay-postmark.js   (from scripts/)
//   node replay-postmark.js --dry-run                        (plan only)

const FILE = "data/postmark.ndjson";
const STATE = "data/replay-progress.json";
const URL = "https://api.hackercamp.cz/v2/admin/import/postmark";
const DEFAULT_MAX_BYTES = 512 * 1024;

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const maxBytesFlag = args.indexOf("--max-bytes");
const maxBytes = maxBytesFlag === -1 ? DEFAULT_MAX_BYTES : Number.parseInt(args[maxBytesFlag + 1], 10);
if (!Number.isInteger(maxBytes) || maxBytes <= 0) {
  console.error(`--max-bytes must be a positive integer, got ${args[maxBytesFlag + 1]}`);
  process.exit(1);
}

// Cut non-empty lines into chunks whose UTF-8 body size stays under maxBytes.
// A line larger than the budget on its own forms a single-line chunk.
function chunkLines(lines, maxBytes) {
  const encoder = new TextEncoder();
  const chunks = [];
  let current = [];
  let bytes = 0;
  for (const line of lines) {
    const size = encoder.encode(line).length + 1; // +1: the joining newline
    if (current.length > 0 && bytes + size > maxBytes) {
      chunks.push(current);
      current = [];
      bytes = 0;
    }
    current.push(line);
    bytes += size;
  }
  if (current.length > 0) chunks.push(current);
  return chunks;
}

async function main() {
  const jwt = process.env.ADMIN_JWT;
  if (!dryRun && !jwt) {
    console.error("ADMIN_JWT env var required (admin session token; never commit, never log)");
    process.exit(1);
  }

  const raw = await readFile(FILE, "utf8");
  const encoder = new TextEncoder();
  const fingerprint = { bytes: encoder.encode(raw).length, lines: raw.split("\n").length };
  const lines = raw
    .split("\n")
    .map(line => line.trim())
    .filter(line => line);
  const chunks = chunkLines(lines, maxBytes);
  const rowsOf = chunk => chunk.length;

  console.log(
    `${FILE}: ${lines.length} rows, ${fingerprint.bytes} bytes -> ${chunks.length} chunks (<=${maxBytes} bytes)`
  );

  // Resume: progress from an earlier run, validated against the file.
  let start = 0;
  let done = { completedChunks: 0, completedRows: 0 };
  try {
    await access(STATE);
    done = JSON.parse(await readFile(STATE, "utf8"));
    if (done.file && (done.file.bytes !== fingerprint.bytes || done.file.lines !== fingerprint.lines)) {
      console.error(
        `${FILE} changed since the progress file was written — chunk boundaries would shift. `
          + `Refusing to resume; inspect ${STATE} first.`
      );
      process.exit(1);
    }
    start = done.completedChunks;
    if (start > chunks.length) {
      console.error(`Progress says ${start} chunks done but the file only has ${chunks.length}. Aborting.`);
      process.exit(1);
    }
    console.log(`Resuming: chunks 1..${start} (${done.completedRows} rows) already sent.`);
  } catch (err) {
    if (err.code !== "ENOENT") throw err;
  }

  if (dryRun) {
    for (let i = start; i < chunks.length; i++) {
      const body = `${chunks[i].join("\n")}\n`;
      console.log(`  chunk ${i + 1}/${chunks.length}: ${rowsOf(chunks[i])} rows, ${encoder.encode(body).length} bytes`);
    }
    console.log(`dry run: ${chunks.length - start} chunks would be sent`);
    return;
  }

  const saveState = () =>
    writeFile(
      STATE,
      `${JSON.stringify({ ...done, file: fingerprint, updatedAt: new Date().toISOString() }, null, 2)}\n`
    );

  const started = Date.now();
  for (let i = start; i < chunks.length; i++) {
    const body = `${chunks[i].join("\n")}\n`;
    const res = await fetch(URL, {
      method: "POST",
      headers: { authorization: `Bearer ${jwt}`, "content-type": "application/x-ndjson" },
      body
    });
    const json = await res.json().catch(() => null);
    if (!res.ok || !json || json.sent !== rowsOf(chunks[i])) {
      console.error(
        `chunk ${i + 1}/${chunks.length} failed: HTTP ${res.status} ${json ? JSON.stringify(json) : "(no body)"}`
      );
      console.error(
        "If the failure was ambiguous (timeout, mid-flight 5xx) the chunk may be partially ingested — "
          + "count Basin rows per record type before resuming."
      );
      console.error(`Resume after inspection: node replay-postmark.js  (continues at chunk ${i + 1})`);
      process.exit(1);
    }
    done = { completedChunks: i + 1, completedRows: done.completedRows + rowsOf(chunks[i]) };
    await saveState();
    const seconds = ((Date.now() - started) / 1000).toFixed(1);
    console.log(
      `chunk ${i + 1}/${chunks.length}: ${rowsOf(chunks[i])} rows -> ${JSON.stringify(json)} (${seconds}s)`
    );
  }
  console.log(`Replay complete: ${done.completedRows} rows in ${chunks.length} chunks.`);
}

await main();
