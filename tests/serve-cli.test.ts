import { assertMatch, assertNotMatch, assertStrictEquals } from '@std/assert';
import { existsSync } from '@std/fs';
import { join } from '@std/path';
import { scratchDirectories } from './fixtures/scratch-directory.ts';

type ServeResult = {
    readonly status: number;
    readonly stdout: string;
    readonly stderr: string;
    readonly stamp: string;
};

// Every directory this file makes, for a stand-in or a
// stamp, is one of its own, under the file's
// (tests/fixtures/scratch-directory.ts).
const scratchDirectory = scratchDirectories('fusion-serve-cli-');

function pathWithDockerStub(stamp: string): string {
    const dir = scratchDirectory();
    Deno.writeTextFileSync(
        join(dir, 'docker'),
        '#!/bin/bash\n'
        + `printf x >> "${stamp}"\n`
        + 'exit 99\n',
        { mode: 0o755 },
    );
    // Deno.Command's env MERGES onto the ambient
    // environment (it does not replace it), so only the
    // PATH override needs to be named here.
    return `${dir}:${Deno.env.get('PATH') ?? ''}`;
}

async function runServe(
    args: string[],
    extraEnv: Record<string, string> = {},
): Promise<ServeResult> {
    const stamp = join(scratchDirectory(), 'called');
    // FA_POSTGRES_URL and FA_JWT_HMAC_SIGNING_KEY are blanked
    // deliberately: ./bin/test exports the latter ambiently,
    // and a merge (unlike Node's env-replace) would
    // otherwise leak it through.
    // signal only bounds the async output() — the sync
    // outputSync() ignores it and blocks regardless.
    const output = await new Deno.Command('./bin/serve', {
        args,
        signal: AbortSignal.timeout(4000),
        env: {
            PATH: pathWithDockerStub(stamp),
            FA_POSTGRES_URL: '',
            FA_JWT_HMAC_SIGNING_KEY: '',
            ...extraEnv,
        },
    }).output();
    const decoder = new TextDecoder();
    return {
        status: output.code,
        stdout: decoder.decode(output.stdout),
        stderr: decoder.decode(output.stderr),
        stamp,
    };
}

Deno.test('serve with no args exits 1 with usage',
async () => {
    const result = await runServe([]);
    assertStrictEquals(result.status, 1);
    assertMatch(result.stderr, /Usage: \.\/bin\/serve/);
    assertStrictEquals(
        existsSync(result.stamp) &&
            Deno.readTextFileSync(result.stamp)
                .length > 0,
        false,
    );
});

Deno.test('serve missing port exits 1 with usage',
async () => {
    const result = await runServe(['bundle/']);
    assertStrictEquals(result.status, 1);
    assertMatch(result.stderr, /Usage: \.\/bin\/serve/);
});

Deno.test('serve dir without trailing slash exits 1',
async () => {
    const result = await runServe(['bundle', '8080']);
    assertStrictEquals(result.status, 1);
    assertMatch(result.stderr, /Usage: \.\/bin\/serve/);
});

Deno.test('serve --help exits 0', async () => {
    const result = await runServe(['--help']);
    assertStrictEquals(result.status, 0);
    assertMatch(result.stdout, /Usage: \.\/bin\/serve/);
});

Deno.test('serve missing FA_POSTGRES_URL exits 1',
async () => {
    const result = await runServe(['bundle/', '8080']);
    assertStrictEquals(result.status, 1);
    assertMatch(result.stderr, /FA_POSTGRES_URL/);
});

Deno.test('serve missing JWT exits 1', async () => {
    const result = await runServe(['bundle/', '8080'], {
        FA_POSTGRES_URL: 'postgres://fa_root@127.0.0.1/x',
    });
    assertStrictEquals(result.status, 1);
    assertMatch(
        result.stderr,
        /FA_JWT_HMAC_SIGNING_KEY/,
    );
});

Deno.test('serve does not invoke ./build', () => {
    const src = Deno.readTextFileSync('bin/serve');
    assertNotMatch(src, /\.\/build/);
    assertMatch(src, /exec \.\/fusion-angle serve/);
    assertNotMatch(src, /DEFAULT_PORT/);
    assertNotMatch(src, /mktemp/);
});
