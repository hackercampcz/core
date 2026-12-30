import * as pulumi from "@pulumi/pulumi";
export declare class Project extends pulumi.CustomResource {
    /**
     * Get an existing Project resource's state with the given name, ID, and optional extra
     * properties used to qualify the lookup.
     *
     * @param name The _unique_ name of the resulting resource.
     * @param id The _unique_ provider ID of the resource to lookup.
     * @param state Any extra arguments used during the lookup.
     * @param opts Optional settings to control the behavior of the CustomResource.
     */
    static get(name: string, id: pulumi.Input<pulumi.ID>, state?: ProjectState, opts?: pulumi.CustomResourceOptions): Project;
    /**
     * Check whether an existing Project resource with the given ID exists.
     *
     * @param id The _unique_ provider ID of the resource to check.
     * @param state Any extra arguments used during the lookup.
     * @param opts Optional settings to control the behavior of the CustomResource.
     */
    static exists(id: pulumi.Input<string>, state?: ProjectState, opts?: pulumi.CustomResourceOptions): pulumi.Output<boolean>;
    /**
     * Returns true if the given object is an instance of Project.  This is designed to work even
     * when multiple copies of the Pulumi SDK have been loaded into the same process.
     */
    static isInstance(obj: any): obj is Project;
    /**
     * ID of the account that owns the project
     */
    readonly accountId: pulumi.Output<number>;
    /**
     * Date the project was created
     */
    readonly dateCreated: pulumi.Output<number>;
    /**
     * Date the project was last modified
     */
    readonly dateModified: pulumi.Output<number>;
    /**
     * The human readable name for the project
     */
    readonly name: pulumi.Output<string>;
    readonly projectId: pulumi.Output<string>;
    /**
     * Status of the project
     */
    readonly status: pulumi.Output<string>;
    /**
     * IDs of the teams assigned to the project
     */
    readonly teamIds: pulumi.Output<number[] | undefined>;
    /**
     * Create a Project resource with the given unique name, arguments, and options.
     *
     * @param name The _unique_ name of the resource.
     * @param args The arguments to use to populate this resource's properties.
     * @param opts A bag of options that control this resource's behavior.
     */
    constructor(name: string, args?: ProjectArgs, opts?: pulumi.CustomResourceOptions);
}
/**
 * Input properties used for looking up and filtering Project resources.
 */
export interface ProjectState {
    /**
     * ID of the account that owns the project
     */
    accountId?: pulumi.Input<number | undefined>;
    /**
     * Date the project was created
     */
    dateCreated?: pulumi.Input<number | undefined>;
    /**
     * Date the project was last modified
     */
    dateModified?: pulumi.Input<number | undefined>;
    /**
     * The human readable name for the project
     */
    name?: pulumi.Input<string | undefined>;
    projectId?: pulumi.Input<string | undefined>;
    /**
     * Status of the project
     */
    status?: pulumi.Input<string | undefined>;
    /**
     * IDs of the teams assigned to the project
     */
    teamIds?: pulumi.Input<pulumi.Input<number>[] | undefined>;
}
/**
 * The set of arguments for constructing a Project resource.
 */
export interface ProjectArgs {
    /**
     * The human readable name for the project
     */
    name?: pulumi.Input<string | undefined>;
    projectId?: pulumi.Input<string | undefined>;
    /**
     * IDs of the teams assigned to the project
     */
    teamIds?: pulumi.Input<pulumi.Input<number>[] | undefined>;
}
//# sourceMappingURL=project.d.ts.map