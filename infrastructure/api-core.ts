import * as cloudflare from "@pulumi/cloudflare";

/**
 * createApiCore provisions the Postmark Basin lane (MIGRATION-DESIGN.md §2.3):
 * an R2 bucket for the Iceberg sink, a PipelineStream carrying the thin flat
 * schema, and a Pipeline that transforms stream rows into the basinCatalog
 * sink. Returns the stack outputs (stream ID, bucket name, pipeline ID).
 *
 * The stream schema is immutable after creation — see HANDOVER-P0.md §4. The
 * column names and types are pinned there; everything else is an implementing
 * default to confirm before the first `pulumi up`: required flags (all true
 * except `tag`), received_at unit "millisecond", format json + rfc3339, bucket
 * name "hc-basin", and the sink name + SQL. The HTTP endpoint is disabled
 * (Aleš decision): the only HTTP access is through api.hackercamp.cz;
 * ingestion rides the worker binding.
 */
export function createApiCore({ accountId }) {
  const bucket = new cloudflare.R2Bucket("hc-basin", {
    accountId,
    name: "hc-basin"
  });

  const stream = new cloudflare.PipelineStream("postmark-events", {
    accountId,
    name: "postmark_events",
    format: {
      type: "json",
      timestampFormat: "rfc3339"
    },
    http: {
      enabled: false,
      authentication: false
    },
    schema: {
      fields: [
        { name: "message_id", type: "string", required: true },
        { name: "record_type", type: "string", required: true },
        { name: "recipient", type: "string", required: true },
        { name: "tag", type: "string", required: false },
        { name: "received_at", type: "timestamp", unit: "millisecond", required: true },
        { name: "payload", type: "string", required: true }
      ]
    },
    workerBinding: {
      enabled: true
    }
  });

  const sink = new cloudflare.PipelineSink("basin-catalog", {
    accountId,
    name: "basin_catalog",
    type: "basinCatalog",
    config: {
      accountId,
      bucket: bucket.name
    }
  });

  const pipeline = new cloudflare.Pipeline(
    "postmark-basin",
    {
      accountId,
      name: "postmark_basin",
      sql: "insert into basin_catalog select * from postmark_events;"
    },
    { dependsOn: [stream, sink] }
  );

  return {
    streamId: stream.id,
    bucketName: bucket.name,
    pipelineId: pipeline.id
  };
}
