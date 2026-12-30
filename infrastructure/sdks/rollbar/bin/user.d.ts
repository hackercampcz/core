import * as pulumi from "@pulumi/pulumi";
export declare class User extends pulumi.CustomResource {
    /**
     * Get an existing User resource's state with the given name, ID, and optional extra
     * properties used to qualify the lookup.
     *
     * @param name The _unique_ name of the resulting resource.
     * @param id The _unique_ provider ID of the resource to lookup.
     * @param state Any extra arguments used during the lookup.
     * @param opts Optional settings to control the behavior of the CustomResource.
     */
    static get(name: string, id: pulumi.Input<pulumi.ID>, state?: UserState, opts?: pulumi.CustomResourceOptions): User;
    /**
     * Check whether an existing User resource with the given ID exists.
     *
     * @param id The _unique_ provider ID of the resource to check.
     * @param state Any extra arguments used during the lookup.
     * @param opts Optional settings to control the behavior of the CustomResource.
     */
    static exists(id: pulumi.Input<string>, state?: UserState, opts?: pulumi.CustomResourceOptions): pulumi.Output<boolean>;
    /**
     * Returns true if the given object is an instance of User.  This is designed to work even
     * when multiple copies of the Pulumi SDK have been loaded into the same process.
     */
    static isInstance(obj: any): obj is User;
    /**
     * The user's email address
     */
    readonly email: pulumi.Output<string>;
    readonly rollbarUserId: pulumi.Output<string>;
    /**
     * Status of the user.  Either <span pulumi-lang-nodejs="`invited`" pulumi-lang-dotnet="`Invited`" pulumi-lang-go="`invited`" pulumi-lang-python="`invited`" pulumi-lang-yaml="`invited`" pulumi-lang-java="`invited`" pulumi-lang-hcl="`invited`">`invited`</span> or <span pulumi-lang-nodejs="`subscribed`" pulumi-lang-dotnet="`Subscribed`" pulumi-lang-go="`subscribed`" pulumi-lang-python="`subscribed`" pulumi-lang-yaml="`subscribed`" pulumi-lang-java="`subscribed`" pulumi-lang-hcl="`subscribed`">`subscribed`</span>
     */
    readonly status: pulumi.Output<string>;
    /**
     * IDs of the teams to which this user belongs
     */
    readonly teamIds: pulumi.Output<number[]>;
    /**
     * The ID of the user
     */
    readonly userId: pulumi.Output<number>;
    /**
     * The user's username
     */
    readonly username: pulumi.Output<string>;
    /**
     * Create a User resource with the given unique name, arguments, and options.
     *
     * @param name The _unique_ name of the resource.
     * @param args The arguments to use to populate this resource's properties.
     * @param opts A bag of options that control this resource's behavior.
     */
    constructor(name: string, args: UserArgs, opts?: pulumi.CustomResourceOptions);
}
/**
 * Input properties used for looking up and filtering User resources.
 */
export interface UserState {
    /**
     * The user's email address
     */
    email?: pulumi.Input<string | undefined>;
    rollbarUserId?: pulumi.Input<string | undefined>;
    /**
     * Status of the user.  Either <span pulumi-lang-nodejs="`invited`" pulumi-lang-dotnet="`Invited`" pulumi-lang-go="`invited`" pulumi-lang-python="`invited`" pulumi-lang-yaml="`invited`" pulumi-lang-java="`invited`" pulumi-lang-hcl="`invited`">`invited`</span> or <span pulumi-lang-nodejs="`subscribed`" pulumi-lang-dotnet="`Subscribed`" pulumi-lang-go="`subscribed`" pulumi-lang-python="`subscribed`" pulumi-lang-yaml="`subscribed`" pulumi-lang-java="`subscribed`" pulumi-lang-hcl="`subscribed`">`subscribed`</span>
     */
    status?: pulumi.Input<string | undefined>;
    /**
     * IDs of the teams to which this user belongs
     */
    teamIds?: pulumi.Input<pulumi.Input<number>[] | undefined>;
    /**
     * The ID of the user
     */
    userId?: pulumi.Input<number | undefined>;
    /**
     * The user's username
     */
    username?: pulumi.Input<string | undefined>;
}
/**
 * The set of arguments for constructing a User resource.
 */
export interface UserArgs {
    /**
     * The user's email address
     */
    email: pulumi.Input<string>;
    rollbarUserId?: pulumi.Input<string | undefined>;
    /**
     * IDs of the teams to which this user belongs
     */
    teamIds: pulumi.Input<pulumi.Input<number>[]>;
}
//# sourceMappingURL=user.d.ts.map