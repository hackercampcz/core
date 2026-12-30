import * as pulumi from "@pulumi/pulumi";
export declare class TeamUser extends pulumi.CustomResource {
    /**
     * Get an existing TeamUser resource's state with the given name, ID, and optional extra
     * properties used to qualify the lookup.
     *
     * @param name The _unique_ name of the resulting resource.
     * @param id The _unique_ provider ID of the resource to lookup.
     * @param state Any extra arguments used during the lookup.
     * @param opts Optional settings to control the behavior of the CustomResource.
     */
    static get(name: string, id: pulumi.Input<pulumi.ID>, state?: TeamUserState, opts?: pulumi.CustomResourceOptions): TeamUser;
    /**
     * Check whether an existing TeamUser resource with the given ID exists.
     *
     * @param id The _unique_ provider ID of the resource to check.
     * @param state Any extra arguments used during the lookup.
     * @param opts Optional settings to control the behavior of the CustomResource.
     */
    static exists(id: pulumi.Input<string>, state?: TeamUserState, opts?: pulumi.CustomResourceOptions): pulumi.Output<boolean>;
    /**
     * Returns true if the given object is an instance of TeamUser.  This is designed to work even
     * when multiple copies of the Pulumi SDK have been loaded into the same process.
     */
    static isInstance(obj: any): obj is TeamUser;
    /**
     * The user's email address
     */
    readonly email: pulumi.Output<string>;
    /**
     * Invitation ID if status is <span pulumi-lang-nodejs="`invited`" pulumi-lang-dotnet="`Invited`" pulumi-lang-go="`invited`" pulumi-lang-python="`invited`" pulumi-lang-yaml="`invited`" pulumi-lang-java="`invited`" pulumi-lang-hcl="`invited`">`invited`</span>
     */
    readonly inviteId: pulumi.Output<number>;
    /**
     * Status of the user. Either <span pulumi-lang-nodejs="`invited`" pulumi-lang-dotnet="`Invited`" pulumi-lang-go="`invited`" pulumi-lang-python="`invited`" pulumi-lang-yaml="`invited`" pulumi-lang-java="`invited`" pulumi-lang-hcl="`invited`">`invited`</span> or <span pulumi-lang-nodejs="`registered`" pulumi-lang-dotnet="`Registered`" pulumi-lang-go="`registered`" pulumi-lang-python="`registered`" pulumi-lang-yaml="`registered`" pulumi-lang-java="`registered`" pulumi-lang-hcl="`registered`">`registered`</span>
     */
    readonly status: pulumi.Output<string>;
    /**
     * ID of the team to which this user belongs
     */
    readonly teamId: pulumi.Output<number>;
    readonly teamUserId: pulumi.Output<string>;
    /**
     * The ID of the user
     */
    readonly userId: pulumi.Output<number>;
    /**
     * Create a TeamUser resource with the given unique name, arguments, and options.
     *
     * @param name The _unique_ name of the resource.
     * @param args The arguments to use to populate this resource's properties.
     * @param opts A bag of options that control this resource's behavior.
     */
    constructor(name: string, args: TeamUserArgs, opts?: pulumi.CustomResourceOptions);
}
/**
 * Input properties used for looking up and filtering TeamUser resources.
 */
export interface TeamUserState {
    /**
     * The user's email address
     */
    email?: pulumi.Input<string | undefined>;
    /**
     * Invitation ID if status is <span pulumi-lang-nodejs="`invited`" pulumi-lang-dotnet="`Invited`" pulumi-lang-go="`invited`" pulumi-lang-python="`invited`" pulumi-lang-yaml="`invited`" pulumi-lang-java="`invited`" pulumi-lang-hcl="`invited`">`invited`</span>
     */
    inviteId?: pulumi.Input<number | undefined>;
    /**
     * Status of the user. Either <span pulumi-lang-nodejs="`invited`" pulumi-lang-dotnet="`Invited`" pulumi-lang-go="`invited`" pulumi-lang-python="`invited`" pulumi-lang-yaml="`invited`" pulumi-lang-java="`invited`" pulumi-lang-hcl="`invited`">`invited`</span> or <span pulumi-lang-nodejs="`registered`" pulumi-lang-dotnet="`Registered`" pulumi-lang-go="`registered`" pulumi-lang-python="`registered`" pulumi-lang-yaml="`registered`" pulumi-lang-java="`registered`" pulumi-lang-hcl="`registered`">`registered`</span>
     */
    status?: pulumi.Input<string | undefined>;
    /**
     * ID of the team to which this user belongs
     */
    teamId?: pulumi.Input<number | undefined>;
    teamUserId?: pulumi.Input<string | undefined>;
    /**
     * The ID of the user
     */
    userId?: pulumi.Input<number | undefined>;
}
/**
 * The set of arguments for constructing a TeamUser resource.
 */
export interface TeamUserArgs {
    /**
     * The user's email address
     */
    email: pulumi.Input<string>;
    /**
     * ID of the team to which this user belongs
     */
    teamId: pulumi.Input<number>;
    teamUserId?: pulumi.Input<string | undefined>;
}
//# sourceMappingURL=teamUser.d.ts.map