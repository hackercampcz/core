import * as cloudflare from "@pulumi/cloudflare";
import * as pulumi from "@pulumi/pulumi";
import * as path from "node:path";
import { buildWorker } from "./worker-builder";

/**
 * RBAC permission groups the sink token needs, resolved by name at plan time
 * (the group IDs are opaque per-account hashes). The names are the legacy
 * Basin Catalog identifiers the API still serves — see
 * https://developers.cloudflare.com/basin-pipelines/reference/terraform/.
 * URL-encoded per the provider's data-source contract.
 */
const R2_BUCKET_WRITE_GROUP = "Workers%20R2%20Storage%20Bucket%20Item%20Write";
const R2_DATA_CATALOG_WRITE_GROUP = "Workers%20R2%20Data%20Catalog%20Write";

/**
 * Resolves an account RBAC permission group ID by (URL-encoded) name, the
 * way the Basin Pipelines Terraform reference resolves its sink-token
 * groups.
 */
function permissionGroupId(
  accountId: pulumi.Output<string>,
  name: string
): pulumi.Output<string> {
  return accountId.apply(id =>
    cloudflare
      .getAccountApiTokenPermissionGroupsListOutput({ accountId: id, name })
      .results.apply(groups => {
        if (groups.length === 0) {
          throw new Error(
            `permission group "${name}" not found in the account`
          );
        }
        return groups[0].id;
      })
  );
}

/**
 * createApiCore provisions the Postmark Basin lane (MIGRATION-DESIGN.md §2.3):
 * an R2 bucket with the Basin Catalog enabled, a PipelineStream carrying the
 * webhook-verbatim schema, a scoped account API token, and a Pipeline that
 * transforms stream rows into the basinCatalog sink. Returns the stack
 * outputs (stream ID, bucket name, pipeline ID).
 *
 * The sink credentials follow the official Basin Pipelines Terraform
 * reference: an ACCOUNT API token scoped to the R2-write and data-catalog
 * write permission groups, handed to the sink as `config.token`. A user
 * API token cannot work here — the provider authenticates with an
 * account-scoped token, and the user-token endpoints 403 (code 9109).
 *
 * The stream schema is immutable after creation. Per Aleš's decision
 * (Dec 2026) it mirrors the Postmark webhook payloads verbatim — PascalCase
 * field names exactly as Postmark sends them, no transformation on our side —
 * covering Delivery, Open, Click, Bounce and SpamComplaint; Inbound is
 * excluded (the app has no inbound mailbox). No field is required, so no
 * record is ever rejected for a missing field; timestamps store at
 * millisecond precision; nested objects land as json. The HTTP endpoint is
 * disabled (Aleš decision): the only HTTP access is through
 * api.hackercamp.cz; ingestion rides the worker binding.
 *
 * The `hc-api-core` Worker is deployed here, not by wrangler: bindings to
 * Workers ride Pulumi resources (Aleš decision), so the script content and
 * its `POSTMARK_LOG` pipelines binding are uploaded together via
 * `cloudflare.WorkersScript`. `wrangler.jsonc` is local-development only.
 *
 * The Rollbar server access token (from `createRollbar`) is handed to the
 * Worker as a `secret_text` binding named `ROLLBAR_SERVER_TOKEN`, matching
 * what `src/rollbar.js` reads from `env`. It is a Pulumi output reference —
 * the token never lands in the repo.
 *
 * P1 (HANDOVER-P1.md inc 1): the Worker gains its `CampDO` — one Durable
 * Object per camp year, SQLite storage backend from day one (MIGRATION-
 * DESIGN.md §2.1/§2.4). The provider has no standalone DO-namespace
 * resource; namespaces are created the wrangler way, through the script's
 * `migrations` (`newSqliteClasses`), and bound via a
 * `durable_object_namespace` binding on the script. The active camp `year`
 * rides along as a plain-text binding (design §5: the worker needs it for
 * the SubscriptionChange opt-out write).
 *
 * Residual risk, stated (review round finding): `pulumi preview` does not
 * exercise the script upload — API acceptance of the migrations + DO
 * binding shape is provable only at `pulumi up`, the same class as P0's
 * `environment` incident. The first trunk `up` after this lands is the
 * proof; if the API rejects the shape, that is a stop-and-report moment,
 * not a workaround.
 *
 * Settled (inc 2, Dec 30 2026): the shape was accepted and the migration
 * applied on the first `up` — the services endpoint reports
 * `migration_tag = "campdo-v1"` for the script. Re-sending the same
 * `newTag` on a later script update, however, is rejected as a stale tag
 * on @pulumi/cloudflare 6.23.1 (TF provider 5.28.1): 412, error 10079,
 * "Actor migration tag precondition failed" — that provider re-sends the
 * configured migrations on every upload. Fixed upstream in TF 5.30.0
 * ("stop re-sending applied Durable Object migrations"), shipped as
 * @pulumi/cloudflare 6.25.0: the provider reads the script's current
 * migration tag before uploading and skips the migrations block when
 * `newTag` already matches it. Hence the 6.25.0 pin.
 */
