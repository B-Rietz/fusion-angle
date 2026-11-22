import { sortFields } from './canonical.ts';
import { TCHAR } from './grammar.ts';

// Six names, and no name on both sides (RFC 9110 §11,
// RFC 6265). The list does not grow with routes. The
// canonical order puts these lines after every other
// field, so a message's hoisted lines are the tail of
// its header block. Each message stores that tail
// beside it, zero bytes when it carried none, and
// putting it back is a splice before the blank line.
export const REQUEST_CREDENTIAL_NAMES = [
    'authorization',
    'proxy-authorization',
    'cookie',
] as const;

export const RESPONSE_CREDENTIAL_NAMES = [
    'set-cookie',
    'authentication-info',
    'proxy-authentication-info',
] as const;

const CRLF = '\r\n';

type FieldLine = {
    readonly name: string;
    readonly value: string;
};

function includesName(
    names: readonly string[],
    name: string,
): boolean {
    for (const candidate of names) {
        if (candidate === name) return true;
    }
    return false;
}

function credentialName(name: string): boolean {
    return includesName(REQUEST_CREDENTIAL_NAMES, name)
        || includesName(RESPONSE_CREDENTIAL_NAMES, name);
}

export function splitCredentials(
    fields: readonly FieldLine[],
): { kept: FieldLine[]; hoisted: FieldLine[] } {
    const kept: FieldLine[] = [];
    const hoisted: FieldLine[] = [];
    for (const field of fields) {
        if (credentialName(field.name)) {
            hoisted.push(field);
        } else {
            kept.push(field);
        }
    }
    return { kept, hoisted };
}

// A stable partition of fields already in name order:
// the credential lines keep their order at the end.
export function credentialsLast(
    fields: readonly FieldLine[],
): FieldLine[] {
    const split = splitCredentials(fields);
    return [...split.kept, ...split.hoisted];
}

function latin1Bytes(text: string): Uint8Array {
    const bytes = new Uint8Array(text.length);
    for (let i = 0; i < text.length; i++) {
        bytes[i] = text.charCodeAt(i) & 0xff;
    }
    return bytes;
}

function latin1Text(bytes: Uint8Array): string {
    let text = '';
    for (const byte of bytes) {
        text += String.fromCharCode(byte);
    }
    return text;
}

function blockText(fields: readonly FieldLine[]): string {
    let text = '';
    for (const field of sortFields(fields)) {
        text += field.name + ': ' + field.value + CRLF;
    }
    return text;
}

export function secretBytes(
    hoisted: readonly FieldLine[],
): Uint8Array {
    for (const field of hoisted) {
        if (!credentialName(field.name)) {
            throw new Error(
                'secret line is not a credential: '
                    + field.name,
            );
        }
    }
    return latin1Bytes(blockText(hoisted));
}

const HEADER_END = CRLF + CRLF;

// Zero or more lines, each `name: value` with one of
// the six names and CRLF-terminated. Line order and
// joining are not checked.
export function isSecretsText(text: string): boolean {
    if (text === '') return true;
    if (!text.endsWith(CRLF)) return false;
    for (const line of text.slice(0, -CRLF.length).split(CRLF)) {
        if (line.includes('\r') || line.includes('\n')) {
            return false;
        }
        const colon = line.indexOf(': ');
        if (colon === -1) return false;
        if (!credentialName(line.slice(0, colon))) return false;
    }
    return true;
}

export function mergeSecret(
    message: string,
    secrets: Uint8Array,
): string {
    const end = message.indexOf(HEADER_END);
    if (end === -1) {
        throw new Error('message has no header block');
    }
    const at = end + CRLF.length;
    return message.slice(0, at)
        + latin1Text(secrets)
        + message.slice(at);
}

// One auth-param as `name="value"` (RFC 9110 §11.2), the
// form of every authentication-info line the server mints.
// A value holding a quote or backslash is refused, never
// escaped.
export function quotedAuthParam(
    name: string,
    value: string,
): string {
    if (value.includes('"') || value.includes('\\')) {
        throw new Error(
            name + ' contains a quote or backslash',
        );
    }
    return name + '="' + value + '"';
}

// A password verifier rides a credential's response secrets
// as `authentication-info: secret="<PHC>"` (spec decision 6),
// beside the code and access-token lines minted the same way.
const VERIFIER_FIELD = 'authentication-info';
const VERIFIER_PARAM = 'secret';

export function verifierLine(phc: string): {
    name: 'authentication-info';
    value: string;
} {
    if (phc === '') throw new Error('verifier is empty');
    return {
        name: VERIFIER_FIELD,
        value: quotedAuthParam(VERIFIER_PARAM, phc),
    };
}

// One `name=value` of an auth-param list (RFC 9110 §11.2),
// the value a token or a quoted-string, then its comma.
const TCHARS = TCHAR + '+';
const AUTH_PARAM = new RegExp(
    '^(' + TCHARS + ')[ \\t]*=[ \\t]*'
        + '(?:"((?:[^"\\\\]|\\\\.)*)"|(' + TCHARS + '))'
        + '[ \\t]*(?:,[ \\t]*|$)',
);

// The named auth-param's value, unquoted; null when the
// list lacks it. A PHC holds commas, so the list is read
// param by param, never split.
function authParamOf(list: string, wanted: string): string | null {
    let rest = list;
    while (rest !== '') {
        const match = AUTH_PARAM.exec(rest);
        if (match === null) {
            throw new Error(
                VERIFIER_FIELD + ' is not an auth-param list',
            );
        }
        if (match[1]!.toLowerCase() === wanted) {
            return match[2] === undefined
                ? match[3]!
                : match[2].replace(/\\(.)/g, '$1');
        }
        rest = rest.slice(match[0].length);
    }
    return null;
}

// The stored secrets as lines, each without its CRLF.
function secretsLines(secrets: Uint8Array): string[] {
    const text = latin1Text(secrets);
    if (!isSecretsText(text)) {
        throw new Error('secrets are not credential lines');
    }
    if (text === '') return [];
    return text.slice(0, -CRLF.length).split(CRLF);
}

// The line's `secret`, when it is an authentication-info
// line that carries one; null otherwise.
function lineVerifier(line: string): string | null {
    const colon = line.indexOf(': ');
    if (line.slice(0, colon) !== VERIFIER_FIELD) return null;
    return authParamOf(line.slice(colon + 2), VERIFIER_PARAM);
}

// The secrets without any verifier line: what an answer may
// carry back to the wire (spec decision 6).
export function withoutVerifier(secrets: Uint8Array): Uint8Array {
    let kept = '';
    for (const line of secretsLines(secrets)) {
        if (lineVerifier(line) === null) kept += line + CRLF;
    }
    return latin1Bytes(kept);
}

// The `secret` of the first authentication-info line; null
// when there is no such line or it holds no secret.
export function verifierOf(secrets: Uint8Array): string | null {
    for (const line of secretsLines(secrets)) {
        const colon = line.indexOf(': ');
        if (line.slice(0, colon) === VERIFIER_FIELD) {
            return authParamOf(line.slice(colon + 2), VERIFIER_PARAM);
        }
    }
    return null;
}
