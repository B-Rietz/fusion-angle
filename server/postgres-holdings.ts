// What PUBLIC still holds that only a superuser can take
// back: the two function lists compose's superuser step
// revokes, and publicHoldings, which seed reports as
// information once it has committed.

import type { SqlClient } from '../api/postgres-client.ts';

// regprocedure text, as Postgres prints `oid::regprocedure`,
// in compose-superuser-init.sql's order. The text holds no
// space, so a space joins a list into one bound parameter.
export const LARGE_OBJECT_CREATORS: readonly string[] = [
    'lo_creat(integer)',
    'lo_create(oid)',
    'lo_from_bytea(oid,bytea)',
    'lo_import(text)',
    'lo_import(text,oid)',
];

export const ADVISORY_LOCK_FUNCTIONS: readonly string[] = [
    'pg_advisory_lock(bigint)',
    'pg_advisory_lock(integer,integer)',
    'pg_advisory_lock_shared(bigint)',
    'pg_advisory_lock_shared(integer,integer)',
    'pg_advisory_unlock(bigint)',
    'pg_advisory_unlock(integer,integer)',
    'pg_advisory_unlock_shared(bigint)',
    'pg_advisory_unlock_shared(integer,integer)',
    'pg_advisory_xact_lock(bigint)',
    'pg_advisory_xact_lock(integer,integer)',
    'pg_advisory_xact_lock_shared(bigint)',
    'pg_advisory_xact_lock_shared(integer,integer)',
    'pg_try_advisory_lock(bigint)',
    'pg_try_advisory_lock(integer,integer)',
    'pg_try_advisory_lock_shared(bigint)',
    'pg_try_advisory_lock_shared(integer,integer)',
    'pg_try_advisory_xact_lock(bigint)',
    'pg_try_advisory_xact_lock(integer,integer)',
    'pg_try_advisory_xact_lock_shared(bigint)',
    'pg_try_advisory_xact_lock_shared(integer,integer)',
    'pg_advisory_unlock_all()',
];

export type PublicHolding =
    | 'plpgsql'
    | 'large-objects'
    | 'advisory-locks'
    | 'catalog';

interface Held {
    readonly held: boolean;
}

async function heldByAny(
    sql: SqlClient,
    functions: readonly string[],
): Promise<boolean> {
    const rows = await sql.query<Held>`
        SELECT bool_or(
            has_function_privilege('public', f, 'EXECUTE')
        ) AS held
        FROM unnest(string_to_array(${functions.join(' ')}, ' '))
            AS f
    `;
    return rows[0]?.held === true;
}

// Which of the four superuser rights PUBLIC still holds, in
// a fixed order, asked of the privilege functions with the
// role `public`.
export async function publicHoldings(
    sql: SqlClient,
): Promise<readonly PublicHolding[]> {
    const plpgsql = await sql.query<Held>`
        SELECT has_language_privilege('public', 'plpgsql', 'USAGE')
            AS held
    `;
    const largeObjects = await heldByAny(
        sql, LARGE_OBJECT_CREATORS,
    );
    const advisoryLocks = await heldByAny(
        sql, ADVISORY_LOCK_FUNCTIONS,
    );
    const catalog = await sql.query<Held>`
        SELECT bool_or(
            has_table_privilege('public', c.oid, 'SELECT')
        ) AS held
        FROM pg_class AS c
        WHERE c.relnamespace IN (
            'pg_catalog'::regnamespace,
            'information_schema'::regnamespace
        )
    `;
    const holdings: readonly [PublicHolding, boolean][] = [
        ['plpgsql', plpgsql[0]?.held === true],
        ['large-objects', largeObjects],
        ['advisory-locks', advisoryLocks],
        ['catalog', catalog[0]?.held === true],
    ];
    return holdings
        .filter(([, held]) => held)
        .map(([holding]) => holding);
}
