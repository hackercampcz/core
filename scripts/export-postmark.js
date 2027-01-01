import { writeFile } from "node:fs/promises";
import { createClient } from "./lib/dynamodb.js";

const dynamo = createClient();

async function main() {
  const { Items } = await dynamo.scan({ TableName: "postmark" });

  // NDJSON, one webhook payload per line. The pre-P1 webhook stored the whole
  // payload via marshall(payload) as the item (hashKey MessageID, rangeKey
  // RecordType) — no wrapper, no added metadata — so each scanned item IS the
  // verbatim Postmark webhook payload. The replay (HANDOVER-P1.md inc 4) sends
  // each line through POSTMARK_LOG as-is; one Iceberg table then holds history
  // and live events. (MessageID, RecordType) is the table's primary key, so
  // these pairs are unique in the export by construction.
  const ndjson = Items.map(item => JSON.stringify(item)).join("\n");
  await writeFile("data/postmark.ndjson", `${ndjson}\n`);

  const byType = new Map();
  for (const item of Items) {
    const type = item.RecordType ?? "(none)";
    byType.set(type, (byType.get(type) ?? 0) + 1);
  }
  console.log(`Exported ${Items.length} postmark events to data/postmark.ndjson`);
  for (const [type, count] of [...byType].sort((a, b) => b[1] - a[1])) {
    console.log(`  ${type}: ${count}`);
  }
}

await main();

// AWS_PROFILE=hackercamp node export-postmark.js
