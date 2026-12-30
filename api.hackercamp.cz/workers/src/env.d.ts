/// <reference types="@cloudflare/workers-types" />
import type { Pipeline, PipelineRecord } from "cloudflare:pipelines";

export interface Env {
  /** Postmark Basin stream binding (MIGRATION-DESIGN.md §2.3); inert until P1. */
  POSTMARK_LOG?: Pipeline<PipelineRecord>;
  /** Rollbar server access token; absent until the secret lands (HANDOVER-P0.md §6 step 3). */
  ROLLBAR_SERVER_TOKEN?: string;
}
