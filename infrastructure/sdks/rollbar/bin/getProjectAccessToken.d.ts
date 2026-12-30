import * as pulumi from "@pulumi/pulumi";
export declare function getProjectAccessToken(args: GetProjectAccessTokenArgs, opts?: pulumi.InvokeOptions): Promise<GetProjectAccessTokenResult>;
/**
 * A collection of arguments for invoking getProjectAccessToken.
 */
export interface GetProjectAccessTokenArgs {
    id?: string;
    name?: string;
    projectId: number;
    tokenType?: string;
}
/**
 * A collection of values returned by getProjectAccessToken.
 */
export interface GetProjectAccessTokenResult {
    readonly accessToken: string;
    readonly curRateLimitWindowCount: number;
    readonly curRateLimitWindowStart: number;
    readonly dateCreated: number;
    readonly dateModified: number;
    readonly id: string;
    readonly name?: string;
    readonly projectId: number;
    readonly publicId: string;
    readonly rateLimitWindowCount: number;
    readonly rateLimitWindowSize: number;
    readonly scopes: string[];
    readonly status: string;
    readonly tokenType: string;
}
export declare function getProjectAccessTokenOutput(args: GetProjectAccessTokenOutputArgs, opts?: pulumi.InvokeOutputOptions): pulumi.Output<GetProjectAccessTokenResult>;
/**
 * A collection of arguments for invoking getProjectAccessToken.
 */
export interface GetProjectAccessTokenOutputArgs {
    id?: pulumi.Input<string | undefined>;
    name?: pulumi.Input<string | undefined>;
    projectId: pulumi.Input<number>;
    tokenType?: pulumi.Input<string | undefined>;
}
//# sourceMappingURL=getProjectAccessToken.d.ts.map