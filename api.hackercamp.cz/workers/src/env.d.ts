/// <reference types="@cloudflare/workers-types" />
import type { Pipeline, PipelineRecord } from "cloudflare:pipelines";

export interface Env {
  /** Postmark Basin stream binding (MIGRATION-DESIGN.md §2.3); the webhook's only ingestion path as of P1 inc 3. */
  POSTMARK_LOG?: Pipeline<PipelineRecord>;
  /** CampDO namespace — one Durable Object per camp year (MIGRATION-DESIGN.md §2.1, P1). Always bound in production and the test harness. */
  CAMPS: DurableObjectNamespace;
  /** Active camp year; the SubscriptionChange opt-out write targets CampDO(idFromName(year)) (P1, design §5). */
  year: string;
  /** Rollbar server access token; absent until the secret lands (HANDOVER-P0.md §6 step 3). */
  ROLLBAR_SERVER_TOKEN?: string;
}
