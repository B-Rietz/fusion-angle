import {
    assert,
    assertEquals,
    assertMatch,
    assertStrictEquals,
} from '@std/assert';
import { FA_ROLES } from '../api/schema-postgres.ts';
import {
    ADVISORY_LOCK_FUNCTIONS,
    LARGE_OBJECT_CREATORS,
} from '../server/postgres-holdings.ts';
import { quotedIdentifier } from '../api/backend-postgres.ts';

// The seed's Postgres-free half: the identifier quoting
// its database grants ride on, the roles it creates, and
// the two function lists publicHoldings asks about, which
// must be the ones compose's superuser step revokes.

const SUPERUSER_INIT = 'compose-superuser-init.sql';

// Each REVOKE EXECUTE statement's functions, in file order.
// A statement spans lines, one function to a line, so the
// file splits on `;`, never on line breaks.
function revokedFunctionLists(text: string): string[][] {
    return text.split('\n')
        .filter((line) => !line.startsWith('--'))
        .join('\n')
        .split(';')
        .map((statement) => statement.trim())
        .filter((statement) =>
            statement.startsWith('REVOKE EXECUTE ON FUNCTION'))
        .map((statement) => Array.from(
            statement.matchAll(/\w+\([^)]*\)/g),
            (match) => match[0],
        ));
}

Deno.test('quotedIdentifier wraps a name in double quotes', () => {
    assertStrictEquals(quotedIdentifier('fa_ledger'), '"fa_ledger"');
});

Deno.test('quotedIdentifier doubles an embedded quote', () => {
    assertStrictEquals(quotedIdentifier('a"b'), '"a""b"');
});

Deno.test('each fa_ role is created NOLOGIN by its name', () => {
    assert(FA_ROLES.length > 0);
    for (const role of FA_ROLES) {
        assertMatch(role.create, /^CREATE ROLE fa_\w+ NOLOGIN$/);
        assertStrictEquals(
            role.create,
            'CREATE ROLE ' + role.name + ' NOLOGIN',
        );
    }
});

Deno.test('the advisory-lock functions number 21', () => {
    assertStrictEquals(ADVISORY_LOCK_FUNCTIONS.length, 21);
});

Deno.test('the large-object creators number 5', () => {
    assertStrictEquals(LARGE_OBJECT_CREATORS.length, 5);
});

// publicHoldings binds each list joined by a space, so no
// entry may hold one.
Deno.test('no function list entry holds a space', () => {
    for (
        const entry of [
            ...LARGE_OBJECT_CREATORS,
            ...ADVISORY_LOCK_FUNCTIONS,
        ]
    ) {
        assertStrictEquals(entry.includes(' '), false, entry);
    }
});

Deno.test('the superuser step revokes exactly the two lists',
async () => {
    const text = await Deno.readTextFile(SUPERUSER_INIT);
    assertEquals(revokedFunctionLists(text), [
        [...LARGE_OBJECT_CREATORS],
        [...ADVISORY_LOCK_FUNCTIONS],
    ]);
});