export function createApiCore({ accountId, compatibilityDate, rollbarServerToken, year }) {
  const bucket = new cloudflare.R2Bucket("hc-basin", {
    accountId,
    name: "hc-basin"
  });

  const catalog = new cloudflare.R2DataCatalog("hc-basin-catalog", {
    accountId,
    bucketName: bucket.name
  });

  const stream = new cloudflare.PipelineStream("postmark-events", {
    accountId,
    name: "postmark_events_stream",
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
        // Common to every record type
        { name: "RecordType", type: "string" },
        { name: "MessageStream", type: "string" },
        { name: "MessageID", type: "string" },
        { name: "Tag", type: "string" },
        { name: "Metadata", type: "json" },
        // Delivery
        { name: "ServerID", type: "int64" },
        { name: "Recipient", type: "string" },
        { name: "DeliveredAt", type: "timestamp", unit: "millisecond" },
        { name: "Details", type: "string" },
        // Open
        { name: "FirstOpen", type: "bool" },
        { name: "Client", type: "json" },
        { name: "OS", type: "json" },
        { name: "Platform", type: "string" },
        { name: "UserAgent", type: "string" },
        { name: "ReadSeconds", type: "int64" },
        { name: "Geo", type: "json" },
        { name: "ReceivedAt", type: "timestamp", unit: "millisecond" },
        // Click
        { name: "ClickLocation", type: "string" },
        { name: "OriginalLink", type: "string" },
        // Bounce / SpamComplaint
        { name: "ID", type: "int64" },
        { name: "Type", type: "string" },
        { name: "TypeCode", type: "int64" },
        { name: "Name", type: "string" },
        { name: "Description", type: "string" },
        { name: "Email", type: "string" },
        { name: "From", type: "string" },
        { name: "BouncedAt", type: "timestamp", unit: "millisecond" },
        { name: "DumpAvailable", type: "bool" },
        { name: "Inactive", type: "bool" },
        { name: "CanActivate", type: "bool" },
        { name: "Subject", type: "string" },
        { name: "Content", type: "string" }
      ]
    },
    workerBinding: {
      enabled: true
    }
  });

  // Policy shape per the Basin Pipelines Terraform reference: one allow
  // policy, both R2 write groups, account-level resource.
  const sinkToken = new cloudflare.AccountToken("hc-basin-sink", {
    accountId,
    name: "hc-basin-pipeline-sink",
    policies: pulumi
      .all([
        permissionGroupId(accountId, R2_BUCKET_WRITE_GROUP),
        permissionGroupId(accountId, R2_DATA_CATALOG_WRITE_GROUP),
        accountId
      ])
      .apply(([writeId, catalogWriteId, acct]) => [
        {
          effect: "allow",
          permissionGroups: [{ id: writeId }, { id: catalogWriteId }],
          resources: JSON.stringify({
            [`com.cloudflare.api.account.${acct}`]: "*"
          })
        }
      ])
  });

  const sink = new cloudflare.PipelineSink("postmark-events-sink", {
    accountId,
    name: "postmark_events",
    type: "r2_data_catalog",
    format: {
      type: "parquet",
      compression: "zstd"
    },
    schema: {
      fields: []
    },
    config: {
      accountId,
      bucket: bucket.name,
      tableName: catalog.name,
      token: sinkToken.value
    }
  });

  const pipeline = new cloudflare.Pipeline(
    "postmark-pipeline",
    {
      accountId,
      name: "postmark",
      sql: "insert into postmark_events select * from postmark_events_stream;"
    },
    { dependsOn: [stream, sink] }
  );

  // The hc-api-core Worker. Deployed through Pulumi (not wrangler) so the
  // POSTMARK_LOG pipelines binding is part of the script's multipart-upload
  // metadata. The entrypoint is bundled with esbuild (inlining the Rollbar
  // dependency) into a single ESM string — Workers do not resolve node_modules
  // at runtime. Source lives in the workspace at api.hackercamp.cz/workers;
  // wrangler.jsonc there is local-development only. The Rollbar server token
  // rides along as a secret_text binding (env.ROLLBAR_SERVER_TOKEN).
  const worker = new cloudflare.WorkersScript(
    "hc-api-core",
    {
      accountId,
      scriptName: "hc-api-core",
      mainModule: "index.js",
      content: buildWorker(
        path.resolve(__dirname, "../api.hackercamp.cz/workers/src/index.js")
      ),
      compatibilityDate,
      bindings: [
        {
          type: "pipelines",
          name: "POSTMARK_LOG",
          stream: stream.id
        },
        {
          type: "secret_text",
          name: "ROLLBAR_SERVER_TOKEN",
          text: rollbarServerToken
        },
        {
          type: "durable_object_namespace",
          name: "CAMPS",
          className: "CampDO"
        },
        {
          type: "plain_text",
          name: "year",
          text: year
        }
      ],
      migrations: {
        newTag: "campdo-v1",
        newSqliteClasses: ["CampDO"]
      }
    },
    { dependsOn: [stream] }
  );

  return {
    streamId: stream.id,
    bucketName: bucket.name,
    pipelineId: pipeline.id,
    workerName: worker.scriptName
  };
}
