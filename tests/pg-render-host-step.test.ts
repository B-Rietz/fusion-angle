import {
    assert,
    assertEquals,
    assertRejects,
    assertStrictEquals,
} from '@std/assert';
import { quotedIdentifier } from '../api/backend-postgres.ts';
import {
    connectPostgres,
    type SqlClient,
} from '../api/postgres-client.ts';
import { errorCodeOf } from '../api/errors-postgres.ts';
import {
    errorLineOf,
    hostStepStatements,
    scramVerifier,
} from '../bin/render-host-step.ts';
import { ROOT_URL } from './fixtures/postgres-logins.ts';

// The host step's verifiers, as the test cluster's Postgres
// meets them: a login made with a verifier the program
// computed connects with its password and is refused with
// another. The login connects to the maintenance database,
// whose CONNECT PUBLIC keeps; the seed revoked it on the
// ledger's. And the whole step, run as a login shaped like
// Render's: no superuser, CREATEROLE and CREATEDB, owner of
// its own database and of that database's schema public.
// Skip when FA_POSTGRES_ROOT_URL is unset, so ./bin/test stays
// Postgres-free.

const SALT_BYTES = 16;
const MAINTENANCE_DATABASE = '/postgres';
const BAD_PASSWORD = '28P01';

function randomHex(): string {
    return Array.from(
        crypto.getRandomValues(new Uint8Array(SALT_BYTES)),
        (byte) => byte.toString(16).padStart(2, '0'),
    ).join('');
}

function urlAs(
    url: string,
    login: string,
    password: string,
    database: string,
): string {
    const parsed = new URL(url);
    parsed.username = login;
    parsed.password = password;
    parsed.pathname = database;
    return parsed.href;
}

function maintenanceUrlAs(
    url: string,
    login: string,
    password: string,
): string {
    return urlAs(url, login, password, MAINTENANCE_DATABASE);
}

type CurrentUserRow = { readonly login: string };

// Render's host logins, which the step grants CONNECT.
const HOST_CONNECT_LOGINS = ['datadog', 'primaryuser', 'render_conn'];

// A failed statement, named without its verifier.
const VERIFIER_TEXT = /'SCRAM-SHA-256\$[^']*'/g;

function shownStatement(text: string): string {
    return text.replace(VERIFIER_TEXT, "'<verifier>'");
}

// The statements in one transaction, as the program runs
// them; a failure names its statement and SQLSTATE.
async function runHostStep(
    sql: SqlClient,
    statements: readonly string[],
): Promise<void> {
    await sql.begin(async (tx) => {
        for (const text of statements) {
            try {
                await tx.unsafe(text);
            } catch (error) {
                throw new Error(
                    `${shownStatement(text)}: ${errorCodeOf(error)}`
                        + ` ${error instanceof Error ? error.message : ''}`,
                );
            }
        }
    });
}

async function signsIn(url: string): Promise<string[]> {
    const signedIn = connectPostgres(url);
    try {
        const rows = await signedIn.query<CurrentUserRow>`
            SELECT current_user AS login
        `;
        return rows.map((row) => row.login);
    } finally {
        await signedIn.end();
    }
}

type MembershipRow = {
    readonly role: string;
    readonly member: string;
    readonly grantor: string;
    readonly admin: boolean;
    readonly inherit: boolean;
    readonly set: boolean;
};

function membershipKey(row: MembershipRow): string {
    return [row.member, row.role, row.grantor].join(' ');
}

function sortedMemberships(
    rows: readonly MembershipRow[],
): MembershipRow[] {
    return [...rows].sort((a, b) =>
        membershipKey(a) < membershipKey(b) ? -1 : 1);
}

// Every membership whose member is one of `members`, sorted.
async function membershipsOf(
    sql: SqlClient,
    members: readonly string[],
): Promise<MembershipRow[]> {
    const rows = await sql.query<MembershipRow>`
        SELECT r.rolname AS role, m.rolname AS member,
            g.rolname AS grantor, a.admin_option AS admin,
            a.inherit_option AS inherit, a.set_option AS set
        FROM pg_auth_members a
        JOIN pg_roles r ON r.oid = a.roleid
        JOIN pg_roles m ON m.oid = a.member
        JOIN pg_roles g ON g.oid = a.grantor
    `;
    return sortedMemberships(rows
        .filter((row) => members.includes(row.member))
        .map((row) => ({ ...row })));
}

