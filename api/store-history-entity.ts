import {
    EntityNotFoundError,
    type CollectionHeadRead,
    type EntityStore as EntityStoreInterface,
    type EntityValidator,
    type TxRunner,
    type VisiblePair,
} from './db.ts';
import type { MessagePairEntity } from '../shared/types.ts';

// History tables hold immutable point-in-time facts. Their
// only valid removal is hard splice (eviction for cap
// enforcement, schema reset, etc.) — never a tombstone.
// A history store never consults a lifecycle log. `#table`
// names the entity for EntityNotFoundError only.
export class HistoryEntityStore
    implements EntityStoreInterface
{
    readonly #table: string;
    readonly #run: TxRunner;
    readonly #validate: EntityValidator;

    constructor(
        table: string,
        run: TxRunner,
        validate: EntityValidator,
    ) {
        this.#table = table;
        this.#run = run;
        this.#validate = validate;
    }

    async getAll(): Promise<VisiblePair[]> {
        return this.#run(
            'readonly',
            tx => tx.getAll(),
        );
    }

    async getCollectionPairs(path: string): Promise<VisiblePair[]> {
        return this.#run(
            'readonly',
            tx => tx.getCollectionPairs(path),
        );
    }

    async getDocumentHistory(
        path: string,
        name: string,
    ): Promise<VisiblePair[]> {
        return this.#run(
            'readonly',
            tx => tx.getDocumentHistory(path, name),
        );
    }

    async getHead(
        path: string,
        name: string,
    ): Promise<{
        readonly id: string;
        readonly method: string;
    } | null> {
        return this.#run(
            'readonly',
            (tx) => tx.getHead(path, name),
        );
    }

    async getHeadPair(
        path: string,
        name: string,
    ): Promise<VisiblePair | null> {
        return this.#run(
            'readonly',
            (tx) => tx.getHeadPair(path, name),
        );
    }

    async getCollectionHeadPairs(path: string): Promise<VisiblePair[]> {
        return this.#run(
            'readonly',
            (tx) => tx.getCollectionHeadPairs(path),
        );
    }

    async getCollectionHeadPairsContaining(
        path: string,
        contains: Readonly<Record<string, string>>,
    ): Promise<VisiblePair[]> {
        return this.#run(
            'readonly',
            (tx) => tx.getCollectionHeadPairsContaining(
                path, contains,
            ),
        );
    }

    async getCollectionHeadPairsBatch(
        reads: readonly CollectionHeadRead[],
    ): Promise<VisiblePair[][]> {
        return this.#run(
            'readonly',
            (tx) => tx.getCollectionHeadPairsBatch(reads),
        );
    }

    async getById(id: string): Promise<VisiblePair> {
        return this.#run(
            'readonly',
            async (tx) => {
                const row = await tx.getById(id);
                if (!row) {
                    throw new EntityNotFoundError(
                        this.#table, id,
                    );
                }
                return row;
            },
        );
    }

    async getCredentialSecrets(
        path: string,
        name: string,
    ): Promise<Uint8Array | null> {
        return this.#run(
            'readonly',
            (tx) => tx.getCredentialSecrets(path, name),
        );
    }

    async append(
        id: string,
        fields: Omit<MessagePairEntity, 'id'>,
    ): Promise<boolean> {
        const { id: _id, ...body } =
            fields as unknown as Record<string, unknown>;
        const written: MessagePairEntity = {
            ...this.#validate(body),
            id,
        };
        return this.#run(
            'readwrite',
            (tx) => tx.append(written),
        );
    }
}
