import * as pulumi from "@pulumi/pulumi";
export declare class ServiceLink extends pulumi.CustomResource {
    /**
     * Get an existing ServiceLink resource's state with the given name, ID, and optional extra
     * properties used to qualify the lookup.
     *
     * @param name The _unique_ name of the resulting resource.
     * @param id The _unique_ provider ID of the resource to lookup.
     * @param state Any extra arguments used during the lookup.
     * @param opts Optional settings to control the behavior of the CustomResource.
     */
    static get(name: string, id: pulumi.Input<pulumi.ID>, state?: ServiceLinkState, opts?: pulumi.CustomResourceOptions): ServiceLink;
    /**
     * Check whether an existing ServiceLink resource with the given ID exists.
     *
     * @param id The _unique_ provider ID of the resource to check.
     * @param state Any extra arguments used during the lookup.
     * @param opts Optional settings to control the behavior of the CustomResource.
     */
    static exists(id: pulumi.Input<string>, state?: ServiceLinkState, opts?: pulumi.CustomResourceOptions): pulumi.Output<boolean>;
    /**
     * Returns true if the given object is an instance of ServiceLink.  This is designed to work even
     * when multiple copies of the Pulumi SDK have been loaded into the same process.
     */
    static isInstance(obj: any): obj is ServiceLink;
    /**
     * Name
     */
    readonly name: pulumi.Output<string>;
    /**
     * ID of the Rollbar project. When set, the account access token is used with<span pulumi-lang-nodejs=" projectId " pulumi-lang-dotnet=" ProjectId " pulumi-lang-go=" projectId " pulumi-lang-python=" project_id " pulumi-lang-yaml=" projectId " pulumi-lang-java=" projectId " pulumi-lang-hcl=" project_id "> projectId </span>as a query parameter instead of requiring a project API key.
     */
    readonly projectId: pulumi.Output<number | undefined>;
    readonly serviceLinkId: pulumi.Output<string>;
    /**
     * Template
     */
    readonly template: pulumi.Output<string>;
    /**
     * Create a ServiceLink resource with the given unique name, arguments, and options.
     *
     * @param name The _unique_ name of the resource.
     * @param args The arguments to use to populate this resource's properties.
     * @param opts A bag of options that control this resource's behavior.
     */
    constructor(name: string, args: ServiceLinkArgs, opts?: pulumi.CustomResourceOptions);
}
/**
 * Input properties used for looking up and filtering ServiceLink resources.
 */
export interface ServiceLinkState {
    /**
     * Name
     */
    name?: pulumi.Input<string | undefined>;
    /**
     * ID of the Rollbar project. When set, the account access token is used with<span pulumi-lang-nodejs=" projectId " pulumi-lang-dotnet=" ProjectId " pulumi-lang-go=" projectId " pulumi-lang-python=" project_id " pulumi-lang-yaml=" projectId " pulumi-lang-java=" projectId " pulumi-lang-hcl=" project_id "> projectId </span>as a query parameter instead of requiring a project API key.
     */
    projectId?: pulumi.Input<number | undefined>;
    serviceLinkId?: pulumi.Input<string | undefined>;
    /**
     * Template
     */
    template?: pulumi.Input<string | undefined>;
}
/**
 * The set of arguments for constructing a ServiceLink resource.
 */
export interface ServiceLinkArgs {
    /**
     * Name
     */
    name?: pulumi.Input<string | undefined>;
    /**
     * ID of the Rollbar project. When set, the account access token is used with<span pulumi-lang-nodejs=" projectId " pulumi-lang-dotnet=" ProjectId " pulumi-lang-go=" projectId " pulumi-lang-python=" project_id " pulumi-lang-yaml=" projectId " pulumi-lang-java=" projectId " pulumi-lang-hcl=" project_id "> projectId </span>as a query parameter instead of requiring a project API key.
     */
    projectId?: pulumi.Input<number | undefined>;
    serviceLinkId?: pulumi.Input<string | undefined>;
    /**
     * Template
     */
    template: pulumi.Input<string>;
}
//# sourceMappingURL=serviceLink.d.ts.map