import { writeFile } from "node:fs/promises";
import { createClient } from "./lib/dynamodb.js";

const dynamo = createClient();

async function main() {
  const { Items } = await dynamo.scan({ TableName: "optouts" });

  // NDJSON, one row per line — the import replays these into the CampDOs
  // (HANDOVER-P1.md inc 2). The timestamp rides along in the export; the
  // import drops it (D9: membership only).
  const ndjson = Items.map(item => JSON.stringify({ email: item.email, year: item.year, timestamp: item.timestamp }))
    .join("\n");
  await writeFile("data/optouts.ndjson", `${ndjson}\n`);

  const byYear = new Map();
  for (const item of Items) {
    byYear.set(item.year, (byYear.get(item.year) ?? 0) + 1);
  }
  console.log(`Exported ${Items.length} opt-outs to data/optouts.ndjson`);
  for (const [year, count] of [...byYear].sort((a, b) => a[0] - b[0])) {
    console.log(`  ${year}: ${count}`);
  }
}

await main();

// AWS_PROFILE=hackercamp node export-optouts.js
