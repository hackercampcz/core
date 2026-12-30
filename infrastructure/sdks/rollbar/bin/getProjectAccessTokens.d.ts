import * as pulumi from "@pulumi/pulumi";
import * as outputs from "./types/output";
export declare function getProjectAccessTokens(args: GetProjectAccessTokensArgs, opts?: pulumi.InvokeOptions): Promise<GetProjectAccessTokensResult>;
/**
 * A collection of arguments for invoking getProjectAccessTokens.
 */
export interface GetProjectAccessTokensArgs {
    id?: string;
    prefix?: string;
    projectId: number;
}
/**
 * A collection of values returned by getProjectAccessTokens.
 */
export interface GetProjectAccessTokensResult {
    readonly accessTokens: outputs.GetProjectAccessTokensAccessToken[];
    readonly id: string;
    readonly prefix?: string;
    readonly projectId: number;
}
export declare function getProjectAccessTokensOutput(args: GetProjectAccessTokensOutputArgs, opts?: pulumi.InvokeOutputOptions): pulumi.Output<GetProjectAccessTokensResult>;
/**
 * A collection of arguments for invoking getProjectAccessTokens.
 */
export interface GetProjectAccessTokensOutputArgs {
    id?: pulumi.Input<string | undefined>;
    prefix?: pulumi.Input<string | undefined>;
    projectId: pulumi.Input<number>;
}
//# sourceMappingURL=getProjectAccessTokens.d.ts.map