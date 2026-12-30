import * as pulumi from "@pulumi/pulumi";
export declare class ProjectAccessToken extends pulumi.CustomResource {
    /**
     * Get an existing ProjectAccessToken resource's state with the given name, ID, and optional extra
     * properties used to qualify the lookup.
     *
     * @param name The _unique_ name of the resulting resource.
     * @param id The _unique_ provider ID of the resource to lookup.
     * @param state Any extra arguments used during the lookup.
     * @param opts Optional settings to control the behavior of the CustomResource.
     */
    static get(name: string, id: pulumi.Input<pulumi.ID>, state?: ProjectAccessTokenState, opts?: pulumi.CustomResourceOptions): ProjectAccessToken;
    /**
     * Check whether an existing ProjectAccessToken resource with the given ID exists.
     *
     * @param id The _unique_ provider ID of the resource to check.
     * @param state Any extra arguments used during the lookup.
     * @param opts Optional settings to control the behavior of the CustomResource.
     */
    static exists(id: pulumi.Input<string>, state?: ProjectAccessTokenState, opts?: pulumi.CustomResourceOptions): pulumi.Output<boolean>;
    /**
     * Returns true if the given object is an instance of ProjectAccessToken.  This is designed to work even
     * when multiple copies of the Pulumi SDK have been loaded into the same process.
     */
    static isInstance(obj: any): obj is ProjectAccessToken;
    /**
     * Access token for Rollbar API
     */
    readonly accessToken: pulumi.Output<string>;
    /**
     * Count of calls in the current window
     */
    readonly curRateLimitWindowCount: pulumi.Output<number>;
    /**
     * Time when the current window began
     */
    readonly curRateLimitWindowStart: pulumi.Output<number>;
    /**
     * Date the project was created
     */
    readonly dateCreated: pulumi.Output<number>;
    /**
     * Date the project was last modified
     */
    readonly dateModified: pulumi.Output<number>;
    /**
     * The human readable name for the token
     */
    readonly name: pulumi.Output<string>;
    readonly projectAccessTokenId: pulumi.Output<string>;
    /**
     * ID of the Rollbar project to which this token belongs
     */
    readonly projectId: pulumi.Output<number>;
    /**
     * Public ID for Rollbar API
     */
    readonly publicId: pulumi.Output<string>;
    /**
     * Total number of calls allowed within the rate limit window
     */
    readonly rateLimitWindowCount: pulumi.Output<number | undefined>;
    /**
     * Total number of seconds that makes up the rate limit window
     */
    readonly rateLimitWindowSize: pulumi.Output<number | undefined>;
    /**
     * List of access scopes granted to the token.  Possible values are "read", "write", <span pulumi-lang-nodejs=""postServerItem"" pulumi-lang-dotnet=""PostServerItem"" pulumi-lang-go=""postServerItem"" pulumi-lang-python=""post_server_item"" pulumi-lang-yaml=""postServerItem"" pulumi-lang-java=""postServerItem"" pulumi-lang-hcl=""post_server_item"">"postServerItem"</span>, and <span pulumi-lang-nodejs=""postClientServer"" pulumi-lang-dotnet=""PostClientServer"" pulumi-lang-go=""postClientServer"" pulumi-lang-python=""post_client_server"" pulumi-lang-yaml=""postClientServer"" pulumi-lang-java=""postClientServer"" pulumi-lang-hcl=""post_client_server"">"postClientServer"</span>.
     */
    readonly scopes: pulumi.Output<string[]>;
    /**
     * Status of the token.  Possible values are "enabled" and "disabled"
     */
    readonly status: pulumi.Output<string | undefined>;
    /**
     * Access token type for Rollbar API
     */
    readonly tokenType: pulumi.Output<string | undefined>;
    /**
     * Create a ProjectAccessToken resource with the given unique name, arguments, and options.
     *
     * @param name The _unique_ name of the resource.
     * @param args The arguments to use to populate this resource's properties.
     * @param opts A bag of options that control this resource's behavior.
     */
    constructor(name: string, args: ProjectAccessTokenArgs, opts?: pulumi.CustomResourceOptions);
}
/**
 * Input properties used for looking up and filtering ProjectAccessToken resources.
 */
