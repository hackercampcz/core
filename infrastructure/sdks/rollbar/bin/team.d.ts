import * as pulumi from "@pulumi/pulumi";
export declare class Team extends pulumi.CustomResource {
    /**
     * Get an existing Team resource's state with the given name, ID, and optional extra
     * properties used to qualify the lookup.
     *
     * @param name The _unique_ name of the resulting resource.
     * @param id The _unique_ provider ID of the resource to lookup.
     * @param state Any extra arguments used during the lookup.
     * @param opts Optional settings to control the behavior of the CustomResource.
     */
    static get(name: string, id: pulumi.Input<pulumi.ID>, state?: TeamState, opts?: pulumi.CustomResourceOptions): Team;
    /**
     * Check whether an existing Team resource with the given ID exists.
     *
     * @param id The _unique_ provider ID of the resource to check.
     * @param state Any extra arguments used during the lookup.
     * @param opts Optional settings to control the behavior of the CustomResource.
     */
    static exists(id: pulumi.Input<string>, state?: TeamState, opts?: pulumi.CustomResourceOptions): pulumi.Output<boolean>;
    /**
     * Returns true if the given object is an instance of Team.  This is designed to work even
     * when multiple copies of the Pulumi SDK have been loaded into the same process.
     */
    static isInstance(obj: any): obj is Team;
    /**
     * The team's access level.  Must be "standard", "light", or "view".  Defaults to "standard".
     */
    readonly accessLevel: pulumi.Output<string | undefined>;
    /**
     * ID of account that owns the team
     */
    readonly accountId: pulumi.Output<number>;
    /**
     * Human readable name for the team
     */
    readonly name: pulumi.Output<string>;
    readonly teamId: pulumi.Output<string>;
    /**
     * Create a Team resource with the given unique name, arguments, and options.
     *
     * @param name The _unique_ name of the resource.
     * @param args The arguments to use to populate this resource's properties.
     * @param opts A bag of options that control this resource's behavior.
     */
    constructor(name: string, args?: TeamArgs, opts?: pulumi.CustomResourceOptions);
}
/**
 * Input properties used for looking up and filtering Team resources.
 */
export interface TeamState {
    /**
     * The team's access level.  Must be "standard", "light", or "view".  Defaults to "standard".
     */
    accessLevel?: pulumi.Input<string | undefined>;
    /**
     * ID of account that owns the team
     */
    accountId?: pulumi.Input<number | undefined>;
    /**
     * Human readable name for the team
     */
    name?: pulumi.Input<string | undefined>;
    teamId?: pulumi.Input<string | undefined>;
}
/**
 * The set of arguments for constructing a Team resource.
 */
export interface TeamArgs {
    /**
     * The team's access level.  Must be "standard", "light", or "view".  Defaults to "standard".
     */
    accessLevel?: pulumi.Input<string | undefined>;
    /**
     * Human readable name for the team
     */
    name?: pulumi.Input<string | undefined>;
    teamId?: pulumi.Input<string | undefined>;
}
//# sourceMappingURL=team.d.ts.map