// The nil root, one genesis statement at ensureTable.

import {
    NIL_IDENTIFIER,
    generateIdentifier,
} from '../shared/identifier.ts';
import type { StatementBind }
    from '../shared/ledger-statement.ts';
import { Octets } from
    '../shared/http-message/octets.ts';
import { notifyPayload } from './advisory-lock.ts';
import { RESPONSE_HEADERS } from './response-header-names.ts';

export const DATE_PLACEHOLDER =
    'Thu, 01 Jan 1970 00:00:00 GMT';

// The root's address: its writer and every reader take it
// from here. The root is the nil row at this path and name.
export const ROOT_PATH = '/migrations/';
export const ROOT_NAME = '0000-root';
export const ROOT_ID = NIL_IDENTIFIER;
const ZERO_SHA =
    'e3b0c44298fc1c149afbf4c8996fb924'
    + '27ae41e4649b934ca495991b7852b855';

export function mintRootBind(): StatementBind {
    return rootBind(generateIdentifier());
}

export function rootBind(
    operationId: string,
): StatementBind {
    const wire = 'HTTP/1.1 201 \r\n'
        + 'content-length: 64\r\n'
        + 'date: ' + DATE_PLACEHOLDER + '\r\n'
        + RESPONSE_HEADERS.etag + ': "' + ROOT_ID + '"\r\n'
        + RESPONSE_HEADERS.operationId + ': ' + operationId + '\r\n'
        + '\r\n'
        + ZERO_SHA;
    const mark = '\r\ndate: ';
    const valueAt = wire.indexOf(mark) + mark.length;
    const bytes = Octets.fromLatin1(wire).asBytes();
    const zeros = new Uint8Array(16);
    return {
        id: ROOT_ID,
        operationId,
        path: ROOT_PATH,
        name: ROOT_NAME,
        requesterIdentityId: 'fa_owner',
        method: 'PUT',
        request: new Uint8Array(0),
        requestSalt: zeros,
        requestSecrets: new Uint8Array(0),
        responsePrefix: bytes.slice(0, valueAt),
        responseSuffix: bytes.slice(valueAt + 29),
        responseSalt: zeros.slice(),
        responseSecrets: new Uint8Array(0),
        ifMatch: null,
        notify: notifyPayload({
            kind: 'scoped',
            organizationIds: [],
            identityIds: ['fa_owner'],
        }),
    };
}
