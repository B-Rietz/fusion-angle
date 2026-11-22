import {
    assert,
    assertMatch,
    assertNotMatch,
    assertStrictEquals,
} from '@std/assert';
import { existsSync } from '@std/fs';
import { join } from '@std/path';
import { scratchDirectories } from './fixtures/scratch-directory.ts';
import { isIdentifier } from
    '../shared/identifier.ts';

type DeployResult = {
    readonly status: number;
    readonly stdout: string;
    readonly stderr: string;
    readonly stamp: string;
};

// Every directory this file makes, for a stand-in or a
// stamp, is one of its own, under the file's
// (tests/fixtures/scratch-directory.ts).
const scratchDirectory = scratchDirectories('fusion-deploy-cli-');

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
    // environment (it does not replace it), so only
    // the PATH override needs to be named here.
    return `${dir}:${Deno.env.get('PATH') ?? ''}`;
}

async function runDeploy(
    args: string[],
): Promise<DeployResult> {
    const stamp = join(scratchDirectory(), 'called');
    // signal only bounds the async output() — the
    // sync outputSync() ignores it and blocks
    // regardless.
    // The three URL names and FA_JWT_HMAC_SIGNING_KEY are
    // blanked deliberately: Deno.Command MERGES,
    // and ./bin/test exports FA_JWT_HMAC_SIGNING_KEY
    // ambiently, so omitting this would leak it
    // into the child. No case below reaches
    // ./bin/deploy past argument parsing (each exits
    // on a usage error or --help, before minting),
    // so no current assertion depends on the
    // blank — kept for isolation. ./bin/deploy --local
    // runs the gates, whose steps ask the result
    // cache and are timed, so the cache's root and
    // the timer's ledger are /dev/null by the rule
    // tests/sha-result-cache-isolation.test.ts pins.
    // GIT_DIR is /dev/null by the same file's other
    // rule: with no repository to read, a case that
    // got past its arguments would be refused on
    // any tree, clean or not.
    const output = await new Deno.Command('./bin/deploy', {
        args,
        signal: AbortSignal.timeout(4000),
        env: {
            PATH: pathWithDockerStub(stamp),
            FA_POSTGRES_URL: '',
            FA_POSTGRES_OWNER_URL: '',
            FA_POSTGRES_API_URL: '',
            FA_JWT_HMAC_SIGNING_KEY: '',
            GIT_DIR: '/dev/null',
            FA_SHA_RESULT_CACHE_ROOT: '/dev/null',
            FA_TOOL_DURATIONS_PATH: '/dev/null',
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

function dockerCalled(stamp: string): boolean {
    return existsSync(stamp)
        && Deno.readTextFileSync(stamp).length > 0;
}

Deno.test('deploy with no args exits 1 with usage',
async () => {
    const result = await runDeploy([]);
    assertStrictEquals(result.status, 1);
    assertMatch(result.stderr, /Usage: \.\/bin\/deploy/);
    assertStrictEquals(dockerCalled(result.stamp), false);
});

Deno.test('deploy --local without --postgres exits 1',
async () => {
    const result = await runDeploy(['--local', '8080']);
    assertStrictEquals(result.status, 1);
    assertMatch(result.stderr, /Usage: \.\/bin\/deploy/);
    assertStrictEquals(dockerCalled(result.stamp), false);
});

Deno.test('deploy --postgres without where exits 1',
async () => {
    const result = await runDeploy([
        '--postgres',
        'mock-data',
    ]);
    assertStrictEquals(result.status, 1);
    assertMatch(result.stderr, /Usage: \.\/bin\/deploy/);
    assertStrictEquals(dockerCalled(result.stamp), false);
});

Deno.test('deploy --local plus --commit exits 1',
async () => {
    const result = await runDeploy([
        '--local',
        '8080',
        '--commit',
        'abc',
    ]);
    assertStrictEquals(result.status, 1);
    assertMatch(result.stderr, /Usage: \.\/bin\/deploy/);
    assertStrictEquals(dockerCalled(result.stamp), false);
});

Deno.test('deploy --commit plus --postgres exits 1',
async () => {
    const result = await runDeploy([
        '--render',
        'tok',
        '--commit',
        'abc',
        '--postgres',
        'mock-data',
    ]);
    assertStrictEquals(result.status, 1);
    assertMatch(result.stderr, /Usage: \.\/bin\/deploy/);
    assertStrictEquals(dockerCalled(result.stamp), false);
});

Deno.test('deploy two seed modes exits 1',
async () => {
    const result = await runDeploy([
        '--local',
        '8080',
        '--postgres',
        'mock-data',
        '--postgres',
        'bootstrap',
    ]);
    assertStrictEquals(result.status, 1);
    assertMatch(result.stderr, /Usage: \.\/bin\/deploy/);
    assertMatch(result.stderr, /exclusive/);
    assertStrictEquals(dockerCalled(result.stamp), false);
});

Deno.test('deploy --postgres local exits 1',
async () => {
    const result = await runDeploy([
        '--local',
        '8080',
        '--postgres',
        'local',
    ]);
    assertStrictEquals(result.status, 1);
    assertMatch(result.stderr, /Usage: \.\/bin\/deploy/);
    assertStrictEquals(dockerCalled(result.stamp), false);
});

Deno.test('deploy --postgres compose exits 1',
async () => {
    const result = await runDeploy([
        '--local',
        '8080',
        '--postgres',
        'compose',
    ]);
    assertStrictEquals(result.status, 1);
    assertMatch(result.stderr, /Usage: \.\/bin\/deploy/);
    assertStrictEquals(dockerCalled(result.stamp), false);
});

Deno.test('deploy --postgres render exits 1',
async () => {
    const result = await runDeploy([
        '--local',
        '8080',
        '--postgres',
        'render',
    ]);
    assertStrictEquals(result.status, 1);
    assertMatch(result.stderr, /Usage: \.\/bin\/deploy/);
    assertStrictEquals(dockerCalled(result.stamp), false);
});

Deno.test('deploy unknown flag exits 1 with usage',
async () => {
    const result = await runDeploy(['--bogus']);
    assertStrictEquals(result.status, 1);
    assertMatch(result.stderr, /Usage: \.\/bin\/deploy/);
    assertStrictEquals(dockerCalled(result.stamp), false);
});

Deno.test('deploy --help exits 0', async () => {
    const result = await runDeploy(['--help']);
    assertStrictEquals(result.status, 0);
    assertMatch(result.stdout, /Usage: \.\/bin\/deploy/);
    assertStrictEquals(dockerCalled(result.stamp), false);
});

Deno.test('deploy -h exits 0', async () => {
    const result = await runDeploy(['-h']);
    assertStrictEquals(result.status, 0);
    assertMatch(result.stdout, /Usage: \.\/bin\/deploy/);
    assertStrictEquals(dockerCalled(result.stamp), false);
});

Deno.test('deploy source owns the local stack', () => {
    const src = Deno.readTextFileSync('bin/deploy');
    assertMatch(src, /\.\/bin\/test validate/);
    assertMatch(src, /\.\/bin\/test postgres/);
    assertMatch(src, /\.\/bin\/test browser/);
    assertMatch(
        src,
        /docker compose up -d --wait postgres/,
    );
    assertMatch(src, /docker compose build/);
    assertMatch(
        src,
        /bin\/postgres-wipe --postgres local/,
    );
    assertMatch(
        src,
        /bin\/postgres-seed --postgres local/,
    );
    assertMatch(
        src,
        /docker compose up -d --wait server/,
    );
    assertNotMatch(src, /bin\/serve/);
    assertNotMatch(src, /bin\/build --no-zip/);
    assertNotMatch(src, /HTTP_SERVER_PORT/);
    assertNotMatch(
        src,
        /echo \$FA_POSTGRES_\w*(URL|PASSWORD)/,
    );
    assertNotMatch(src, /echo \$FA_JWT_HMAC_SIGNING_KEY/);
    assertMatch(src, /\. "\$BIN\/compose-lib"/);
    assertMatch(src, /mint_compose_env "\$LOCAL_PORT"/);
    assertNotMatch(src, /openssl rand/);
    const order = [
        'docker compose up -d --wait postgres',
        'docker compose build',
        './bin/postgres-wipe --postgres local',
        './bin/postgres-seed --postgres local "$MODE"',
        'compose_api_login',
        'docker compose up -d --wait server',
    ].map((step) => src.indexOf(step));
    for (const [at, step] of order.entries()) {
        assert(step >= 0, `step ${at} missing`);
        assert(at === 0 || (order[at - 1] ?? 0) < step,
            `step ${at} out of order`);
    }
    assertNotMatch(src, /docker compose run --rm migrate/);
    const trapAt = src.indexOf('trap ');
    const upAt = src.indexOf(
        'docker compose up -d --wait postgres',
    );
    assert(trapAt >= 0, 'trap missing');
    assert(upAt >= 0, 'compose up missing');
    assert(trapAt < upAt, 'trap after Docker');
});

Deno.test('deploy INT TERM traps exit the park', () => {
    const src = Deno.readTextFileSync('bin/deploy');
    assertMatch(src, /trap 'compose_down_once; exit 130' INT/);
    assertMatch(src, /trap 'compose_down_once; exit 143' TERM/);
    const intAt = src.indexOf(
        "trap 'compose_down_once; exit 130' INT",
    );
    const termAt = src.indexOf(
        "trap 'compose_down_once; exit 143' TERM",
    );
    const parkAt = src.indexOf('while true; do');
    assert(intAt >= 0, 'INT trap missing');
    assert(termAt >= 0, 'TERM trap missing');
    assert(parkAt >= 0, 'park loop missing');
    assert(intAt < parkAt, 'INT trap after park');
    assert(termAt < parkAt, 'TERM trap after park');
});

Deno.test('deploy source render path is the CLI',
() => {
    const src = Deno.readTextFileSync('bin/deploy');
    const lib = Deno.readTextFileSync(
        'bin/postgres-lib',
    );
    const combined = `${src}\n${lib}`;
    assertMatch(
        src,
        /git ls-remote origin refs\/heads\/master/,
    );
    assertMatch(src, /render deploys create/);
    assertMatch(src, /--wait --confirm -o json/);
    assertNotMatch(src, /--clear-cache/);
    assertMatch(combined, /command -v render/);
    assertNotMatch(combined, /http_json/);
});

Deno.test('deploy oracle curls bound their wait',
() => {
    const src = Deno.readTextFileSync('bin/deploy');
    assertMatch(src, /ORACLE_TIMEOUT_SEC=/);
    assertMatch(
        src,
        /--max-time "\$ORACLE_TIMEOUT_SEC"/,
    );
    const curls = [...src.matchAll(/\$\(curl /g)];
    const bounds = [...src.matchAll(
        /--max-time "\$ORACLE_TIMEOUT_SEC"/g,
    )];
    assert(curls.length > 0, 'curl missing');
    assertStrictEquals(curls.length, bounds.length);
});

Deno.test('deploy organizations oracle carries'
    + ' Operation-ID', () => {
    const src = Deno.readTextFileSync('bin/deploy');
    const assigned = src.match(
        /^PROBE_OPERATION_ID=([A-Za-z0-9_-]+)$/m,
    );
    assert(
        assigned !== null,
        'PROBE_OPERATION_ID missing',
    );
    const id = assigned?.[1];
    assert(id !== undefined);
    assert(isIdentifier(id));
    assertMatch(
        src,
        /-H "Operation-ID: \$\{PROBE_OPERATION_ID\}"/,
    );
    assertMatch(src, /want=401/);
});
