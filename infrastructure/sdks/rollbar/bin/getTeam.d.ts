import * as pulumi from "@pulumi/pulumi";
export declare function getTeam(args?: GetTeamArgs, opts?: pulumi.InvokeOptions): Promise<GetTeamResult>;
/**
 * A collection of arguments for invoking getTeam.
 */
export interface GetTeamArgs {
    id?: string;
    name?: string;
    teamId?: number;
}
/**
 * A collection of values returned by getTeam.
 */
export interface GetTeamResult {
    readonly accessLevel: string;
    readonly accountId: number;
    readonly id: string;
    readonly name?: string;
    readonly teamId?: number;
}
export declare function getTeamOutput(args?: GetTeamOutputArgs, opts?: pulumi.InvokeOutputOptions): pulumi.Output<GetTeamResult>;
/**
 * A collection of arguments for invoking getTeam.
 */
export interface GetTeamOutputArgs {
    id?: pulumi.Input<string | undefined>;
    name?: pulumi.Input<string | undefined>;
    teamId?: pulumi.Input<number | undefined>;
}
//# sourceMappingURL=getTeam.d.ts.map