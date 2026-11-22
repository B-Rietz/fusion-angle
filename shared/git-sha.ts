export const GIT_SHA = /^[0-9a-f]{40}$/;

export function parseGitSha(
    text: string,
): string | undefined {
    const sha = text.trim();
    if (!GIT_SHA.test(sha)) return undefined;
    return sha;
}
