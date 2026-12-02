import { assert, assertStrictEquals } from '@std/assert';
import { MemoryStorageBackend }
    from '../api/backend-memory.ts';
import type { StorageBackend, VisiblePair } from '../api/db.ts';
import { placedPair } from './ledger-row.ts';

// Reads hand out copies, never the buffered or committed
// row objects — the seam's value semantics: Postgres
// materializes a fresh row per read, and the test backend
// must not be weaker. A caller mutating a fetched row can
// never rewrite committed state.

async function seeded(
    backend: StorageBackend,
): Promise<StorageBackend> {
    await backend.ensureTable();
    const row = await placedPair({
        id: 'a',
        path: '/x/',
        name: 'one',
        response_at: '2026-01-01T00:00:00.000001Z',
    });
    await backend.transaction('readwrite',
        tx => tx.append(row),
    );
    return backend;
}

function readBack(
    backend: StorageBackend,
): Promise<VisiblePair | null> {
    return backend.transaction('readonly',
        tx => tx.getById('a'),
    );
}

const TIERS: ReadonlyArray<{
    name: string;
    make: () => StorageBackend;
}> = [
    {
        name: 'memory',
        make: () => new MemoryStorageBackend(),
    },
];

for (const tier of TIERS) {
    Deno.test(
        `${tier.name}: mutating a get() row does not`
            + ' reach committed state',
        async () => {
            const backend = await seeded(tier.make());
            const fetched = await readBack(backend);
            assert(fetched !== null);
            fetched.name = 'mutated';
            const again = await readBack(backend);
            assertStrictEquals(again?.name, 'one');
        },
    );

    Deno.test(
        `${tier.name}: mutating a getAll() row does not`
            + ' reach committed state',
        async () => {
            const backend = await seeded(tier.make());
            const rows = await backend.transaction('readonly',
                tx => tx.getAll(),
            );
            const fetched = rows.find((row) => row.id === 'a');
            assert(fetched !== undefined);
            fetched.name = 'mutated';
            const again = await readBack(backend);
            assertStrictEquals(again?.name, 'one');
        },
    );

    Deno.test(
        `${tier.name}: mutating a getCollectionPairs()`
            + ' row does not reach committed state',
        async () => {
            const backend = await seeded(tier.make());
            const rows = await backend.transaction('readonly',
                tx => tx.getCollectionPairs('/x/'),
            );
            rows[0]!.name = 'mutated';
            const again = await readBack(backend);
            assertStrictEquals(again?.name, 'one');
        },
    );

    Deno.test(
        `${tier.name}: in-tx mutation of a fetched row`
            + ' does not survive the transaction',
        async () => {
            const backend = await seeded(tier.make());
            await backend.transaction('readonly',
                async (tx) => {
                    const row = await tx.getById('a');
                    row!.name = 'mutated';
                },
            );
            const again = await readBack(backend);
            assertStrictEquals(again?.name, 'one');
        },
    );
}
