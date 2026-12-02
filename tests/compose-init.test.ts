import { assertEquals, assertNotMatch } from '@std/assert';
import {
    ADVISORY_LOCK_FUNCTIONS,
    LARGE_OBJECT_CREATORS,
} from '../server/postgres-holdings.ts';

// The two init files compose's image runs as fa_root, host
// step first. The host step holds what a host without a
// superuser can run once it grants itself fa_owner WITH
// SET TRUE, INHERIT FALSE after creating it and before
// the two ALTERs (spec decision 14); the superuser step holds
// the four revokes such a host records as its seam.
// Neither file carries a password: the owner's comes from
// the environment through psql's \getenv.

const HOST_INIT = 'compose-host-init.sql';
const SUPERUSER_INIT = 'compose-superuser-init.sql';

const HOST_STATEMENTS = [
    '\\getenv owner_pw FA_POSTGRES_OWNER_PASSWORD',
    "SELECT to_regrole('fa_owner') IS NULL AS absent \\gset",
    '\\if :absent',
    'CREATE ROLE fa_owner NOLOGIN CREATEROLE;',
    '\\endif',
    "SELECT to_regrole('fa_owner_compose') IS NULL"
        + ' AS absent \\gset',
    '\\if :absent',
    'CREATE ROLE fa_owner_compose LOGIN'
        + " PASSWORD :'owner_pw' IN ROLE fa_owner;",
    '\\endif',
    'ALTER SCHEMA public OWNER TO fa_owner;',
    'ALTER DATABASE fa_ledger OWNER TO fa_owner;',
];

const SUPERUSER_STATEMENTS = [
    'REVOKE USAGE ON LANGUAGE plpgsql FROM PUBLIC;',
    'GRANT USAGE ON LANGUAGE plpgsql TO fa_owner;',
    'REVOKE EXECUTE ON FUNCTION '
        + LARGE_OBJECT_CREATORS.join(', ')
        + ' FROM PUBLIC;',
    'REVOKE EXECUTE ON FUNCTION '
        + ADVISORY_LOCK_FUNCTIONS.join(', ')
        + ' FROM PUBLIC;',
    'REVOKE SELECT ON ALL TABLES IN SCHEMA pg_catalog'
        + ' FROM PUBLIC;',
    'REVOKE SELECT ON ALL TABLES IN SCHEMA information_schema'
        + ' FROM PUBLIC;',
    'GRANT SELECT ON ALL TABLES IN SCHEMA pg_catalog'
        + ' TO fa_owner;',
    'GRANT SELECT ON ALL TABLES IN SCHEMA information_schema'
        + ' TO fa_owner;',
];

// A file's statements, in order, each on one line: a psql
// meta-command line stands alone; SQL runs to its `;` or
// to the `\gset` that sends it. `--` comments drop out.
function statementsOf(text: string): string[] {
    const statements: string[] = [];
    let current: string[] = [];
    for (const raw of text.split('\n')) {
        const line = raw.replace(/--.*$/, '').trim();
        if (line === '') {
            continue;
        }
        if (current.length === 0 && line.startsWith('\\')) {
            statements.push(line);
            continue;
        }
        current.push(line);
        if (line.endsWith(';') || line.endsWith('\\gset')) {
            statements.push(current.join(' '));
            current = [];
        }
    }
    assertEquals(current, [], 'an unterminated statement');
    return statements;
}

Deno.test('the host init runs the host step', () => {
    assertEquals(
        statementsOf(Deno.readTextFileSync(HOST_INIT)),
        HOST_STATEMENTS,
    );
});

Deno.test('the superuser init runs the four revokes', () => {
    assertEquals(
        statementsOf(Deno.readTextFileSync(SUPERUSER_INIT)),
        SUPERUSER_STATEMENTS,
    );
});

Deno.test('the host init revokes nothing', () => {
    assertNotMatch(
        Deno.readTextFileSync(HOST_INIT), /\bREVOKE\b/i,
    );
});

Deno.test('the superuser init creates no role', () => {
    assertNotMatch(
        Deno.readTextFileSync(SUPERUSER_INIT),
        /\bCREATE\s+ROLE\b/i,
    );
});

Deno.test('neither init file carries a password', () => {
    for (const path of [HOST_INIT, SUPERUSER_INIT]) {
        assertNotMatch(
            Deno.readTextFileSync(path), /PASSWORD\s+'/,
        );
    }
});