type OwnerRow = { readonly owner: string };
type AbsentRow = { readonly absent: boolean };
type AclRow = { readonly item: string };

if (ROOT_URL === undefined || ROOT_URL === '') {
    Deno.test(
        'pg-render-host-step skipped without the root URL',
        { ignore: true }, // the root login's URL is unset
        () => {},
    );
} else {
    // A local const keeps its narrowing inside closures.
    const rootUrl = ROOT_URL;

    Deno.test('a host step verifier signs its login in',
    async () => {
        const root = connectPostgres(rootUrl);
        const login = `fa_test_host_step_${Deno.pid}`;
        const password = randomHex();
        const salt = crypto.getRandomValues(new Uint8Array(SALT_BYTES));
        try {
            const verifier = await scramVerifier(password, salt);
            await root.unsafe(
                `CREATE ROLE ${login} LOGIN PASSWORD '${verifier}'`,
            );
            const signedIn = connectPostgres(
                maintenanceUrlAs(rootUrl, login, password),
            );
            try {
                const rows = await signedIn.query<CurrentUserRow>`
                    SELECT current_user AS login
                `;
                assertEquals(rows.map((row) => row.login), [login]);
            } finally {
                await signedIn.end();
            }
            const refused = connectPostgres(
                maintenanceUrlAs(rootUrl, login, randomHex()),
            );
            try {
                const error = await assertRejects(
                    () => refused.query`SELECT 1`,
                );
                assertStrictEquals(errorCodeOf(error), BAD_PASSWORD);
            } finally {
                await refused.end();
            }
        } finally {
            await root.unsafe(`DROP ROLE IF EXISTS ${login}`);
            await root.end();
        }
    });

    // Render's shape: the host login is no superuser, holds
    // CREATEROLE and CREATEDB, owns its database and that
    // database's schema public, and holds ADMIN on fa_owner,
    // as a CREATEROLE creator does (INHERIT and SET false).
    // The test cluster's fa_owner and fa_api stand in for the
    // ones the step would create; its throwaway database
    // keeps PUBLIC's plpgsql, as Render's does.
    Deno.test('the host step lands whole as a non-superuser host',
    async () => {
        const root = connectPostgres(rootUrl);
        const rootLogin = new URL(rootUrl).username;
        const host = `fa_test_host_${Deno.pid}`;
        const ownerLogin = `fa_test_host_owner_${Deno.pid}`;
        const apiLogin = `fa_test_host_api_${Deno.pid}`;
        const database = `fa_test_host_db_${Deno.pid}`;
        const hostPassword = randomHex();
        const ownerPassword = randomHex();
        const apiPassword = randomHex();
        const salt = () =>
            crypto.getRandomValues(new Uint8Array(SALT_BYTES));
        const madeLogins: string[] = [];
        try {
            await root.unsafe(
                `CREATE ROLE ${quotedIdentifier(host)} LOGIN`
                    + ' NOSUPERUSER CREATEROLE CREATEDB PASSWORD'
                    + ` '${await scramVerifier(hostPassword, salt())}'`,
            );
            await root.unsafe(
                `GRANT fa_owner TO ${quotedIdentifier(host)}`
                    + ' WITH ADMIN TRUE, INHERIT FALSE, SET FALSE',
            );
            await root.unsafe(
                `CREATE DATABASE ${quotedIdentifier(database)}`
                    + ` OWNER ${quotedIdentifier(host)}`,
            );
            for (const login of HOST_CONNECT_LOGINS) {
                const rows = await root.query<AbsentRow>`
                    SELECT to_regrole(${login}) IS NULL AS absent
                `;
                if (rows[0]!.absent) {
                    await root.unsafe(
                        `CREATE ROLE ${quotedIdentifier(login)} LOGIN`,
                    );
                    madeLogins.push(login);
                }
            }
            const rootAtDatabase = connectPostgres(
                urlAs(
                    rootUrl,
                    rootLogin,
                    decodeURIComponent(new URL(rootUrl).password),
                    `/${database}`,
                ),
            );
            try {
                await rootAtDatabase.unsafe(
                    'ALTER SCHEMA public OWNER TO '
                        + quotedIdentifier(host),
                );
                const asHost = connectPostgres(
                    urlAs(rootUrl, host, hostPassword, `/${database}`),
                );
                try {
                    await runHostStep(asHost, hostStepStatements({
                        ownerLogin,
                        apiLogin,
                        ownerVerifier: await scramVerifier(
                            ownerPassword,
                            salt(),
                        ),
                        apiVerifier: await scramVerifier(
                            apiPassword,
                            salt(),
                        ),
                        database,
                    }));
                } finally {
                    await asHost.end();
                }
                const schemaOwner = await rootAtDatabase
                    .query<OwnerRow>`
                        SELECT nspowner::regrole::text AS owner
                        FROM pg_namespace WHERE nspname = 'public'
                    `;
                assertEquals(
                    schemaOwner.map((row) => row.owner),
                    ['fa_owner'],
                );
            } finally {
                await rootAtDatabase.end();
            }
            const databaseOwner = await root.query<OwnerRow>`
                SELECT datdba::regrole::text AS owner
                FROM pg_database WHERE datname = ${database}
            `;
            assertEquals(
                databaseOwner.map((row) => row.owner),
                ['fa_owner'],
            );
            const acl = (await root.query<AclRow>`
                SELECT unnest(datacl)::text AS item
                FROM pg_database WHERE datname = ${database}
            `).map((row) => row.item);
            for (const login of HOST_CONNECT_LOGINS) {
                assert(
                    acl.includes(`${login}=c/fa_owner`),
                    `${login} lacks CONNECT: ${acl.join(' ')}`,
                );
            }
            // The host keeps ADMIN only: on fa_owner, the
            // creator's grant; the self-grant stays with every
            // option false; on the owner login it created, the
            // creator's implicit ADMIN.
            assertEquals(
                await membershipsOf(root, [host, ownerLogin, apiLogin]),
                sortedMemberships([
                    {
                        role: 'fa_api', member: apiLogin,
                        grantor: 'fa_owner',
                        admin: false, inherit: true, set: true,
                    },
                    {
                        role: 'fa_owner', member: host,
                        grantor: rootLogin,
                        admin: true, inherit: false, set: false,
                    },
                    {
                        role: 'fa_owner', member: host,
                        grantor: host,
                        admin: false, inherit: false, set: false,
                    },
                    {
                        role: ownerLogin, member: host,
                        grantor: rootLogin,
                        admin: true, inherit: false, set: false,
                    },
                    {
                        role: 'fa_owner', member: ownerLogin,
                        grantor: host,
                        admin: false, inherit: true, set: true,
                    },
                ]),
            );
            assertEquals(
                await signsIn(urlAs(
                    rootUrl, ownerLogin, ownerPassword, `/${database}`,
                )),
                [ownerLogin],
            );
            assertEquals(
                await signsIn(urlAs(
                    rootUrl, apiLogin, apiPassword, `/${database}`,
                )),
                [apiLogin],
            );
        } finally {
            await root.unsafe(
                `DROP DATABASE IF EXISTS ${quotedIdentifier(database)}`
                    + ' WITH (FORCE)',
            );
            for (const login of [ownerLogin, apiLogin, host]) {
                await root.unsafe(
                    `DROP ROLE IF EXISTS ${quotedIdentifier(login)}`,
                );
            }
            for (const login of madeLogins) {
                await root.unsafe(
                    `DROP ROLE IF EXISTS ${quotedIdentifier(login)}`,
                );
            }
            await root.end();
        }
    });

    Deno.test('a server error prints its SQLSTATE and message',
    async () => {
        const root = connectPostgres(rootUrl);
        try {
            const error = await assertRejects(
                () => root.query`SELECT 1 / 0`,
            );
            assertEquals(errorLineOf('connect', error), {
                level: 'error',
                step: 'connect',
                code: '22012',
                message: 'division by zero',
            });
        } finally {
            await root.end();
        }
    });
}
