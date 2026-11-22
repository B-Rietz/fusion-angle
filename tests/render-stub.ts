import { join } from '@std/path';
import {
    type ToolAnswer,
    type ToolRun,
    withFailClosedTools,
} from './fixtures/fail-closed-tools.ts';

// A Render path run end to end against the fail-closed
// tools: a live CLI session in a temp HOME, and stubs that
// answer only what the table names. Any other call records
// its line and exits 97, so a step the table did not expect
// ends the run instead of reaching a host.

const MS_PER_SEC = 1000;
const SESSION_TTL_SEC = 3600;

export type RenderTable = readonly ToolAnswer[];

export type StubResult = ToolRun & {
    readonly log: readonly string[];
    readonly argvs: readonly (readonly string[])[];
    readonly keyHolders: readonly string[];
};

// The installed render CLI (v2.26.0) writes
// expires_at as epoch seconds, not RFC-3339.
export function writeRenderSession(
    home: string,
    expiresAt: string,
): void {
    Deno.mkdirSync(join(home, '.render'));
    Deno.writeTextFileSync(
        join(home, '.render', 'cli.yaml'),
        'version: 1\n'
        + 'api:\n'
        + '    key: rnd_stub\n'
        + `    expires_at: ${expiresAt}\n`,
    );
}

function stubRun(
    command: string,
    args: readonly string[],
    table: RenderTable,
): Promise<StubResult> {
    return withFailClosedTools(async (tools) => {
        const expiresAt = Math.floor(Date.now() / MS_PER_SEC)
            + SESSION_TTL_SEC;
        writeRenderSession(tools.home, String(expiresAt));
        tools.answer(table);
        const result = await tools.run(command, args);
        return {
            ...result,
            log: tools.calls(),
            argvs: tools.argvs(),
            keyHolders: tools.keyHolders(),
        };
    });
}

export function renderStubRun(
    script: string,
    args: string[],
    table: RenderTable,
): Promise<StubResult> {
    return stubRun(script, args, table);
}

// A key an operator's shell may already export under either
// name the Render key travels under.
export const AMBIENT_KEY = 'rnd_ambient_stub';

// As renderStubRun, with AMBIENT_KEY exported to the script as
// RENDER_API_KEY and RENDER_TOKEN, through the sh ./bin/test
// already lets a test run.
export function renderStubRunWithAmbientKey(
    script: string,
    args: string[],
    table: RenderTable,
): Promise<StubResult> {
    return stubRun('sh', [
        '-c',
        'key=$1; shift; export RENDER_API_KEY="$key"'
            + ' RENDER_TOKEN="$key"; exec "$@"',
        'sh',
        AMBIENT_KEY,
        script,
        ...args,
    ], table);
}
