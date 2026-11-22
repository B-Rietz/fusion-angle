import {
    assertEquals, assertRejects, assertStrictEquals,
} from '@std/assert';
import { HistoryEntityStore }
    from '../api/store-history-entity.ts';
import { MemoryStorageBackend }
    from '../api/backend-memory.ts';
import { backendRunner } from '../api/db.ts';
import type { MessagePairEntity } from '../shared/types.ts';
import { placedPair } from './ledger-row.ts';

async function primedBackend(): Promise<MemoryStorageBackend> {
    const backend = new MemoryStorageBackend();
    await backend.ensureTable();
    return backend;
}

// The fields a store appends under id 'a': a whole pair
// less its id, which the store takes apart.
async function fieldsNamed(
    name: string,
): Promise<Omit<MessagePairEntity, 'id'>> {
    const { id: _id, ...fields } = await placedPair({
        id: 'a',
        path: '/x/',
        name,
        response_at: '2026-01-01T00:00:00.000001Z',
    });
    return fields;
}

Deno.test('HistoryEntityStore.append invokes the validator',
    async () => {
        const backend = await primedBackend();
        let seen: Record<string, unknown> | null = null;
        const store = new HistoryEntityStore(
            'things', backendRunner(backend),
            (b) => {
                seen = b;
                return b as unknown as Omit<
                    MessagePairEntity, 'id'
                >;
            },
        );
        const fields = await fieldsNamed('seven');
        await store.append('a', fields);
        assertEquals(seen, fields);
    });

Deno.test('HistoryEntityStore.append rethrows validator errors',
    async () => {
        const backend = await primedBackend();
        const store = new HistoryEntityStore(
            'things', backendRunner(backend),
            () => { throw new Error('nope'); },
        );
        const fields = await fieldsNamed('one');
        await assertRejects(
            () => store.append('a', fields),
            Error, 'nope',
        );
    });

Deno.test('HistoryEntityStore.append writes the validator output',
    async () => {
        const backend = await primedBackend();
        const store = new HistoryEntityStore(
            'things', backendRunner(backend),
            (b) => ({
                ...b as unknown as Omit<
                    MessagePairEntity, 'id'
                >,
                name: 'validated',
            }),
        );
        assertStrictEquals(
            await store.append('a', await fieldsNamed('raw')),
            true,
        );
        const fetched = await store.getById('a');
        assertStrictEquals(fetched.name, 'validated');
    });
