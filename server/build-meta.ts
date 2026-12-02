// The build a served page names: one meta, read once by the
// page's client root. A page has no inline script (CSP), so
// a meta is the carrier. It goes before the first </head>
// only; a page with none is served as it is, and its client
// refuses visibly for want of a build.

const HEAD_CLOSE = '</head>';

export function withBuildMeta(
    html: string,
    gitSha: string,
): string {
    const at = html.indexOf(HEAD_CLOSE);
    if (at === -1) return html;
    return html.slice(0, at)
        + '<meta name="fa-git-sha" content="' + gitSha + '">'
        + html.slice(at);
}
