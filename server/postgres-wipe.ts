// Operator wipe verb. A drop that does not seed,
// so genesis cannot ride the plane's removal.

import {
    ownerTransaction,
    POSTGRES_DROP_SCHEMA,
} from '../api/backend-postgres.ts';
import {
    connectPostgres,
    type SqlClient,
} from '../api/postgres-client.ts';
import {
    POOL_ACQUIRE_TIMEOUT_MS,
    STATEMENT_TIMEOUT_MS,
    requiredEnvBy,
    safeErrorMessage,
} from './postgres-gate.ts';
import { logStampUtc } from './log-stamp.ts';
import { errorCodeOf } from '../api/errors-postgres.ts';
import {
    BUILD_MISMATCH,
    MALFORMED_GIT_SHA,
    MISSING_GIT_SHA,
    type BuildFields,
    buildMismatchFields,
    readGitSha,
    resolveRunningCommit,
} from './git-sha.ts';
import type { RunningCommit } from '../shared/system-status.ts';

const enc = new TextEncoder();

const USAGE =
    'Usage: postgres-wipe [--print-start-command]\n';
const PRINT_START = '--print-start-command';
const WIPE_FAILED = 'wipe failed';

// As fa_owner, so fa_owner owns the schema made anew and
// the next seed can take back what PUBLIC holds on it.
export async function wipePostgres(
    sql: SqlClient,
): Promise<void> {
    await ownerTransaction(
        sql, (tx) => tx.unsafe(POSTGRES_DROP_SCHEMA),
    );
}

// bin/postgres-lib's owner start command for the wipe; the
// `$` is Render's to expand in the job.
export function renderWipeStartCommand(): string {
    return 'env FA_GIT_SHA=$RENDER_GIT_COMMIT'
        + ' ./render-out/fusion-angle wipe';
}

const SAFE_WIPE_MESSAGES: ReadonlySet<string> = new Set([
    MISSING_GIT_SHA,
    MALFORMED_GIT_SHA,
    BUILD_MISMATCH,
]);

export function wipeErrorMessage(
    error: unknown,
): string {
    return safeErrorMessage(
        error,
        SAFE_WIPE_MESSAGES,
        WIPE_FAILED,
    );
}

export async function wipeMain(
    args: readonly string[],
    commit?: RunningCommit,
): Promise<number> {
    try {
        if (args.includes('--help')
            || args.includes('-h')) {
            Deno.stdout.writeSync(enc.encode(USAGE));
            return 0;
        }
        if (args.includes(PRINT_START)) {
            Deno.stdout.writeSync(enc.encode(
                renderWipeStartCommand(),
            ));
            return 0;
        }
        const build = resolveRunningCommit(
            readGitSha((name) => Deno.env.get(name)),
            commit,
        );
        return await runWipe(build);
    } catch (error: unknown) {
        writeWipeFailure(error, buildMismatchFields(error));
        return 1;
    }
}

// Every line from here on names the build.
async function runWipe(build: RunningCommit): Promise<number> {
    try {
        const postgresUrl = requiredEnvBy(
            'FA_POSTGRES_OWNER_URL',
            (name) => Deno.env.get(name),
        );
        const sql = connectPostgres(
            postgresUrl,
            {
                statementTimeoutMs: STATEMENT_TIMEOUT_MS,
                acquireTimeoutMs: POOL_ACQUIRE_TIMEOUT_MS,
            },
        );
        try {
            await wipePostgres(sql);
        } finally {
            await sql.end();
        }
        return 0;
    } catch (error: unknown) {
        writeWipeFailure(error, { gitSha: build.sha });
        return 1;
    }
}

// The fault's code rides only a masked failure: a safe
// message already says what went wrong.
function writeWipeFailure(
    error: unknown,
    build: BuildFields,
): void {
    const message = wipeErrorMessage(error);
    const code = errorCodeOf(error);
    Deno.stderr.writeSync(enc.encode(
        JSON.stringify({
            at: logStampUtc(),
            level: 'error',
            message,
            ...build,
            ...(message === WIPE_FAILED && code !== undefined
                ? { code }
                : {}),
        }) + '\n',
    ));
}

if (import.meta.main) {
    Deno.exit(await wipeMain(Deno.args));
}
