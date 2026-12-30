import * as pulumi from "@pulumi/pulumi";
import * as inputs from "./types/input";
import * as outputs from "./types/output";
export declare class Integration extends pulumi.CustomResource {
    /**
     * Get an existing Integration resource's state with the given name, ID, and optional extra
     * properties used to qualify the lookup.
     *
     * @param name The _unique_ name of the resulting resource.
     * @param id The _unique_ provider ID of the resource to lookup.
     * @param state Any extra arguments used during the lookup.
     * @param opts Optional settings to control the behavior of the CustomResource.
     */
    static get(name: string, id: pulumi.Input<pulumi.ID>, state?: IntegrationState, opts?: pulumi.CustomResourceOptions): Integration;
    /**
     * Check whether an existing Integration resource with the given ID exists.
     *
     * @param id The _unique_ provider ID of the resource to check.
     * @param state Any extra arguments used during the lookup.
     * @param opts Optional settings to control the behavior of the CustomResource.
     */
    static exists(id: pulumi.Input<string>, state?: IntegrationState, opts?: pulumi.CustomResourceOptions): pulumi.Output<boolean>;
    /**
     * Returns true if the given object is an instance of Integration.  This is designed to work even
     * when multiple copies of the Pulumi SDK have been loaded into the same process.
     */
    static isInstance(obj: any): obj is Integration;
    /**
     * Email integration
     */
    readonly emails: pulumi.Output<outputs.IntegrationEmail[] | undefined>;
    readonly integrationId: pulumi.Output<string>;
    /**
     * PagerDuty integration
     */
    readonly pagerduties: pulumi.Output<outputs.IntegrationPagerduty[] | undefined>;
    /**
     * ID of the Rollbar project. When set, the account access token is used with<span pulumi-lang-nodejs=" projectId " pulumi-lang-dotnet=" ProjectId " pulumi-lang-go=" projectId " pulumi-lang-python=" project_id " pulumi-lang-yaml=" projectId " pulumi-lang-java=" projectId " pulumi-lang-hcl=" project_id "> projectId </span>as a query parameter instead of requiring a project API key.
     */
    readonly projectId: pulumi.Output<number | undefined>;
    /**
     * Slack integration
     */
    readonly slacks: pulumi.Output<outputs.IntegrationSlack[] | undefined>;
    /**
     * Webhook integration
     */
    readonly webhooks: pulumi.Output<outputs.IntegrationWebhook[] | undefined>;
    /**
     * Create a Integration resource with the given unique name, arguments, and options.
     *
     * @param name The _unique_ name of the resource.
     * @param args The arguments to use to populate this resource's properties.
     * @param opts A bag of options that control this resource's behavior.
     */
    constructor(name: string, args?: IntegrationArgs, opts?: pulumi.CustomResourceOptions);
}
/**
 * Input properties used for looking up and filtering Integration resources.
 */
export interface IntegrationState {
    /**
     * Email integration
     */
    emails?: pulumi.Input<pulumi.Input<inputs.IntegrationEmail>[] | undefined>;
    integrationId?: pulumi.Input<string | undefined>;
    /**
     * PagerDuty integration
     */
    pagerduties?: pulumi.Input<pulumi.Input<inputs.IntegrationPagerduty>[] | undefined>;
    /**
     * ID of the Rollbar project. When set, the account access token is used with<span pulumi-lang-nodejs=" projectId " pulumi-lang-dotnet=" ProjectId " pulumi-lang-go=" projectId " pulumi-lang-python=" project_id " pulumi-lang-yaml=" projectId " pulumi-lang-java=" projectId " pulumi-lang-hcl=" project_id "> projectId </span>as a query parameter instead of requiring a project API key.
     */
    projectId?: pulumi.Input<number | undefined>;
    /**
     * Slack integration
     */
    slacks?: pulumi.Input<pulumi.Input<inputs.IntegrationSlack>[] | undefined>;
    /**
     * Webhook integration
     */
    webhooks?: pulumi.Input<pulumi.Input<inputs.IntegrationWebhook>[] | undefined>;
}
/**
 * The set of arguments for constructing a Integration resource.
 */
export interface IntegrationArgs {
    /**
     * Email integration
     */
    emails?: pulumi.Input<pulumi.Input<inputs.IntegrationEmail>[] | undefined>;
    integrationId?: pulumi.Input<string | undefined>;
    /**
     * PagerDuty integration
     */
    pagerduties?: pulumi.Input<pulumi.Input<inputs.IntegrationPagerduty>[] | undefined>;
    /**
     * ID of the Rollbar project. When set, the account access token is used with<span pulumi-lang-nodejs=" projectId " pulumi-lang-dotnet=" ProjectId " pulumi-lang-go=" projectId " pulumi-lang-python=" project_id " pulumi-lang-yaml=" projectId " pulumi-lang-java=" projectId " pulumi-lang-hcl=" project_id "> projectId </span>as a query parameter instead of requiring a project API key.
     */
    projectId?: pulumi.Input<number | undefined>;
    /**
     * Slack integration
     */
    slacks?: pulumi.Input<pulumi.Input<inputs.IntegrationSlack>[] | undefined>;
    /**
     * Webhook integration
     */
    webhooks?: pulumi.Input<pulumi.Input<inputs.IntegrationWebhook>[] | undefined>;
}
//# sourceMappingURL=integration.d.ts.map