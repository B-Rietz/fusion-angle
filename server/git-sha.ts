// The commit the process is running: its sha, subject, and
// commit time, and its history, the commits before it on
// its first-parent line. Every source speaks one commit
// log: a line per commit, `%H %ct %s`, the running commit
// first and its history after, newest first. Callers pass a commit
// captured at start. A missing one is read here. The
// compiled binary has no git and no run permission, so a
// failed read is absence, not a crash.

import type {
    Commit,
    RunningCommit,
} from '../shared/system-status.ts';
import { GIT_SHA } from '../shared/git-sha.ts';

// The log splits on newlines alone, so the subject takes
// every other character, and parseGitSubject judges it: a
// subject it refuses drops alone, never its commit.
const COMMIT_LINE = /^([0-9a-f]{40}) ([0-9]{1,12}) ?(.*)$/s;
const SECOND_MS = 1_000;

export const HISTORY_SHOWN = 10;

export const MISSING_GIT_SHA = 'missing required env FA_GIT_SHA';
export const MALFORMED_GIT_SHA =
    'FA_GIT_SHA must be 40 lowercase hex';

// The gate for the build's name, read once per process by
// its verb. The raw value is tested: a trailing newline or
// a capital is refused, never trimmed into acceptance.
export function readGitSha(
    read: (name: string) => string | undefined,
): string {
    const gitSha = read('FA_GIT_SHA');
    if (gitSha === undefined) throw new Error(MISSING_GIT_SHA);
    if (!GIT_SHA.test(gitSha)) throw new Error(MALFORMED_GIT_SHA);
    return gitSha;
}

export const BUILD_MISMATCH = 'FA_GIT_SHA is not the build';

// Neither sha is secret: both name a commit.
export class BuildMismatch extends Error {
    readonly gitSha: string;
    readonly buildSha: string;

    constructor(gitSha: string, buildSha: string) {
        super(BUILD_MISMATCH);
        this.gitSha = gitSha;
        this.buildSha = buildSha;
    }
}

// The build's fields on a verb's error line. Only these
// keys, so none can replace a redacted message.
export type BuildFields = Readonly<
    Partial<Record<'gitSha' | 'buildSha', string>>
>;

// What a refusal adds to its verb's error line.
export function buildMismatchFields(error: unknown): BuildFields {
    if (!(error instanceof BuildMismatch)) return {};
    return { gitSha: error.gitSha, buildSha: error.buildSha };
}

// The proof: the build's own log must name FA_GIT_SHA. With
// no log, the sha alone is the running commit.
export function resolveRunningCommit(
    gitSha: string,
    log: RunningCommit | undefined,
): RunningCommit {
    if (log === undefined) return { sha: gitSha };
    if (log.sha !== gitSha) throw new BuildMismatch(gitSha, log.sha);
    return log;
}

// The shell twin is commit_log in bin/build-lib.
const LOG_FORMAT = '--format=%H %ct %s';

export function parseGitSubject(
    text: string,
): string | undefined {
    const subject = text.trim();
    if (subject === '' || /[\r\n\u2028\u2029]/.test(subject)) {
        return undefined;
    }
    return subject;
}

function commitOfLine(line: string): Commit | undefined {
    const match = COMMIT_LINE.exec(line);
    if (match === null) return undefined;
    const committedAt = new Date(
        Number(match[2]) * SECOND_MS,
    ).toISOString();
    const subject = parseGitSubject(match[3]!);
    return {
        sha: match[1]!,
        ...(subject !== undefined ? { subject } : {}),
        committedAt,
    };
}

// A log whose first line is no commit has none to report.
// A history line that is no commit drops the history:
// absent beats wrong. The second log starts at the running
// commit, which is not its own history.
export function commitLogOf(
    text: string,
): RunningCommit | undefined {
    const lines = text.split('\n').filter((line) => line !== '');
    const first = lines[0];
    if (first === undefined) return undefined;
    const head = commitOfLine(first);
    if (head === undefined) return undefined;
    const history: Commit[] = [];
    for (const line of lines.slice(1)) {
        const entry = commitOfLine(line);
        if (entry === undefined) return head;
        if (entry.sha !== head.sha) history.push(entry);
    }
    return { ...head, history: history.slice(0, HISTORY_SHOWN) };
}

export const NO_EMBEDDED_COMMIT = 'the build embeds no commit';

// The build carries the log as base64, so no byte of a
// commit message is ever source. A build whose log names no
// commit can prove no verb, so it stops before any runs.
export function embeddedCommit(logBase64: string): RunningCommit {
    const bytes = Uint8Array.from(
        atob(logBase64),
        (char) => char.charCodeAt(0),
    );
    const commit = commitLogOf(new TextDecoder().decode(bytes));
    if (commit === undefined) throw new Error(NO_EMBEDDED_COMMIT);
    return commit;
}

export function envCommit(
    read: (name: string) => string | undefined,
): RunningCommit | undefined {
    const log = read('FA_GIT_COMMIT_LOG');
    if (log === undefined) return undefined;
    return commitLogOf(log);
}

async function gitLog(
    args: readonly string[],
): Promise<string | undefined> {
    const output = await new Deno.Command('git', {
        args: ['log', LOG_FORMAT, ...args],
        stdout: 'piped',
        stderr: 'null',
    }).output();
    if (!output.success) return undefined;
    return new TextDecoder().decode(output.stdout);
}

// An env log is never paired with git's: git may name
// another commit.
export async function readWorktreeCommit(
    read: (name: string) => string | undefined,
): Promise<RunningCommit | undefined> {
    const fromEnv = envCommit(read);
    if (fromEnv !== undefined) return fromEnv;
    try {
        const head = await gitLog(['-1', 'HEAD']);
        if (head === undefined) return undefined;
        const history = await gitLog([
            '--first-parent',
            '-n', String(HISTORY_SHOWN + 1), 'HEAD',
        ]);
        return commitLogOf(head + (history ?? ''));
    } catch {
        return undefined;
    }
}
