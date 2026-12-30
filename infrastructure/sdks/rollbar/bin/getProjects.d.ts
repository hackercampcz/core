import * as pulumi from "@pulumi/pulumi";
import * as outputs from "./types/output";
export declare function getProjects(args?: GetProjectsArgs, opts?: pulumi.InvokeOptions): Promise<GetProjectsResult>;
/**
 * A collection of arguments for invoking getProjects.
 */
export interface GetProjectsArgs {
    id?: string;
}
/**
 * A collection of values returned by getProjects.
 */
export interface GetProjectsResult {
    readonly id: string;
    readonly projects: outputs.GetProjectsProject[];
}
export declare function getProjectsOutput(args?: GetProjectsOutputArgs, opts?: pulumi.InvokeOutputOptions): pulumi.Output<GetProjectsResult>;
/**
 * A collection of arguments for invoking getProjects.
 */
export interface GetProjectsOutputArgs {
    id?: pulumi.Input<string | undefined>;
}
//# sourceMappingURL=getProjects.d.ts.map