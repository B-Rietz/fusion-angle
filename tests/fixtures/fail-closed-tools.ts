import { join } from '@std/path';
import { toolchainEnv } from './toolchain-env.ts';

// A script that can reach production runs only here: its
// child sees no ambient variable but PATH and DENO_DIR, a
// temp HOME and TMPDIR, and a stub directory first on PATH
// whose render, git, curl, docker, and sleep record each call
// and answer only what a test's table names. The log path is
// written into each stub, so the child carries no variable
// naming it. Each stub also notes whether RENDER_API_KEY or
// RENDER_TOKEN was set in its environment, never its value,
// and so does a `deno` recorder there that then runs the real
// deno: the scripts' other child.
//
// Three variables are the tools' own, set on every child
// whatever its test names: /dev/null for the SHA result
// cache's root and for the timer's ledger, since ./bin/deploy
// runs the gates, whose steps ask the cache and are timed;
// and /dev/null for GIT_DIR, no repository, since it refuses
// a dirty tree. The git here is a stub, so nothing reads this
// checkout's tree either way
// (tests/sha-result-cache-isolation.test.ts).

const STUBBED = ['render', 'git', 'curl', 'docker', 'sleep'] as const;
export type Stubbed = typeof STUBBED[number];

const NO_ANSWER_STATUS = 97;
const RUN_TIMEOUT_MS = 20000;

const MAX_EXIT_STATUS = 255;

// One call's reply: `stdout` printed, then exit `status`.
export type ToolReply = {
    readonly status: number;
    readonly stdout: string;
};

// A call whose argv begins with `argv` gets this reply; the
// longest matching prefix answers. With `then`, the second and
// later calls it answers get those replies in order, the last
// repeating.
export type ToolAnswer = ToolReply & {
    readonly tool: Stubbed;
    readonly argv: readonly string[];
    readonly then?: readonly ToolReply[];
};

export type ToolRun = {
    readonly status: number;
    readonly stdout: string;
    readonly stderr: string;
};

export interface FailClosedTools {
    readonly home: string;
    readonly bin: string;
    // Replaces every stub's answers with the table's.
    answer(answers: readonly ToolAnswer[]): void;
    run(script: string, args: readonly string[]): Promise<ToolRun>;
    // As run, with named FA_ variables beside the toolchain's;
    // none may replace PATH, HOME, TMPDIR, or DENO_DIR.
    runWith(
        script: string,
        args: readonly string[],
        variables: Readonly<Record<string, string>>,
    ): Promise<ToolRun>;
    // Each call as one line, its words joined by spaces.
    calls(): readonly string[];
    // Each call as its words, the tool first, so a word that
    // holds a space stays one word.
    argvs(): readonly (readonly string[])[];
    // The tool of each call, deno's among them, that saw
    // RENDER_API_KEY or RENDER_TOKEN set, in call order.
    keyHolders(): readonly string[];
}

// The log holds, per call, its word count, the tool, and each
// argv word, every field ending in NUL: argv cannot hold a
// NUL, so no word can forge a boundary.
function parseCalls(text: string): string[][] {
    const fields = text.split('\0');
    const argvs: string[][] = [];
    let at = 0;
    while (at < fields.length - 1) {
        const count = Number(fields[at]);
        const end = at + 2 + count;
        if (!Number.isInteger(count) || end > fields.length - 1) {
            throw new Error('call log is not well formed');
        }
        argvs.push(fields.slice(at + 1, end));
        at = end;
    }
    return argvs;
}

