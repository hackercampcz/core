import * as pulumi from "@pulumi/pulumi";
import * as inputs from "../types/input";
export interface IntegrationEmail {
    /**
     * Enabled
     */
    enabled: pulumi.Input<boolean>;
    /**
     * Scrub params
     */
    scrubParams?: pulumi.Input<boolean | undefined>;
}
export interface IntegrationPagerduty {
    /**
     * Enabled
     */
    enabled: pulumi.Input<boolean>;
    /**
     * Service key
     */
    serviceKey: pulumi.Input<string>;
}
export interface IntegrationSlack {
    /**
     * Channel
     */
    channel: pulumi.Input<string>;
    /**
     * Enabled
     */
    enabled: pulumi.Input<boolean>;
    /**
     * Service account ID
     */
    serviceAccountId: pulumi.Input<string>;
    /**
     * Show message buttons
     */
    showMessageButtons?: pulumi.Input<boolean | undefined>;
}
export interface IntegrationWebhook {
    /**
     * Enabled
     */
    enabled: pulumi.Input<boolean>;
    /**
     * URL
     */
    url: pulumi.Input<string>;
}
export interface NotificationConfig {
    /**
     * Channel (slack)
     */
    channel?: pulumi.Input<string | undefined>;
    /**
     * Environments (email daily summary only)
     */
    environments?: pulumi.Input<pulumi.Input<string>[] | undefined>;
    /**
     * Format (webhook)
     */
    format?: pulumi.Input<string | undefined>;
    /**
     * Message template (slack)
     */
    messageTemplate?: pulumi.Input<string | undefined>;
    /**
     * Min item level (email daily summary only)
     */
    minItemLevel?: pulumi.Input<string | undefined>;
    /**
     * Send only if data (email daily summary only)
     */
    sendOnlyIfData?: pulumi.Input<boolean | undefined>;
    /**
     * Service key (pagerduty)
     */
    serviceKey?: pulumi.Input<string | undefined>;
    /**
     * Show message buttons (slack)
     */
    showMessageButtons?: pulumi.Input<boolean | undefined>;
    /**
     * Summary Time (email daily summary only)
     */
    summaryTime?: pulumi.Input<number | undefined>;
    /**
     * Teams (email)
     */
    teams?: pulumi.Input<pulumi.Input<string>[] | undefined>;
    /**
     * URL (webhook)
     */
    url?: pulumi.Input<string | undefined>;
    /**
     * Users (email)
     */
    users?: pulumi.Input<pulumi.Input<string>[] | undefined>;
}
export interface NotificationRule {
    /**
     * Enabled
     */
    enabled?: pulumi.Input<boolean | undefined>;
    /**
     * Filters
     */
    filters?: pulumi.Input<pulumi.Input<inputs.NotificationRuleFilter>[] | undefined>;
    /**
     * Trigger
     */
    trigger: pulumi.Input<string>;
}
export interface NotificationRuleFilter {
    /**
     * Count
     */
    count?: pulumi.Input<number | undefined>;
    /**
     * Operation
     */
    operation?: pulumi.Input<string | undefined>;
    /**
     * Path
     */
    path?: pulumi.Input<string | undefined>;
    /**
     * Period
     */
    period?: pulumi.Input<number | undefined>;
    /**
     * Type
     */
    type: pulumi.Input<string>;
    /**
     * Value
     */
    value?: pulumi.Input<string | undefined>;
}
//# sourceMappingURL=input.d.ts.map