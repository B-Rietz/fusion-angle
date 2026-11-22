import { assert, assertEquals } from '@std/assert';
import { connectPostgres } from
    '../api/postgres-client.ts';
import { probePostgres } from '../api/postgres-probe.ts';
import { OWNER_URL } from './fixtures/postgres-logins.ts';

// Live probes run only when FA_POSTGRES_OWNER_URL is set
// (./bin/test postgres).

// The wait /status gives the API: a cold probe opens its
// connection inside it.
const COLD_PROBE_BUDGET_MS = 500;

if (OWNER_URL === undefined || OWNER_URL === '') {
    Deno.test(
        'live probe skipped without FA_POSTGRES_OWNER_URL',
        { ignore: true }, // FA_POSTGRES_OWNER_URL is unset
        () => {},
    );
} else {
    // A local const keeps its narrowing inside closures;
    // an import does not.
    const ownerUrl = OWNER_URL;
    Deno.test('a live probe is up, cold and warm',
    async () => {
        const sql = connectPostgres(ownerUrl);
        try {
            const coldAt = performance.now();
            assertEquals(await probePostgres(sql), 'up');
            const coldMs = performance.now() - coldAt;
            const warmAt = performance.now();
            assertEquals(await probePostgres(sql), 'up');
            const warmMs = performance.now() - warmAt;
            console.log(JSON.stringify({
                probe: 'postgres',
                coldMs,
                warmMs,
            }));
            assert(
                coldMs < COLD_PROBE_BUDGET_MS,
                'cold probe took ' + String(coldMs) + ' ms',
            );
        } finally {
            await sql.end();
        }
    });
}
