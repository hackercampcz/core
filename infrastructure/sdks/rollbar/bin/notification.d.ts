import * as pulumi from "@pulumi/pulumi";
import * as inputs from "./types/input";
import * as outputs from "./types/output";
export declare class Notification extends pulumi.CustomResource {
    /**
     * Get an existing Notification resource's state with the given name, ID, and optional extra
     * properties used to qualify the lookup.
     *
     * @param name The _unique_ name of the resulting resource.
     * @param id The _unique_ provider ID of the resource to lookup.
     * @param state Any extra arguments used during the lookup.
     * @param opts Optional settings to control the behavior of the CustomResource.
     */
    static get(name: string, id: pulumi.Input<pulumi.ID>, state?: NotificationState, opts?: pulumi.CustomResourceOptions): Notification;
    /**
     * Check whether an existing Notification resource with the given ID exists.
     *
     * @param id The _unique_ provider ID of the resource to check.
     * @param state Any extra arguments used during the lookup.
     * @param opts Optional settings to control the behavior of the CustomResource.
     */
    static exists(id: pulumi.Input<string>, state?: NotificationState, opts?: pulumi.CustomResourceOptions): pulumi.Output<boolean>;
    /**
     * Returns true if the given object is an instance of Notification.  This is designed to work even
     * when multiple copies of the Pulumi SDK have been loaded into the same process.
     */
    static isInstance(obj: any): obj is Notification;
    /**
     * Channel
     */
    readonly channel: pulumi.Output<string>;
    readonly configs: pulumi.Output<outputs.NotificationConfig[] | undefined>;
    readonly notificationId: pulumi.Output<string>;
    /**
     * ID of the Rollbar project. When set, the account access token is used with<span pulumi-lang-nodejs=" projectId " pulumi-lang-dotnet=" ProjectId " pulumi-lang-go=" projectId " pulumi-lang-python=" project_id " pulumi-lang-yaml=" projectId " pulumi-lang-java=" projectId " pulumi-lang-hcl=" project_id "> projectId </span>as a query parameter instead of requiring a project API key.
     */
    readonly projectId: pulumi.Output<number | undefined>;
    /**
     * Human readable name for the rule
     */
    readonly rules: pulumi.Output<outputs.NotificationRule[]>;
    /**
     * Create a Notification resource with the given unique name, arguments, and options.
     *
     * @param name The _unique_ name of the resource.
     * @param args The arguments to use to populate this resource's properties.
     * @param opts A bag of options that control this resource's behavior.
     */
    constructor(name: string, args: NotificationArgs, opts?: pulumi.CustomResourceOptions);
}
/**
 * Input properties used for looking up and filtering Notification resources.
 */
export interface NotificationState {
    /**
     * Channel
     */
    channel?: pulumi.Input<string | undefined>;
    configs?: pulumi.Input<pulumi.Input<inputs.NotificationConfig>[] | undefined>;
    notificationId?: pulumi.Input<string | undefined>;
    /**
     * ID of the Rollbar project. When set, the account access token is used with<span pulumi-lang-nodejs=" projectId " pulumi-lang-dotnet=" ProjectId " pulumi-lang-go=" projectId " pulumi-lang-python=" project_id " pulumi-lang-yaml=" projectId " pulumi-lang-java=" projectId " pulumi-lang-hcl=" project_id "> projectId </span>as a query parameter instead of requiring a project API key.
     */
    projectId?: pulumi.Input<number | undefined>;
    /**
     * Human readable name for the rule
     */
    rules?: pulumi.Input<pulumi.Input<inputs.NotificationRule>[] | undefined>;
}
/**
 * The set of arguments for constructing a Notification resource.
 */
export interface NotificationArgs {
    /**
     * Channel
     */
    channel: pulumi.Input<string>;
    configs?: pulumi.Input<pulumi.Input<inputs.NotificationConfig>[] | undefined>;
    notificationId?: pulumi.Input<string | undefined>;
    /**
     * ID of the Rollbar project. When set, the account access token is used with<span pulumi-lang-nodejs=" projectId " pulumi-lang-dotnet=" ProjectId " pulumi-lang-go=" projectId " pulumi-lang-python=" project_id " pulumi-lang-yaml=" projectId " pulumi-lang-java=" projectId " pulumi-lang-hcl=" project_id "> projectId </span>as a query parameter instead of requiring a project API key.
     */
    projectId?: pulumi.Input<number | undefined>;
    /**
     * Human readable name for the rule
     */
    rules: pulumi.Input<pulumi.Input<inputs.NotificationRule>[]>;
}
//# sourceMappingURL=notification.d.ts.map