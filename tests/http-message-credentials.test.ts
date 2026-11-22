import { assertEquals, assertStrictEquals, assertThrows } from
    '@std/assert';
import {
    secretBytes,
    verifierLine,
    verifierOf,
    withoutVerifier,
} from '../shared/http-message/credentials.ts';
import { Octets } from '../shared/http-message/octets.ts';

// Spec decision 6: a password verifier rides a credential's
// response secrets as `authentication-info: secret="<PHC>"`.

const PHC = '$scrypt$ln=17,r=8,p=1$c2FsdA$aGFzaA';

function bytesOf(text: string): Uint8Array {
    return Octets.fromLatin1(text).asBytes();
}

Deno.test('a verifier line quotes the PHC as secret', () => {
    assertEquals(verifierLine(PHC), {
        name: 'authentication-info',
        value: 'secret="' + PHC + '"',
    });
});

Deno.test('a verifier line round-trips to its PHC', () => {
    assertStrictEquals(
        verifierOf(secretBytes([verifierLine(PHC)])), PHC,
    );
});

Deno.test('secrets with no authentication-info hold none', () => {
    assertStrictEquals(
        verifierOf(bytesOf('set-cookie: a=1\r\n')), null,
    );
});

Deno.test('an authentication-info with no secret holds none', () => {
    assertStrictEquals(
        verifierOf(bytesOf('authentication-info: code="x"\r\n')),
        null,
    );
});

// Stored secrets that are not credential lines, or a
// verifier line whose params do not parse, are refused,
// never read as no verifier.
Deno.test('verifierOf refuses a malformed auth-param list', () => {
    assertThrows(
        () => verifierOf(bytesOf('authentication-info: secret\r\n')),
        Error,
        'authentication-info is not an auth-param list',
    );
});

Deno.test('verifierOf refuses bytes that are not secrets', () => {
    assertThrows(
        () => verifierOf(bytesOf('not a credential line')),
        Error,
        'secrets are not credential lines',
    );
});

// Each refusal names what it refused, so a stub's throw is
// not mistaken for it.
const QUOTE_REFUSAL = 'secret contains a quote or backslash';
const EMPTY_REFUSAL = 'verifier is empty';

Deno.test('a verifier line refuses a quote', () => {
    assertThrows(() => verifierLine('a"b'), Error, QUOTE_REFUSAL);
});

Deno.test('a verifier line refuses a backslash or nothing', () => {
    assertThrows(() => verifierLine('a\\b'), Error, QUOTE_REFUSAL);
    assertThrows(() => verifierLine(''), Error, EMPTY_REFUSAL);
});

// An answer never carries a verifier: the line leaves, and
// every other secrets line stays in order.

const CODE_LINE = 'authentication-info: code="c0de"\r\n';
const COOKIE_LINE = 'set-cookie: refresh_token=r; HttpOnly\r\n';
const VERIFIER_LINE = 'authentication-info: secret="' + PHC + '"\r\n';

function textOf(bytes: Uint8Array): string {
    return Octets.fromBytes(bytes).toLatin1();
}

Deno.test('withoutVerifier drops the verifier line', () => {
    assertStrictEquals(
        textOf(withoutVerifier(bytesOf(
            CODE_LINE + VERIFIER_LINE + COOKIE_LINE,
        ))),
        CODE_LINE + COOKIE_LINE,
    );
});

Deno.test('withoutVerifier keeps lines with no secret', () => {
    assertStrictEquals(
        textOf(withoutVerifier(bytesOf(CODE_LINE + COOKIE_LINE))),
        CODE_LINE + COOKIE_LINE,
    );
});

Deno.test('withoutVerifier of no secrets is none', () => {
    assertStrictEquals(textOf(withoutVerifier(bytesOf(''))), '');
});
