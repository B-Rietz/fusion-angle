import {
    assertNotMatch,
    assertStrictEquals,
    assertThrows,
} from '@std/assert';
import { loopbackLoginUrl } from './fixtures/postgres-logins.ts';

// The pg files create roles and databases and re-grant
// plpgsql to PUBLIC, so a login URL that names another
// machine is refused before any file connects with it.

const NAME = 'FA_POSTGRES_OWNER_URL';
const SECRET = 'never-reaches-the-refusal';
const REFUSAL = NAME + ' must be a postgres: or postgresql: URL'
    + ' naming a loopback host: 127.0.0.1, [::1], or localhost';

function readOnly(
    url: string | undefined,
): (name: string) => string | undefined {
    return (name) => name === NAME ? url : undefined;
}

Deno.test('an unset or empty login URL passes through', () => {
    assertStrictEquals(
        loopbackLoginUrl(NAME, readOnly(undefined)), undefined,
    );
    assertStrictEquals(loopbackLoginUrl(NAME, readOnly('')), '');
});

Deno.test('a loopback login URL is the URL', () => {
    for (const scheme of ['postgres', 'postgresql']) {
        for (const host of ['127.0.0.1', '[::1]', 'localhost']) {
            const url = `${scheme}://fa_owner_compose:${SECRET}`
                + `@${host}:5432/fa_ledger`;
            assertStrictEquals(
                loopbackLoginUrl(NAME, readOnly(url)), url, url,
            );
        }
    }
});

// The refusal names the variable and the schemes and hosts
// it takes, never the URL, which carries a password.
Deno.test('a login URL off this machine is refused', () => {
    for (const url of [
        `postgres://u:${SECRET}@db.example.com:5432/fa_ledger`,
        `postgres://u:${SECRET}@10.0.0.5:5432/fa_ledger`,
        `postgres://u:${SECRET}@127.0.0.2:5432/fa_ledger`,
        `postgres://u:${SECRET}@LOCALHOST:5432/fa_ledger`,
        // The driver reads ?host= over the URL's host.
        `postgres://u:${SECRET}@127.0.0.1:5432/fa_ledger`
            + '?host=db.example.com',
        // The driver reads no fragment: its host is the
        // one after the last @.
        `postgres://u:${SECRET}@127.0.0.1#@db.example.com`
            + ':5432/fa_ledger',
        // No host: the driver falls back to PGHOST.
        'postgres:///fa_ledger',
        `postgres://u:${SECRET}@127.0.0.1,db.example.com`
            + '/fa_ledger',
        `not a url ${SECRET}`,
    ]) {
        assertRefused(url);
    }
});

// The driver ignores the scheme and takes the host after
// the last @, where a special scheme's URL ends the host
// at a backslash: 127.0.0.1 to the guard, evil.example to
// the driver. Under postgres: and postgresql: the URL's
// host is evil.example too. Only those two schemes pass.
Deno.test('a login URL under another scheme is refused', () => {
    for (const scheme of [
        'postgres', 'postgresql', 'http', 'https', 'ws', 'wss',
        'ftp',
    ]) {
        assertRefused(
            `${scheme}://u:${SECRET}@127.0.0.1\\@evil.example`
                + '/fa_ledger',
        );
    }
    for (const scheme of ['http', 'mysql', 'postgresx', 'file']) {
        assertRefused(
            `${scheme}://u:${SECRET}@127.0.0.1:5432/fa_ledger`,
        );
    }
});

function assertRefused(url: string): void {
    const error = assertThrows(
        () => loopbackLoginUrl(NAME, readOnly(url)),
        Error,
        undefined,
        url.replace(SECRET, '…'),
    );
    assertStrictEquals(error.message, REFUSAL);
    assertNotMatch(error.message, new RegExp(SECRET));
}