function shellQuoted(word: string): string {
    return `'${word.replaceAll('\'', `'\\''`)}'`;
}

function repliesOf(answer: ToolAnswer): readonly ToolReply[] {
    return [answer, ...(answer.then ?? [])];
}

// The reply to one call: its stdout from a file, its status.
function replyLines(stdoutPath: string, status: number): string {
    return `cat ${shellQuoted(stdoutPath)}\n`
        + `exit ${status}\n`;
}

// The clause answers only when every word of its prefix
// matches, compared as a whole word, never as a pattern. An
// answer with later replies counts its calls in `countPath`.
function answerClause(
    answer: ToolAnswer,
    stdoutPaths: readonly string[],
    countPath: string,
): string {
    const tests = [
        `[ $# -ge ${answer.argv.length} ]`,
        ...answer.argv.map((word, at) =>
            `[ "\${${at + 1}}" = ${shellQuoted(word)} ]`),
    ];
    const replies = repliesOf(answer);
    const last = replies.length - 1;
    const counted = replies.slice(0, last).map((reply, at) =>
        `if [ "$calls" -eq ${at + 1} ]; then\n`
        + replyLines(stdoutPaths[at]!, reply.status)
        + 'fi\n');
    const counter = last === 0
        ? ''
        : `calls=$(( $(cat ${shellQuoted(countPath)}) + 1 ))\n`
            + `printf '%s' "$calls" > ${shellQuoted(countPath)}\n`;
    return `if ${tests.join(' && ')}; then\n`
        + counter
        + counted.join('')
        + replyLines(stdoutPaths[last]!, replies[last]!.status)
        + 'fi\n';
}

type Logs = {
    readonly calls: string;
    readonly keyHolders: string;
};

// Notes `tool` in the holder log when either name the Render
// key travels under is set.
function keyNote(tool: string, logs: Logs): string {
    return 'if [ -n "${RENDER_API_KEY+set}" ]'
        + ' || [ -n "${RENDER_TOKEN+set}" ]; then\n'
        + `    printf '%s\\n' ${tool} >> "${logs.keyHolders}"\n`
        + 'fi\n';
}

function stubScript(
    tool: Stubbed,
    logs: Logs,
    clauses: readonly string[],
): string {
    return '#!/bin/bash\n'
        + `printf '%s\\0' "$#" ${tool} "$@" >> "${logs.calls}"\n`
        + keyNote(tool, logs)
        + clauses.join('')
        + `echo '${tool} stub: no answer' >&2\n`
        + `exit ${NO_ANSWER_STATUS}\n`;
}

function writeStub(
    bin: string,
    tool: Stubbed,
    logs: Logs,
    clauses: readonly string[],
): void {
    Deno.writeTextFileSync(
        join(bin, tool),
        stubScript(tool, logs, clauses),
        { mode: 0o755 },
    );
}

function answerKey(answer: ToolAnswer): string {
    return JSON.stringify([answer.tool, ...answer.argv]);
}

// A table that could answer every call, answer one call two
// ways, or exit with a status the shell would wrap is the
// test's mistake, refused before any stub changes.
function assertAnswerable(answers: readonly ToolAnswer[]): void {
    const keys = new Set<string>();
    for (const answer of answers) {
        const key = answerKey(answer);
        if (answer.argv.length === 0) {
            throw new Error(`${answer.tool} answer has no argv`);
        }
        if (keys.has(key)) {
            throw new Error(`duplicate answer ${key}`);
        }
        for (const reply of repliesOf(answer)) {
            if (!Number.isInteger(reply.status)
                || reply.status < 0
                || reply.status > MAX_EXIT_STATUS) {
                throw new Error(`answer ${key} status out of range`);
            }
        }
        keys.add(key);
    }
}

function writeAnswers(
    bin: string,
    logs: Logs,
    answersDir: string,
    answers: readonly ToolAnswer[],
): void {
    assertAnswerable(answers);
    const longestFirst = [...answers].sort((a, b) =>
        b.argv.length - a.argv.length);
    for (const tool of STUBBED) {
        const clauses = longestFirst.flatMap((answer, at) => {
            if (answer.tool !== tool) {
                return [];
            }
            const stdoutPaths = repliesOf(answer).map((reply, nth) => {
                const path = join(answersDir, `${tool}-${at}-${nth}`);
                Deno.writeTextFileSync(path, reply.stdout);
                return path;
            });
            const countPath = join(answersDir, `${tool}-${at}.count`);
            Deno.writeTextFileSync(countPath, '0');
            return [answerClause(answer, stdoutPaths, countPath)];
        });
        writeStub(bin, tool, logs, clauses);
    }
}

// What `deno info --json` names as deno's cache in this
// process's own environment.
async function denoDirOfThisProcess(): Promise<string> {
    const output = await new Deno.Command('deno', {
        args: ['info', '--json'],
        signal: AbortSignal.timeout(RUN_TIMEOUT_MS),
    }).output();
    if (!output.success) {
        throw new Error('deno info failed');
    }
    const { denoDir } = JSON.parse(
        new TextDecoder().decode(output.stdout),
    ) as { denoDir?: unknown };
    if (typeof denoDir !== 'string' || denoDir === '') {
        throw new Error('deno info names no cache');
    }
    return denoDir;
}

