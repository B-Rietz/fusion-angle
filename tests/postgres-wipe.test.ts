import {
    assertEquals,
    assertNotMatch,
    assertStrictEquals,
} from '@std/assert';
import { POSTGRES_DROP_SCHEMA } from
    '../api/backend-postgres.ts';
import { POSTGRES_OWNER_ROLE } from
    '../api/schema-postgres.ts';
import type { SqlClient } from
    '../api/postgres-client.ts';
import {
    renderWipeStartCommand,
    wipePostgres,
} from '../server/postgres-wipe.ts';

function fakeClient(): {
    readonly sql: SqlClient;
    readonly texts: string[];
    readonly begins: () => number;
} {
    const texts: string[] = [];
    let begins = 0;
    const sql: SqlClient = {
        query: <T>(
            _strings: TemplateStringsArray,
            ..._values: unknown[]
        ) => Promise.resolve([] as T[]),
        begin: async (fn) => {
            begins += 1;
            return fn(sql);
        },
        unsafe: async <T>(query: string) => {
            texts.push(query);
            return [] as T[];
        },
        end: async () => {},
    };
    return { sql, texts, begins: () => begins };
}

// As fa_owner, so the schema it makes anew is fa_owner's,
// and the seed after it can take back what PUBLIC holds.
Deno.test('wipePostgres drops the schema as fa_owner',
async () => {
    const fake = fakeClient();
    await wipePostgres(fake.sql);
    assertStrictEquals(fake.begins(), 1);
    assertEquals(fake.texts, [
        POSTGRES_OWNER_ROLE,
        POSTGRES_DROP_SCHEMA,
    ]);
});

Deno.test('render wipe command names the operator tool',
() => {
    assertStrictEquals(
        renderWipeStartCommand(),
        'env FA_GIT_SHA=$RENDER_GIT_COMMIT'
            + ' ./render-out/fusion-angle wipe',
    );
});

// The wipe drops tables; it mints and verifies nothing, so
// the signing key has no reader in its module graph. The
// wrapper is a compose/render gun; it must not name the
// key. A narrowed allow-env used to fail loud under deno
// run (NotCapable); the same covenant is now absence from
// the wrapper source.
Deno.test('the wipe wrapper runs without the signing key',
() => {
    const src = Deno.readTextFileSync('bin/postgres-wipe');
    assertNotMatch(src, /(FA_)?JWT_HMAC_SIGNING_KEY/);
});
