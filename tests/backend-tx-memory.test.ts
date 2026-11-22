import {
    assertRejects,
    assertStrictEquals,
} from '@std/assert';
import { MemoryStorageBackend }
    from '../api/backend-memory.ts';
import { MissingTableError } from '../api/db.ts';
import { SuccessionConflict } from '../api/ledger-statement.ts';
import { rootBind } from '../api/ledger-root.ts';
import type { StatementBind } from
    '../shared/ledger-statement.ts';
import type { MessagePairEntity } from '../shared/types.ts';
import {
    generateIdentifier,
    NIL_IDENTIFIER,
} from '../shared/identifier.ts';
import { placedPair } from './ledger-row.ts';

const AT = '2026-01-01T00:00:00.000001Z';

function pairNamed(
    id: string,
    name: string,
): Promise<MessagePairEntity> {
    return placedPair({ id, path: '/x/', name, response_at: AT });
}

Deno.test(
    'ensureTable creates the nil root',
    async () => {
        const backend = new MemoryStorageBackend();
        await backend.ensureTable();
        const rows = await backend.transaction('readonly',
            tx => tx.getAll(),
        );
        assertStrictEquals(rows.length, 1);
        assertStrictEquals(rows[0]!.id, NIL_IDENTIFIER);
    },
);

// The root is the nil row at its address, as boot's gate
// reads it; another row there is not the root.
Deno.test(
    'ensureTable lands the nil root beside a row at its address',
    async () => {
        const backend = new MemoryStorageBackend();
        const impostor = await placedPair({
            id: generateIdentifier(),
            path: '/migrations/',
            name: '0000-root',
            response_at: AT,
        });
        await backend.seedTransaction(
            tx => tx.append(impostor),
        );
        await backend.ensureTable();
        const rows = await backend.transaction('readonly',
            tx => tx.getAll(),
        );
        assertStrictEquals(
            rows.some((row) => row.id === NIL_IDENTIFIER),
            true,
        );
    },
);

Deno.test(
    'ensureTable leaves an existing table intact',
    async () => {
        const backend = new MemoryStorageBackend();
        await backend.ensureTable();
        const row = await pairNamed('a', 'one');
        await backend.transaction('readwrite',
            tx => tx.append(row),
        );
        await backend.ensureTable();
        const rows = await backend.transaction('readonly',
            tx => tx.getAll(),
        );
        assertStrictEquals(rows.length, 2);
        assertStrictEquals(
            rows.some((row) => row.id === 'a'),
            true,
        );
    },
);

Deno.test(
    'transaction before ensureTable throws',
    async () => {
        const backend = new MemoryStorageBackend();
        await assertRejects(
            () => backend.transaction('readonly',
                tx => tx.getAll(),
            ),
            MissingTableError,
        );
    },
);

Deno.test(
    'a single put in a tx persists and reads back',
    async () => {
        const backend = new MemoryStorageBackend();
        await backend.ensureTable();
        const row = await pairNamed('a', 'seven');
        await backend.transaction('readwrite',
            tx => tx.append(row),
        );
        const got = await backend.transaction('readonly',
            tx => tx.getById('a'),
        );
        assertStrictEquals(got!.name, 'seven');
    },
);

Deno.test(
    'get returns null for an absent row',
    async () => {
        const backend = new MemoryStorageBackend();
        await backend.ensureTable();
        const got = await backend.transaction('readonly',
            tx => tx.getById('nope'),
        );
        assertStrictEquals(got, null);
    },
);

Deno.test(
    'a NULL field rejects the put and rolls back',
    async () => {
        const backend = new MemoryStorageBackend();
        await backend.ensureTable();
        const nulled = {
            ...await pairNamed('a', 'one'),
            response: null,
        } as unknown as MessagePairEntity;
        await assertRejects(
            () => backend.transaction('readwrite',
                tx => tx.append(nulled),
            ),
            Error,
            'NOT NULL',
        );
        const rows = await backend.transaction('readonly',
            tx => tx.getAll(),
        );
        assertStrictEquals(rows.length, 1);
        assertStrictEquals(rows[0]!.id, NIL_IDENTIFIER);
    },
);

Deno.test(
    'a readonly tx rejects a put',
    async () => {
        const backend = new MemoryStorageBackend();
        await backend.ensureTable();
        const row = await pairNamed('a', 'one');
        await assertRejects(
            () => backend.transaction('readonly',
                tx => tx.append(row),
            ),
            Error,
            'readonly',
        );
    },
);

Deno.test(
    'concurrent transactions on one table both persist',
    async () => {
        const backend = new MemoryStorageBackend();
        await backend.ensureTable();
        // The row a writer appends is named by the count it
        // reads, so two unserialized writers collide on r1.
        const byCount = new Map<number, MessagePairEntity>();
        for (const count of [1, 2]) {
            byCount.set(
                count,
                await pairNamed(`r${count}`, String(count)),
            );
        }
        const append = () => backend.transaction('readwrite',
            async (tx) => {
                const rows = await tx.getAll();
                await tx.append(byCount.get(rows.length)!);
            },
        );
        await Promise.all([append(), append()]);
        const rows = await backend.transaction('readonly',
            tx => tx.getAll(),
        );
        assertStrictEquals(rows.length, 3);
    },
);

// A blind first version of one document; each call is a
// row of its own.
function firstVersionBind(): StatementBind {
    return {
        ...rootBind(generateIdentifier()),
        id: generateIdentifier(),
        path: '/succession/',
        name: 'document',
    };
}

// Both statements read the document's heads, find none,
// and await their hashes before either lands. The second
// to land must still see the first's claim, so the claims
// are read after the hashes, not with the heads.
Deno.test(
    'two first versions of one document in a tx: one conflicts',
    async () => {
        const backend = new MemoryStorageBackend();
        await backend.ensureTable();
        const settled = await backend.transaction('readwrite',
            (tx) => Promise.allSettled([
                backend.executeLedger(
                    'blind', [firstVersionBind()], undefined, tx,
                ),
                backend.executeLedger(
                    'blind', [firstVersionBind()], undefined, tx,
                ),
            ]),
        );
        assertStrictEquals(
            settled.filter((result) =>
                result.status === 'fulfilled').length,
            1,
        );
        assertStrictEquals(
            settled.filter((result) =>
                result.status === 'rejected'
                && result.reason instanceof SuccessionConflict,
            ).length,
            1,
        );
    },
);