// A temp HOME moves deno's default cache with it, to an empty
// one, so the child is told this process's cache: DENO_DIR as
// the shell exports it, or else the one deno itself names.
async function childEnv(
    bin: string,
    home: string,
    tmp: string,
): Promise<Record<string, string>> {
    const toolchain = toolchainEnv();
    const path = toolchain['PATH'];
    if (path === undefined) {
        throw new Error('PATH is required');
    }
    const exported = toolchain['DENO_DIR'];
    return {
        ...toolchain,
        PATH: `${bin}:${path}`,
        HOME: home,
        TMPDIR: tmp,
        DENO_DIR: exported === undefined
            ? await denoDirOfThisProcess()
            : exported,
    };
}

// The FA_ names the tools set on every child at its spawn.
const SET_AT_SPAWN = [
    'FA_SHA_RESULT_CACHE_ROOT', 'FA_TOOL_DURATIONS_PATH',
];

// A test passes only the variables a script owns, by name,
// and never one the tools set themselves.
function childEnvWith(
    env: Readonly<Record<string, string>>,
    variables: Readonly<Record<string, string>>,
): Record<string, string> {
    for (const name of Object.keys(variables)) {
        if (!name.startsWith('FA_') || name in env
            || SET_AT_SPAWN.includes(name)) {
            throw new Error(`variable ${name} is not passable`);
        }
    }
    return { ...env, ...variables };
}

async function spawn(
    script: string,
    args: readonly string[],
    env: Readonly<Record<string, string>>,
): Promise<ToolRun> {
    // signal only bounds the async output().
    const output = await new Deno.Command(script, {
        args: [...args],
        clearEnv: true,
        env: {
            ...env,
            FA_SHA_RESULT_CACHE_ROOT: '/dev/null',
            FA_TOOL_DURATIONS_PATH: '/dev/null',
            GIT_DIR: '/dev/null',
        },
        signal: AbortSignal.timeout(RUN_TIMEOUT_MS),
    }).output();
    const decoder = new TextDecoder();
    return {
        status: output.code,
        stdout: decoder.decode(output.stdout),
        stderr: decoder.decode(output.stderr),
    };
}

export async function withFailClosedTools<T>(
    body: (tools: FailClosedTools) => Promise<T>,
): Promise<T> {
    const root = Deno.makeTempDirSync({
        prefix: 'fusion-fail-closed-',
    });
    try {
        const bin = join(root, 'bin');
        const home = join(root, 'home');
        const tmp = join(root, 'tmp');
        const answersDir = join(root, 'answers');
        const logs: Logs = {
            calls: join(root, 'calls.log'),
            keyHolders: join(root, 'key-holders.log'),
        };
        for (const dir of [bin, home, tmp, answersDir]) {
            Deno.mkdirSync(dir);
        }
        Deno.writeTextFileSync(logs.calls, '');
        Deno.writeTextFileSync(logs.keyHolders, '');
        for (const tool of STUBBED) {
            writeStub(bin, tool, logs, []);
        }
        Deno.writeTextFileSync(
            join(bin, 'deno'),
            '#!/bin/bash\n'
                + keyNote('deno', logs)
                + `exec ${shellQuoted(Deno.execPath())} "$@"\n`,
            { mode: 0o755 },
        );
        const env = await childEnv(bin, home, tmp);
        return await body({
            home,
            bin,
            answer(answers) {
                writeAnswers(bin, logs, answersDir, answers);
            },
            run(script, args) {
                return spawn(script, args, env);
            },
            runWith(script, args, variables) {
                return spawn(script, args, childEnvWith(env, variables));
            },
            calls() {
                return parseCalls(Deno.readTextFileSync(logs.calls))
                    .map((argv) => argv.join(' '));
            },
            argvs() {
                return parseCalls(Deno.readTextFileSync(logs.calls));
            },
            keyHolders() {
                return Deno.readTextFileSync(logs.keyHolders)
                    .split('\n')
                    .filter((line) => line !== '');
            },
        });
    } finally {
        Deno.removeSync(root, { recursive: true });
    }
}
