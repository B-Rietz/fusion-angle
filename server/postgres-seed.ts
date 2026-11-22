// Operator seed verb. Serve has no DDL; genesis
// lives outside HTTP so credentials print once
// on an empty database only. Once the seed has
// committed, it names, as information, the
// rights only a superuser can take back that
// PUBLIC still holds.

import { BackedDbAdapter } from '../api/db-backed.ts';
import { PostgresBackend } from
    '../api/backend-postgres.ts';
import {
    connectPostgres,
    type SqlClient,
} from '../api/postgres-client.ts';
import {
    POOL_ACQUIRE_TIMEOUT_MS,
    STATEMENT_TIMEOUT_MS,
    assertNoLegacyMessageTables,
    assertUtf8,
    requiredEnvBy,
} from './postgres-gate.ts';
import {
    parseSeedArgv,
    seedErrorMessage,
    seedPostgres,
    serialPasswordHasher,
} from './seed.ts';
import {
    setPasswordHasher,
    setScryptDerive,
} from '../shared/password-hash.ts';
import {
    scryptHash,
    scryptDerive,
} from './scrypt-hash.ts';
import { logStampUtc } from './log-stamp.ts';
import {
    type PublicHolding,
    publicHoldings,
} from './postgres-holdings.ts';

const enc = new TextEncoder();

const USAGE =
    'Usage: postgres-seed --bootstrap|--mock-data\n';

// The seed has committed; only the information after it
// failed.
export const SEED_HOLDINGS_FAILED =
    'seeded; the public holdings report failed';

function faultCode(
    error: unknown,
): string | undefined {
    if (error === null
        || typeof error !== 'object') {
        return undefined;
    }
    const code = (error as { code?: unknown }).code;
    return typeof code === 'string' ? code : undefined;
}

export async function seedMain(
    args: readonly string[],
): Promise<number> {
    try {
        const parsed = parseSeedArgv(args);
        if (parsed.kind === 'help') {
            Deno.stdout.writeSync(enc.encode(USAGE));
            return 0;
        }
        if (parsed.kind === 'error') {
            Deno.stderr.writeSync(enc.encode(
                parsed.message + '\n' + USAGE,
            ));
            return 1;
        }
        setPasswordHasher(scryptHash);
        setScryptDerive(scryptDerive);
        const postgresUrl = requiredEnvBy(
            'FA_POSTGRES_URL',
            (name) => Deno.env.get(name),
        );
        const sql: SqlClient = connectPostgres(
            postgresUrl,
            {
                statementTimeoutMs: STATEMENT_TIMEOUT_MS,
                acquireTimeoutMs: POOL_ACQUIRE_TIMEOUT_MS,
            },
        );
        try {
            await assertUtf8(sql);
            await assertNoLegacyMessageTables(sql);
            const adapter = new BackedDbAdapter(
                new PostgresBackend(sql),
                async () => {},
                () => {},
            );
            await seedPostgres(
                sql, adapter, parsed.mode, {
                    hashPassword: serialPasswordHasher(),
                    write: (chunk) => {
                        Deno.stdout.writeSync(
                            enc.encode(chunk),
                        );
                    },
                },
            );
            Deno.stderr.writeSync(enc.encode(
                JSON.stringify({
                    at: logStampUtc(),
                    level: 'info',
                    message: 'seeded',
                    mode: parsed.mode,
                }) + '\n',
            ));
            let holdings: readonly PublicHolding[];
            try {
                holdings = await publicHoldings(sql);
            } catch (error: unknown) {
                const rec: {
                    at: string;
                    level: string;
                    message: string;
                    code?: string;
                } = {
                    at: logStampUtc(),
                    level: 'warn',
                    message: SEED_HOLDINGS_FAILED,
                };
                const code = faultCode(error);
                if (code !== undefined) rec.code = code;
                Deno.stderr.writeSync(enc.encode(
                    JSON.stringify(rec) + '\n',
                ));
                return 0;
            }
            for (const holding of holdings) {
                Deno.stderr.writeSync(enc.encode(
                    JSON.stringify({
                        at: logStampUtc(),
                        level: 'info',
                        message: 'public holds',
                        holding,
                    }) + '\n',
                ));
            }
        } finally {
            await sql.end();
        }
        return 0;
    } catch (error: unknown) {
        const message = seedErrorMessage(error);
        const rec: {
            at: string;
            level: string;
            message: string;
            code?: string;
        } = {
            at: logStampUtc(),
            level: 'error',
            message,
        };
        const code = faultCode(error);
        if (message === 'seed failed'
            && code !== undefined) {
            rec.code = code;
        }
        Deno.stderr.writeSync(enc.encode(
            JSON.stringify(rec) + '\n',
        ));
        return 1;
    }
}

if (import.meta.main) {
    Deno.exit(await seedMain(Deno.args));
}
