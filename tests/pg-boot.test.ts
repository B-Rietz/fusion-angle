import {
    assertEquals,
    assertInstanceOf,
    assertMatch,
    assertRejects,
    assertStrictEquals,
    assertThrows,
} from '@std/assert';
import {
    boot,
    readListenEnv,
    resolveBuild,
} from '../server/boot.ts';
import {
    assertNoLegacyMessageTables,
    assertSchemaMarker,
    assertUtf8,
    bootErrorMessage,
    hasSchemaMarker,
    LEGACY_MESSAGE_TABLES,
    MISSING_MARKER,
    NO_ARGUMENTS,
    UTF8_REQUIRED,
} from '../server/postgres-gate.ts';
import { connectPostgres } from
    '../api/postgres-client.ts';
import { BuildMismatch } from '../server/git-sha.ts';
import {
    TEST_COMMIT,
    TEST_GIT_SHA,
} from './fixtures/running-commit.ts';
import { toolchainEnv } from './fixtures/toolchain-env.ts';
import type { SqlClient } from
    '../api/postgres-client.ts';
import {
    API_URL,
    createOwnerSchema,
    dropOwnerSchema,
    OWNER_URL,
} from './fixtures/postgres-logins.ts';
import { BackedDbAdapter } from '../api/db-backed.ts';
import { PostgresBackend } from '../api/backend-postgres.ts';
import { seedPostgres } from '../server/seed.ts';
import { testHashPassword } from './mock-seed.ts';

// The serve verb's main, as the compiled binary calls it.
const MAIN_PROGRAM = 'import { main } from '
    + `'${import.meta.resolve('../server/boot.ts')}';\n`
    + 'Deno.exit(await main('
    + `new URL('file:///nowhere/site/'), Deno.args));\n`;

// Unit pins stay Postgres-free. Live SHOW runs only
// when FA_POSTGRES_OWNER_URL is set (./test-postgres), and
// the live boot only when FA_POSTGRES_API_URL is set, too.

function fakeClient(
    rows: Record<string, unknown>[],
): {
    readonly sql: SqlClient;
    readonly texts: string[];
} {
    const texts: string[] = [];
    const sql: SqlClient = {
        query: <T>(
            strings: TemplateStringsArray,
            ..._values: unknown[]
        ) => {
            texts.push(strings.join(''));
            return Promise.resolve(rows as T[]);
        },
        begin: async (fn) => fn(sql),
        unsafe: async <T>(query: string) => {
            texts.push(query);
            return [] as T[];
        },
        end: async () => {},
    };
    return { sql, texts };
}

Deno.test('assertUtf8 accepts UTF8', async () => {
    const fake = fakeClient([
        { server_encoding: 'UTF8' },
    ]);
    await assertUtf8(fake.sql);
    assertMatch(
        fake.texts[0] ?? '',
        /SHOW server_encoding/,
    );
});

Deno.test('assertUtf8 rejects SQL_ASCII', async () => {
    const fake = fakeClient([
        { server_encoding: 'SQL_ASCII' },
    ]);
    const error = await assertRejects(
        () => assertUtf8(fake.sql),
    ) as Error;
    assertInstanceOf(error, Error);
    assertStrictEquals(error.message, UTF8_REQUIRED);
});

Deno.test('assertUtf8 rejects a missing encoding row',
async () => {
    const fake = fakeClient([]);
    const error = await assertRejects(
        () => assertUtf8(fake.sql),
    ) as Error;
    assertInstanceOf(error, Error);
    assertStrictEquals(error.message, UTF8_REQUIRED);
});

Deno.test('hasSchemaMarker is the marker row, not tables',
async () => {
    const empty = fakeClient([]);
    assertStrictEquals(await hasSchemaMarker(empty.sql), false);
    const marked = fakeClient([{ only: true }]);
    assertStrictEquals(
        await hasSchemaMarker(marked.sql),
        true,
    );
    assertMatch(
        marked.texts[0] ?? '',
        /FROM schema_marker/,
    );
});

