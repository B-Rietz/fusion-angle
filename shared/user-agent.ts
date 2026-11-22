// The product token the client sends as `user-agent` (RFC
// 9110 §10.1.5): the product and the build that made the
// page sending it.

export function userAgentOf(gitSha: string): string {
    return `fusion-angle/${gitSha}`;
}
