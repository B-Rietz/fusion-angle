import { assert, assertEquals, assertNotMatch } from '@std/assert';

const COMPOSE = Deno.readTextFileSync('compose.yaml');

// YAML's escaped line break inside a double-quoted scalar:
// the break and the next line's indent are not content.
function unfolded(text: string): string {
    return text.replace(/\\\n\s*/g, '');
}

// A service's lines, trimmed, from its key one indent
// under `services:` to the next such key.
function serviceLines(service: string): string[] {
    const lines = COMPOSE.split('\n');
    const start = lines.indexOf(`    ${service}:`);
    assert(start !== -1, `no ${service} service`);
    const rest = lines.slice(start + 1);
    const end = rest.findIndex((line) => /^ {0,4}\S/.test(line));
    return (end === -1 ? rest : rest.slice(0, end))
        .map((line) => line.trim());
}

// Where `run` first appears as consecutive lines, or -1.
function runAt(lines: readonly string[], run: string[]): number {
    return lines.findIndex((_, at) =>
        run.every((line, offset) => lines[at + offset] === line));
}

// The double-quoted scalar each `&anchor` names, unfolded.
function anchoredScalars(): Map<string, string> {
    const scalars = new Map<string, string>();
    for (const match of COMPOSE.matchAll(
        /&([\w-]+)\n\s+"((?:[^"\\]|\\\n)*)"/g,
    )) {
        scalars.set(match[1]!, unfolded(match[2]!));
    }
    return scalars;
}

// The FA_POSTGRES_URL a service's process reads.
function postgresUrlOf(service: string): string {
    const key = 'FA_POSTGRES_URL: ';
    const value = serviceLines(service)
        .find((line) => line.startsWith(key))
        ?.slice(key.length);
    assert(value !== undefined, `${service} reads no URL`);
    return value.startsWith('*')
        ? anchoredScalars().get(value.slice(1)) ?? ''
        : value;
}

const OWNER_URL = 'postgres://fa_owner_compose:'
    + '${FA_POSTGRES_OWNER_PASSWORD:?required}@postgres/fa_ledger';
const API_URL = 'postgres://fa_api_compose:'
    + '${FA_POSTGRES_API_PASSWORD:?required}@postgres/fa_ledger';

Deno.test(
    'compose server healthcheck fetches /status',
    async () => {
        const text = await Deno.readTextFile(
            'compose.yaml',
        );
        assertEquals(
            text.includes(
                "Deno.env.get('FA_PORT') + '/status'",
            ),
            true,
        );
    },
);

Deno.test('compose postgres boots fa_root on fa_ledger', () => {
    const postgres = serviceLines('postgres');
    for (const line of [
        'POSTGRES_USER: fa_root',
        'POSTGRES_DB: fa_ledger',
        'POSTGRES_PASSWORD: ${FA_POSTGRES_ROOT_PASSWORD:?required}',
    ]) {
        assert(postgres.includes(line), line);
    }
});

Deno.test('compose postgres passes the owner password on',
() => {
    assert(
        serviceLines('postgres')
            .includes('FA_POSTGRES_OWNER_PASSWORD:'),
    );
});

Deno.test('compose postgres runs host init, then superuser',
() => {
    const postgres = serviceLines('postgres');
    const mount = (source: string, target: string): number =>
        runAt(postgres, [
            '- type: bind',
            `source: ./${source}`,
            `target: /docker-entrypoint-initdb.d/${target}`,
            'read_only: true',
        ]);
    const host = mount(
        'compose-host-init.sql', '10-fa-host-init.sql',
    );
    const superuser = mount(
        'compose-superuser-init.sql',
        '20-fa-superuser-init.sql',
    );
    assert(host !== -1, 'no host init mount');
    assert(superuser !== -1, 'no superuser init mount');
    assert(host < superuser, 'superuser init mounts first');
});

Deno.test('compose postgres is ready as fa_root on fa_ledger',
() => {
    const postgres = serviceLines('postgres');
    const ready = runAt(postgres, ['- pg_isready']);
    const login = runAt(postgres, [
        '- -U', '- fa_root', '- -d', '- fa_ledger',
    ]);
    assert(ready !== -1, 'no pg_isready');
    assert(login > ready, 'pg_isready names no login');
});

Deno.test('compose serves as the api login', () => {
    assertEquals(postgresUrlOf('server'), API_URL);
});

Deno.test('compose seeds and wipes as the owner', () => {
    for (const service of ['seed', 'wipe']) {
        assertEquals(postgresUrlOf(service), OWNER_URL, service);
    }
});

Deno.test('compose runs no migrate service', () => {
    assertNotMatch(COMPOSE, /^ {4}migrate:/m);
});

Deno.test('compose names fa_root in no URL', () => {
    assert(!/postgres:\/\/fa_root[:@]/.test(unfolded(COMPOSE)));
});