Deno.test('readListenEnv requires the three secrets', () => {
    assertThrows(
        () => readListenEnv((name) => ({
            FA_JWT_HMAC_SIGNING_KEY: 'k',
            FA_PORT: '8080',
        }[name])),
        Error, 'missing required env FA_POSTGRES_URL',
    );
    assertThrows(
        () => readListenEnv((name) => ({
            FA_POSTGRES_URL: 'postgres://x',
            FA_PORT: '8080',
        }[name])),
        Error, 'missing required env FA_JWT_HMAC_SIGNING_KEY',
    );
    assertThrows(
        () => readListenEnv((name) => ({
            FA_POSTGRES_URL: 'postgres://x',
            FA_JWT_HMAC_SIGNING_KEY: 'k',
        }[name])),
        Error, 'missing required env FA_PORT',
    );
    assertThrows(
        () => readListenEnv((name) => ({
            FA_POSTGRES_URL: 'postgres://x',
            FA_JWT_HMAC_SIGNING_KEY: 'k',
            FA_PORT: 'nope',
        }[name])),
        Error, 'FA_PORT must be an integer',
    );
    const env = readListenEnv((name) => ({
        FA_POSTGRES_URL: 'postgres://x',
        FA_JWT_HMAC_SIGNING_KEY: 'k',
        FA_PORT: '8080',
        FA_TRUSTED_PROXY_HOPS: '10.0.0.1',
    }[name]));
    assertStrictEquals(env.port, 8080);
    assertStrictEquals(env.trustedProxyHops, '10.0.0.1');
});

Deno.test('readListenEnv reads by name, never the bag', () => {
    const seen: string[] = [];
    const read = (name: string): string | undefined => {
        seen.push(name);
        return {
            FA_POSTGRES_URL: 'postgres://u@h/d',
            FA_JWT_HMAC_SIGNING_KEY: 'k',
            FA_PORT: '8080',
        }[name];
    };
    const env = readListenEnv(read);
    assertStrictEquals(env.port, 8080);
    assertStrictEquals(env.trustedProxyHops, undefined);
    assertEquals(seen.sort(), [
        'FA_JWT_HMAC_SIGNING_KEY',
        'FA_PORT',
        'FA_POSTGRES_URL',
        'FA_TRUSTED_PROXY_HOPS',
    ]);
});

Deno.test('hasSchemaMarker treats 42P01 as absent',
async () => {
    const err = Object.assign(
        new Error('undefined_table'),
        { code: '42P01' },
    );
    const sql: SqlClient = {
        query: () => Promise.reject(err),
        begin: async (fn) => fn(sql),
        unsafe: async () => [],
        end: async () => {},
    };
    assertStrictEquals(await hasSchemaMarker(sql), false);
});

Deno.test('assertSchemaMarker refuses an empty marker',
async () => {
    const empty = fakeClient([]);
    const error = await assertRejects(
        () => assertSchemaMarker(empty.sql),
    ) as Error;
    assertInstanceOf(error, Error);
    assertStrictEquals(error.message, MISSING_MARKER);
    const marked = fakeClient([{ only: true }]);
    await assertSchemaMarker(marked.sql);
});

Deno.test('assertSchemaMarker re-voices absence',
async () => {
    const empty = fakeClient([]);
    const error = await assertRejects(
        () => assertSchemaMarker(empty.sql),
    ) as Error;
    assertInstanceOf(error, Error);
    assertStrictEquals(error.message, MISSING_MARKER);
    assertStrictEquals(
        MISSING_MARKER,
        'schema_marker absent; seed with ./bin/postgres-seed',
    );
});

Deno.test('bootErrorMessage never echoes a URL', () => {
    assertStrictEquals(
        bootErrorMessage(new Error(
            'connect postgres://user:pw@h/db',
        )),
        'boot failed',
    );
    assertStrictEquals(
        bootErrorMessage(new Error(MISSING_MARKER)),
        MISSING_MARKER,
    );
    assertStrictEquals(
        bootErrorMessage(
            new Error(LEGACY_MESSAGE_TABLES),
        ),
        LEGACY_MESSAGE_TABLES,
    );
});

Deno.test('bootErrorMessage passes the port refusal through',
() => {
    const refusal = 'FA_PORT must be an integer 1-65535';
    assertStrictEquals(
        bootErrorMessage(new Error(refusal)),
        refusal,
    );
});

