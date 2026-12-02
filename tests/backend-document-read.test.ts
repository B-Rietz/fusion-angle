import {
    assertEquals,
} from '@std/assert';
import { MemoryStorageBackend }
    from '../api/backend-memory.ts';
import { HistoryEntityStore } from
    '../api/store-history-entity.ts';
import { backendRunner } from '../api/db.ts';
import type { MessagePairEntity } from '../shared/types.ts';
import { placedPair } from './ledger-row.ts';

const IDEAS = '/organizations/AjdvjuECVZEgZoFajaIEkg/ideas/';
const FLOWS = '/organizations/AjdvjuECVZEgZoFajaIEkg/flows/';

const ROWS: MessagePairEntity[] = [
    await placedPair({
        id: 'b',
        path: IDEAS,
        name: 'AjdvjuECVZEgZoFajaIEkg',
        response_at: '2026-01-01T00:00:00.000002Z',
    }),
    await placedPair({
        id: 'a',
        path: IDEAS,
        name: 'AjdvjuECVZEgZoFajaIEkg',
        response_at: '2026-01-01T00:00:00.000001Z',
    }),
    await placedPair({
        id: 'c',
        path: IDEAS,
        name: 'BBjWJsjYIDkTRKIIPrzWRw',
        response_at: '2026-01-01T00:00:00.000001Z',
    }),
    await placedPair({
        id: 'd',
        path: FLOWS,
        name: 'AjdvjuECVZEgZoFajaIEkg',
        response_at: '2026-01-01T00:00:00.000001Z',
    }),
];

Deno.test(
    'getDocumentHistory is path+name, ordered by at,id',
async () => {
    const backend = new MemoryStorageBackend();
    await backend.ensureTable();
    await backend.transaction('readwrite',
        async (tx) => {
            for (const row of ROWS) {
                await tx.append(row);
            }
        },
    );
    const got = await backend.transaction('readonly',
        (tx) => tx.getDocumentHistory(
            IDEAS,
            'AjdvjuECVZEgZoFajaIEkg',
        ),
    );
    assertEquals(
        got.map((row) => row.id),
        ['a', 'b'],
    );
});

Deno.test(
    'getDocumentHistory delegates to Tx.getDocumentHistory',
async () => {
    const backend = new MemoryStorageBackend();
    await backend.ensureTable();
    const store = new HistoryEntityStore(
        'message_pairs',
        backendRunner(backend),
        (body) => body as unknown as Omit<
            MessagePairEntity, 'id'
        >,
    );
    const a = await placedPair({
        id: 'a',
        path: IDEAS,
        name: 'AjdvjuECVZEgZoFajaIEkg',
        response_at: '2026-01-01T00:00:00.000001Z',
    });
    const c = await placedPair({
        id: 'c',
        path: IDEAS,
        name: 'BBjWJsjYIDkTRKIIPrzWRw',
        response_at: '2026-01-01T00:00:00.000001Z',
    });
    await store.append(a.id, a);
    await store.append(c.id, c);
    const got = await store.getDocumentHistory(
        IDEAS, 'AjdvjuECVZEgZoFajaIEkg',
    );
    assertEquals(got.map((row) => row.id), ['a']);
});
