import { assert, assertEquals } from '@std/assert';

// No operator script hides a failing command behind a
// declaration: `export x="$(cmd)"` and `local x=$(cmd)`
// return the declaration's status, 0, whatever cmd returned,
// so set -e never sees the failure. Assign first, then
// export. The scripts are read from the repository root and
// bin/, never listed: a file whose first line runs bash or
// sh, or a sourced `-lib`.
const MASKED = new RegExp(
    String.raw`^[ \t]*(?:export|local|readonly|declare)`
    + String.raw`(?:[ \t]+-\w+)*[ \t]+[A-Za-z_]\w*=[^\n]*\$\(`,
    'gm',
);

function shellScripts(): string[] {
    const names: string[] = [];
    for (const dir of ['.', 'bin']) {
        for (const entry of Deno.readDirSync(dir)) {
            if (!entry.isFile) continue;
            const path = dir === '.' ? entry.name : `bin/${entry.name}`;
            const bytes = Deno.readFileSync(path);
            if (bytes.includes(0)) continue;
            const first = new TextDecoder().decode(bytes)
                .split('\n', 1)[0]!;
            if (/^#!.*\b(?:bash|sh)\b/.test(first)
                || entry.name.endsWith('-lib')) {
                names.push(path);
            }
        }
    }
    return names.sort();
}

Deno.test('no script masks a command behind a declaration',
() => {
    const scripts = shellScripts();
    for (const path of ['bin/deploy', 'bin/test', 'bin/develop']) {
        assert(scripts.includes(path), `${path} is in the walk`);
    }
    assertEquals(
        scripts.flatMap((path) =>
            [...Deno.readTextFileSync(path).matchAll(MASKED)]
                .map((match) => `${path}: ${match[0].trim()}`)),
        [],
    );
});