Deno.test('boot refuses legacy message tables',
async () => {
    const present = fakeClient([
        { rel: 'requests' },
    ]);
    const error = await assertRejects(
        () => assertNoLegacyMessageTables(
            present.sql,
        ),
    ) as Error;
    assertInstanceOf(error, Error);
    assertStrictEquals(error.message, LEGACY_MESSAGE_TABLES);
    const absent = fakeClient([
        { rel: null },
        { rel: null },
    ]);
    await assertNoLegacyMessageTables(
        absent.sql,
    );
});

Deno.test('boot refuses leftover pairs table',
async () => {
    const present = fakeClient([
        { rel: 'pairs' },
    ]);
    const error = await assertRejects(
        () => assertNoLegacyMessageTables(
            present.sql,
        ),
    ) as Error;
    assertInstanceOf(error, Error);
    assertStrictEquals(error.message, LEGACY_MESSAGE_TABLES);
});

Deno.test('boot refuses argv before connecting', async () => {
    const error = await assertRejects(
        () => resolveBuild(
            (name) => ({
                FA_POSTGRES_URL: 'postgres://user:pw@h/db',
                FA_JWT_HMAC_SIGNING_KEY: 'k',
                FA_PORT: '8080',
            }[name]),
            ['--seed-mock-data'],
        ),
    ) as Error;
    assertInstanceOf(error, Error);
    assertStrictEquals(error.message, NO_ARGUMENTS);
    assertStrictEquals(
        bootErrorMessage(new Error(NO_ARGUMENTS)),
        NO_ARGUMENTS,
    );
});

// Port 1 refuses at once, so a boot that reached the
// connection would reject with another error.
Deno.test('boot refuses a worktree that is not FA_GIT_SHA'
    + ' before connecting',
async () => {
    const otherBuildSha = 'fedcba9876543210fedcba9876543210fedcba98';
    const error = await assertRejects(
        () => resolveBuild(
            (name) => ({
                FA_POSTGRES_URL: 'postgres://user:pw@127.0.0.1:1/db',
                FA_JWT_HMAC_SIGNING_KEY: 'k',
                FA_PORT: '8080',
                FA_GIT_SHA: TEST_GIT_SHA,
                FA_GIT_COMMIT_LOG: otherBuildSha + ' 1795240408 Other',
            }[name]),
            [],
        ),
    );
    assertInstanceOf(error, BuildMismatch);
    assertStrictEquals(error.gitSha, TEST_GIT_SHA);
    assertStrictEquals(error.buildSha, otherBuildSha);
});

Deno.test('bootErrorMessage maps seed leftovers to boot failed',
() => {
    assertStrictEquals(
        bootErrorMessage(new Error(
            'database is not empty; refuse to seed',
        )),
        'boot failed',
    );
});

