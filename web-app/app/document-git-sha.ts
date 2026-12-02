import { parseGitSha } from '../../shared/git-sha.ts';

// The client's gate on the build: the meta the server put in
// this page names it, read once per page load. A page that
// names none refuses rather than send requests naming
// nothing.

export function documentGitSha(
    document: Pick<Document, 'querySelector'>,
): string {
    const meta = document.querySelector<HTMLMetaElement>(
        'meta[name="fa-git-sha"]',
    );
    const gitSha = meta === null
        ? undefined
        : parseGitSha(meta.content);
    if (gitSha === undefined) {
        throw new Error('page names no build');
    }
    return gitSha;
}
