import { assertStrictEquals } from '@std/assert';
import {
    MemoryStorageBackend,
} from '../api/backend-memory.ts';
import { backendRunner, ambientRunner } from '../api/db.ts';
import type { MessagePairEntity } from '../shared/types.ts';
import { placedPair } from './ledger-row.ts';

function pairNamed(name: string): Promise<MessagePairEntity> {
    return placedPair({
        id: 'a',
        path: '/x/',
        name,
        response_at: '2026-01-01T00:00:00.000001Z',
    });
}

Deno.test(
    'backendRunner opens a real backend transaction',
    async () => {
        const backend = new MemoryStorageBackend();
        await backend.ensureTable();
        const run = backendRunner(backend);
        const row = await pairNamed('one');
        await run('readwrite',
            tx => tx.append(row),
        );
        const got = await run('readonly',
            tx => tx.getById('a'),
        );
        assertStrictEquals(got!.name, 'one');
    },
);

Deno.test(
    'ambientRunner joins the open tx, ignoring its mode',
    async () => {
        const backend = new MemoryStorageBackend();
        await backend.ensureTable();
        const row = await pairNamed('nine');
        await backend.transaction('readwrite',
            async (outer) => {
                const join = ambientRunner(outer);
                // The declared 'readonly' mode is ignored:
                // the outer tx is readwrite, so the put
                // succeeds against the very same handle.
                await join('readonly',
                    (inner) => {
                        assertStrictEquals(inner, outer);
                        return inner.append(row);
                    },
                );
            },
        );
        const got = await backend.transaction('readonly',
            tx => tx.getById('a'),
        );
        assertStrictEquals(got!.name, 'nine');
    },
);