if (OWNER_URL === undefined || OWNER_URL === '') {
    Deno.test(
        'live SHOW skipped without FA_POSTGRES_OWNER_URL',
        { ignore: true }, // FA_POSTGRES_OWNER_URL is unset
        () => {},
    );
} else {
    // A local const keeps its narrowing inside closures;
    // an import does not.
    const ownerUrl = OWNER_URL;
    Deno.test('live SHOW server_encoding is UTF8',
    async () => {
        const sql = connectPostgres(ownerUrl);
        try {
            await assertUtf8(sql);
        } finally {
            await sql.end();
        }
    });
    if (API_URL === undefined || API_URL === '') {
        Deno.test(
            'live boot as api skipped without FA_POSTGRES_API_URL',
            { ignore: true }, // FA_POSTGRES_API_URL is unset
            () => {},
        );
    } else {
        const apiUrl = API_URL;

        function urlWithSearchPath(
            url: string,
            schema: string,
        ): string {
            const parsed = new URL(url);
            parsed.searchParams.set('search_path', schema);
            return parsed.href;
        }

        // A port the kernel just handed out and took back.
        function vacantPort(): number {
            const listener = Deno.listen({
                hostname: '127.0.0.1',
                port: 0,
            });
            const port = listener.addr.port;
            listener.close();
            return port;
        }

        // A fenced schema a bootstrap seed filled, as the
        // api login sees it, for one body; dropped after.
        async function withSeededSchema(
            suffix: string,
            body: (apiSchemaUrl: string) => Promise<void>,
        ): Promise<void> {
            const schema = (
                Deno.env.get('FA_SCHEMA_NAME')
                ?? 'fa_test_' + String(Date.now()) + '_'
                    + String(Deno.pid)
            ) + suffix;
            const owner = connectPostgres(
                urlWithSearchPath(ownerUrl, schema),
            );
            try {
                await createOwnerSchema(owner, schema);
                await seedPostgres(
                    owner,
                    new BackedDbAdapter(
                        new PostgresBackend(owner),
                        async () => {},
                        () => {},
                    ),
                    'bootstrap',
                    {
                        hashPassword: testHashPassword,
                        write: () => {},
                    },
                );
                await body(urlWithSearchPath(apiUrl, schema));
            } finally {
                try {
                    await dropOwnerSchema(owner, schema);
                } finally {
                    await owner.end();
                }
            }
        }

        // Boot's SHOW, to_regclass, and schema_marker reads,
        // and /status's probe, as the api login on a schema a
        // seed filled and fenced.
        Deno.test('live boot as api listens and answers /status',
        async () => {
            await withSeededSchema('_boot', async (postgresUrl) => {
                const env: Record<string, string> = {
                    FA_POSTGRES_URL: postgresUrl,
                    FA_JWT_HMAC_SIGNING_KEY: 'k'.repeat(64),
                    FA_PORT: String(vacantPort()),
                    FA_GIT_SHA: TEST_GIT_SHA,
                };
                const read = (name: string) => env[name];
                const running = await boot(
                    read,
                    '/unused',
                    await resolveBuild(read, [], TEST_COMMIT),
                );
                try {
                    const answer = await fetch(
                        'http://127.0.0.1:' + String(running.port)
                        + '/status',
                        { headers: { accept: 'application/json' } },
                    );
                    const body = await answer.json() as {
                        readonly up: boolean;
                    };
                    assertStrictEquals(answer.status, 200);
                    assertStrictEquals(body.up, true);
                } finally {
                    await running.close();
                }
            });
        });

        // main as the serve verb runs it, in a child, so its
        // stdout is the listening line itself. The log names
        // the build, so the child never reads the worktree.
        Deno.test('the listening line names the build', async () => {
            await withSeededSchema('_listening', async (postgresUrl) => {
                const child = new Deno.Command('deno', {
                    args: [
                        'eval', '--frozen', '--config', 'deno.json',
                        '--allow-env', '--allow-net', '--allow-read',
                        MAIN_PROGRAM,
                    ],
                    signal: AbortSignal.timeout(60_000),
                    clearEnv: true,
                    env: {
                        ...toolchainEnv(),
                        FA_POSTGRES_URL: postgresUrl,
                        FA_JWT_HMAC_SIGNING_KEY: 'k'.repeat(64),
                        FA_PORT: String(vacantPort()),
                        FA_GIT_SHA: TEST_GIT_SHA,
                        FA_GIT_COMMIT_LOG: TEST_GIT_SHA + ' 1795240408',
                    },
                    stdout: 'piped',
                    stderr: 'piped',
                }).spawn();
                const stderr = new Response(child.stderr).text();
                const reader = child.stdout
                    .pipeThrough(new TextDecoderStream())
                    .getReader();
                let stdout = '';
                while (!stdout.includes('\n')) {
                    const chunk = await reader.read();
                    if (chunk.done) break;
                    stdout += chunk.value;
                }
                if (stdout.includes('\n')) child.kill('SIGTERM');
                await reader.cancel();
                const status = await child.status;
                const failure = await stderr;
                assertStrictEquals(status.code, 0, failure);
                const line = JSON.parse(
                    stdout.slice(0, stdout.indexOf('\n')),
                ) as Record<string, unknown>;
                assertStrictEquals(line['message'], 'listening');
                assertStrictEquals(line['gitSha'], TEST_GIT_SHA);
            });
        });
    }
}