export interface ProjectAccessTokenState {
    /**
     * Access token for Rollbar API
     */
    accessToken?: pulumi.Input<string | undefined>;
    /**
     * Count of calls in the current window
     */
    curRateLimitWindowCount?: pulumi.Input<number | undefined>;
    /**
     * Time when the current window began
     */
    curRateLimitWindowStart?: pulumi.Input<number | undefined>;
    /**
     * Date the project was created
     */
    dateCreated?: pulumi.Input<number | undefined>;
    /**
     * Date the project was last modified
     */
    dateModified?: pulumi.Input<number | undefined>;
    /**
     * The human readable name for the token
     */
    name?: pulumi.Input<string | undefined>;
    projectAccessTokenId?: pulumi.Input<string | undefined>;
    /**
     * ID of the Rollbar project to which this token belongs
     */
    projectId?: pulumi.Input<number | undefined>;
    /**
     * Public ID for Rollbar API
     */
    publicId?: pulumi.Input<string | undefined>;
    /**
     * Total number of calls allowed within the rate limit window
     */
    rateLimitWindowCount?: pulumi.Input<number | undefined>;
    /**
     * Total number of seconds that makes up the rate limit window
     */
    rateLimitWindowSize?: pulumi.Input<number | undefined>;
    /**
     * List of access scopes granted to the token.  Possible values are "read", "write", <span pulumi-lang-nodejs=""postServerItem"" pulumi-lang-dotnet=""PostServerItem"" pulumi-lang-go=""postServerItem"" pulumi-lang-python=""post_server_item"" pulumi-lang-yaml=""postServerItem"" pulumi-lang-java=""postServerItem"" pulumi-lang-hcl=""post_server_item"">"postServerItem"</span>, and <span pulumi-lang-nodejs=""postClientServer"" pulumi-lang-dotnet=""PostClientServer"" pulumi-lang-go=""postClientServer"" pulumi-lang-python=""post_client_server"" pulumi-lang-yaml=""postClientServer"" pulumi-lang-java=""postClientServer"" pulumi-lang-hcl=""post_client_server"">"postClientServer"</span>.
     */
    scopes?: pulumi.Input<pulumi.Input<string>[] | undefined>;
    /**
     * Status of the token.  Possible values are "enabled" and "disabled"
     */
    status?: pulumi.Input<string | undefined>;
    /**
     * Access token type for Rollbar API
     */
    tokenType?: pulumi.Input<string | undefined>;
}
/**
 * The set of arguments for constructing a ProjectAccessToken resource.
 */
export interface ProjectAccessTokenArgs {
    /**
     * The human readable name for the token
     */
    name?: pulumi.Input<string | undefined>;
    projectAccessTokenId?: pulumi.Input<string | undefined>;
    /**
     * ID of the Rollbar project to which this token belongs
     */
    projectId: pulumi.Input<number>;
    /**
     * Total number of calls allowed within the rate limit window
     */
    rateLimitWindowCount?: pulumi.Input<number | undefined>;
    /**
     * Total number of seconds that makes up the rate limit window
     */
    rateLimitWindowSize?: pulumi.Input<number | undefined>;
    /**
     * List of access scopes granted to the token.  Possible values are "read", "write", <span pulumi-lang-nodejs=""postServerItem"" pulumi-lang-dotnet=""PostServerItem"" pulumi-lang-go=""postServerItem"" pulumi-lang-python=""post_server_item"" pulumi-lang-yaml=""postServerItem"" pulumi-lang-java=""postServerItem"" pulumi-lang-hcl=""post_server_item"">"postServerItem"</span>, and <span pulumi-lang-nodejs=""postClientServer"" pulumi-lang-dotnet=""PostClientServer"" pulumi-lang-go=""postClientServer"" pulumi-lang-python=""post_client_server"" pulumi-lang-yaml=""postClientServer"" pulumi-lang-java=""postClientServer"" pulumi-lang-hcl=""post_client_server"">"postClientServer"</span>.
     */
    scopes: pulumi.Input<pulumi.Input<string>[]>;
    /**
     * Status of the token.  Possible values are "enabled" and "disabled"
     */
    status?: pulumi.Input<string | undefined>;
    /**
     * Access token type for Rollbar API
     */
    tokenType?: pulumi.Input<string | undefined>;
}
//# sourceMappingURL=projectAccessToken.d.ts.map