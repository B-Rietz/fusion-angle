import {
    assertEquals,
    assertMatch,
    assertNotStrictEquals,
    assertStrictEquals,
    assertStringIncludes,
} from '@std/assert';
import { join } from '@std/path';

// The suite's --allow-run names sh and not bash, so the
// library must parse under POSIX sh.
const MINT = '. ./bin/compose-lib && mint_compose_env 8080 && env';

// An openssl that prints its Nth call's number, zero-padded
// to the hex length asked for: two calls never print the
// same secret, so one value minted twice shows as equal.
function opensslStub(counter: string): string {
    return '#!/bin/sh\n'
        + `n=$(($(cat "${counter}") + 1))\n`
        + `echo "$n" > "${counter}"\n`
        + 'printf "%0$(($3 * 2))d\\n" "$n"\n';
}

async function mintedEnvironment(): Promise<Map<string, string>> {
    const dir = await Deno.makeTempDir({
        prefix: 'fa-compose-lib-',
    });
    try {
        const counter = join(dir, 'count');
        await Deno.writeTextFile(counter, '0\n');
        await Deno.writeTextFile(
            join(dir, 'openssl'), opensslStub(counter),
            { mode: 0o755 },
        );
        const output = await new Deno.Command('sh', {
            args: ['-c', MINT],
            clearEnv: true,
            env: {
                PATH: `${dir}:${Deno.env.get('PATH') ?? ''}`,
                HOME: dir,
            },
            stdout: 'piped',
            stderr: 'piped',
        }).output();
        const decoder = new TextDecoder();
        assertStrictEquals(
            output.code, 0, decoder.decode(output.stderr),
        );
        return new Map(
            decoder.decode(output.stdout).trimEnd().split('\n')
                .map((line) => {
                    const at = line.indexOf('=');
                    return [line.slice(0, at), line.slice(at + 1)];
                }),
        );
    } finally {
        await Deno.remove(dir, { recursive: true });
    }
}

const LOGINS = [
    { login: 'fa_owner_compose', name: 'OWNER' },
    { login: 'fa_api_compose', name: 'API' },
];

Deno.test('mint_compose_env mints a password per login',
async () => {
    const env = await mintedEnvironment();
    const passwords = [{ name: 'ROOT' }, ...LOGINS].map(({ name }) =>
        env.get(`FA_POSTGRES_${name}_PASSWORD`) ?? '');
    for (const password of passwords) {
        assertMatch(password, /^[0-9a-f]{32}$/);
    }
    assertStrictEquals(new Set(passwords).size, 3);
});

Deno.test('mint_compose_env names each login in its URL',
async () => {
    const env = await mintedEnvironment();
    for (const { login, name } of LOGINS) {
        const password = env.get(`FA_POSTGRES_${name}_PASSWORD`);
        assertNotStrictEquals(password, undefined);
        assertStrictEquals(
            env.get(`FA_POSTGRES_${name}_URL`),
            `postgres://${login}:${password}`
                + '@127.0.0.1:5432/fa_ledger',
        );
    }
});

// Each child is handed the URL it needs; none inherits one,
// and the root's URL stays with ./bin/test postgres.
Deno.test('mint_compose_env exports no inheritable URL',
async () => {
    const env = await mintedEnvironment();
    assertEquals(env.get('FA_POSTGRES_URL'), undefined);
    assertEquals(env.get('FA_POSTGRES_ROOT_URL'), undefined);
});

// A docker that records its argv and stdin, so the login's
// command and heredoc are read without a database.
Deno.test('compose_api_login pipes a password-free heredoc',
async () => {
    const dir = await Deno.makeTempDir({
        prefix: 'fa-compose-lib-',
    });
    try {
        const argv = join(dir, 'argv');
        const stdin = join(dir, 'stdin');
        await Deno.writeTextFile(
            join(dir, 'docker'),
            '#!/bin/sh\n'
                + `echo "$@" > "${argv}"\n`
                + `cat > "${stdin}"\n`,
            { mode: 0o755 },
        );
        const secret = 'api-secret-value';
        const output = await new Deno.Command('sh', {
            args: [
                '-c',
                '. ./bin/compose-lib && compose_api_login',
            ],
            clearEnv: true,
            env: {
                PATH: `${dir}:${Deno.env.get('PATH') ?? ''}`,
                HOME: dir,
                FA_POSTGRES_API_PASSWORD: secret,
            },
            stdout: 'piped',
            stderr: 'piped',
        }).output();
        assertStrictEquals(
            output.code, 0,
            new TextDecoder().decode(output.stderr),
        );
        assertStrictEquals(
            (await Deno.readTextFile(argv)).trim(),
            'compose exec -T -e FA_POSTGRES_API_PASSWORD '
                + 'postgres psql -v ON_ERROR_STOP=1 '
                + '-U fa_owner_compose -d fa_ledger',
        );
        const sql = await Deno.readTextFile(stdin);
        assertStringIncludes(
            sql, '\\getenv api_pw FA_POSTGRES_API_PASSWORD',
        );
        assertStringIncludes(sql, 'IN ROLE fa_api');
        assertEquals(sql.includes(secret), false);
    } finally {
        await Deno.remove(dir, { recursive: true });
    }
});
