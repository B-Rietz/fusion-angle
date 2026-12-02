// The URLs of the three logins compose runs, as
// ./bin/test postgres mints them: root, the image's superuser;
// owner, an fa_owner member; api, an fa_api member. Outside
// ./bin/test postgres each is unset, and a Postgres test file
// whose login is absent ignores itself. Each must be a
// postgres: or postgresql: URL naming a loopback host.

import {
    ownerTransaction,
    postFence,
    quotedIdentifier,
} from '../../api/backend-postgres.ts';
import type { SqlClient } from '../../api/postgres-client.ts';
import { POSTGRES_SCHEMA } from '../../api/schema-postgres.ts';

type EnvReader = (name: string) => string | undefined;

// This machine's loopback, exactly as the URL spells it.
// ./bin/test postgres mints 127.0.0.1; the pg files create
// roles and databases, so no other host may be named.
const LOOPBACK_HOSTS: ReadonlySet<string> = new Set([
    '127.0.0.1', '[::1]', 'localhost',
]);

// The schemes postgres.js names. Under any other the URL
// may read a host the driver does not: a special scheme
// ends the host at a backslash, the driver at the last @.
const POSTGRES_PROTOCOLS: ReadonlySet<string> = new Set([
    'postgres:', 'postgresql:',
]);

// A login URL the env names, refused before any file
// connects with it unless the driver would reach a
// loopback host: postgres.js reads ?host= over the URL's
// host and ignores a fragment, so either is refused. The
// refusal names the variable, never the URL, which
// carries a password.
export function loopbackLoginUrl(
    name: string,
    read: EnvReader,
): string | undefined {
    const url = read(name);
    if (url === undefined || url === '') {
        return url;
    }
    if (!namesLoopback(url)) {
        throw new Error(
            name + ' must be a postgres: or postgresql: URL'
            + ' naming a loopback host:'
            + ' 127.0.0.1, [::1], or localhost',
        );
    }
    return url;
}

function namesLoopback(url: string): boolean {
    if (url.includes('#') || !URL.canParse(url)) {
        return false;
    }
    const parsed = new URL(url);
    return POSTGRES_PROTOCOLS.has(parsed.protocol)
        && LOOPBACK_HOSTS.has(parsed.hostname)
        && !parsed.searchParams.has('host');
}

const fromEnv: EnvReader = (name) => Deno.env.get(name);

export const ROOT_URL = loopbackLoginUrl(
    'FA_POSTGRES_ROOT_URL', fromEnv,
);
export const OWNER_URL = loopbackLoginUrl(
    'FA_POSTGRES_OWNER_URL', fromEnv,
);
export const API_URL = loopbackLoginUrl(
    'FA_POSTGRES_API_URL', fromEnv,
);

// A test file's own empty schema, made by fa_owner, which
// fa_api may use: what a seed then fills and fences, as it
// does public.
export async function createOwnerSchema(
    owner: SqlClient,
    schema: string,
): Promise<void> {
    const quoted = quotedIdentifier(schema);
    await ownerTransaction(owner, async (tx) => {
        await tx.unsafe('CREATE SCHEMA ' + quoted);
        await tx.unsafe(
            'GRANT USAGE ON SCHEMA ' + quoted + ' TO fa_api',
        );
    });
}

// A test file's own schema, made by fa_owner, holding the
// table and its functions behind the fence, so the owner
// transactions that later create inside it may, and fa_api
// reads it as it reads public.
export async function createFencedSchema(
    owner: SqlClient,
    schema: string,
): Promise<void> {
    const quoted = quotedIdentifier(schema);
    await ownerTransaction(owner, async (tx) => {
        await tx.unsafe('CREATE SCHEMA ' + quoted);
        await tx.unsafe('SET LOCAL search_path TO ' + quoted);
        await tx.unsafe(
            'GRANT USAGE ON SCHEMA ' + quoted + ' TO fa_api',
        );
        await tx.unsafe(POSTGRES_SCHEMA);
        await postFence(tx);
    });
}

export async function dropOwnerSchema(
    owner: SqlClient,
    schema: string,
): Promise<void> {
    await ownerTransaction(owner, (tx) => tx.unsafe(
        'DROP SCHEMA IF EXISTS ' + quotedIdentifier(schema)
        + ' CASCADE',
    ));
}
