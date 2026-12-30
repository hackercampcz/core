import * as cloudflare from "@pulumi/cloudflare";
import * as pulumi from "@pulumi/pulumi";
import * as crypto from "crypto";

/**
 * RBAC permission group granting R2 object write on account API tokens.
 * Resolved by name at plan time (the group ID is an opaque per-account hash).
 */
const R2_BUCKET_WRITE_GROUP = "Workers R2 Storage Bucket Item Write";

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

  // The Basin sink writes to R2 through S3-compatible credentials derived
  // from a user API token: access key ID = the token ID, secret access
  // key = the SHA-256 hash of the token value (Cloudflare R2 S3 API docs).
  // The token is scoped to this bucket only, via the R2-write permission
  // group resolved by name.
  const r2WriteGroup = cloudflare.getApiTokenPermissionGroupsListOutput({
    name: R2_BUCKET_WRITE_GROUP
  });
  const r2WriteGroupId = r2WriteGroup.results.apply(groups => {
    const match = groups.find(group => group.name === R2_BUCKET_WRITE_GROUP);
    if (!match) {
      throw new Error(
        `permission group "${R2_BUCKET_WRITE_GROUP}" not found in the account`
      );
    }
    return match.id;
  });
  const sinkToken = new cloudflare.ApiToken("hc-basin-sink", {
    name: "hc-basin-pipeline-sink",
    policies: pulumi
      .all([r2WriteGroupId, accountId, bucket.name])
      .apply(([groupId, acct, bucketName]) => [
        {
          effect: "allow",
          permissionGroups: [{ id: groupId }],
          resources: JSON.stringify({
            [`com.cloudflare.edge.r2.bucket.${acct}_default_${bucketName}`]: "*"
          })
        }
      ])
  });

  const sink = new cloudflare.PipelineSink("basin-catalog", {
    accountId,
    name: "basin_catalog",
    type: "r2",
    config: {
      accountId,
      bucket: bucket.name,
      credentials: pulumi
        .all([sinkToken.id, sinkToken.value])
        .apply(([tokenId, tokenValue]) => ({
          accessKeyId: tokenId,
          secretAccessKey: crypto
            .createHash("sha256")
            .update(tokenValue)
            .digest("hex")
        }))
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
