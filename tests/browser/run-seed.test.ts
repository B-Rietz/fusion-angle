import { assertEquals } from '@std/assert';
import {
    RUN_SEED_ENV,
    startOrigin,
    storedRowsOf,
} from './fixtures.ts';
import { TEST_COMMIT } from '../fixtures/running-commit.ts';

// ./test-browser names the run's one seed; a file run
// alone with deno test has none and seeds its own.
const RUN_SEED = Deno.env.get(RUN_SEED_ENV);

// Every seed mints its own ids, times, and passwords, so
// an origin that serves the run seed's rows and sign-ins
// was built from that file, not from a seed of its own.
Deno.test({
    name: 'an origin serves the run seed\'s rows and sign-ins',
    ignore: RUN_SEED === undefined,
    fn: async () => {
        const landed = JSON.parse(
            await Deno.readTextFile(RUN_SEED!),
        ) as {
            readonly rows: unknown;
            readonly credentials: unknown;
        };
        const origin = await startOrigin({ commit: TEST_COMMIT });
        try {
            assertEquals(
                await storedRowsOf(origin.db.backend),
                landed.rows,
            );
            assertEquals(origin.credentials, landed.credentials);
        } finally {
            await origin.close();
        }
    },
});
