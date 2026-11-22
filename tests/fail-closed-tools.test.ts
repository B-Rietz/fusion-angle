import {
    assertEquals,
    assertStrictEquals,
    assertThrows,
} from '@std/assert';
import { existsSync } from '@std/fs';
import { join } from '@std/path';
import {
    withFailClosedTools,
} from './fixtures/fail-closed-tools.ts';
import { toolchainEnv } from './fixtures/toolchain-env.ts';

const STUBBED = ['render', 'git', 'curl', 'docker', 'sleep'];

// The names a POSIX sh exports of its own accord.
const SHELL_OWNED = ['PWD', 'SHLVL', '_'];

// The names the tools set on every child: no root for the
// SHA result cache, no ledger for the timer, no repository.
const SET_BY_THE_TOOLS = [
    'FA_SHA_RESULT_CACHE_ROOT', 'FA_TOOL_DURATIONS_PATH',
    'GIT_DIR',
];

// The toolchain's names as a child sees them: DENO_DIR is
// named to it whether or not this shell exports it.
function toolchainNames(): string[] {
    return [...new Set([
        ...Object.keys(toolchainEnv()),
        'DENO_DIR',
    ])];
}

const PROBE = [
    'for tool in render git curl docker sleep; do',
    '    command -v "$tool"',
    'done',
    'printf "%s\\n" "$HOME"',
    'env | sed "s/=.*//" | sort',
].join('\n');

Deno.test('the stubs answer for every tool a child names',
async () => {
    await withFailClosedTools(async (tools) => {
        const result = await tools.run('sh', ['-c', PROBE]);
        assertStrictEquals(result.status, 0);
        const lines = result.stdout.trimEnd().split('\n');
        assertEquals(
            lines.slice(0, STUBBED.length),
            STUBBED.map((tool) => join(tools.bin, tool)),
        );
        assertStrictEquals(lines[STUBBED.length], tools.home);
        const expected = [
            ...toolchainNames(),
            ...SET_BY_THE_TOOLS,
            'TMPDIR',
            ...SHELL_OWNED,
        ].sort();
        assertEquals(lines.slice(STUBBED.length + 1), expected);
        assertEquals(tools.calls(), []);
    });
});

Deno.test('an unanswered call records its argv and exits 97',
async () => {
    await withFailClosedTools(async (tools) => {
        for (const tool of STUBBED) {
            const result = await tools.run(
                'sh',
                ['-c', `${tool} jobs list srv-stub -o json`],
            );
            assertStrictEquals(result.status, 97);
            assertStrictEquals(result.stdout, '');
            assertStrictEquals(
                result.stderr,
                `${tool} stub: no answer\n`,
            );
        }
        assertEquals(
            tools.calls(),
            STUBBED.map((tool) =>
                `${tool} jobs list srv-stub -o json`),
        );
    });
});

// The word holds what a start command holds: a space, a
// `$` that must stay unexpanded, and a single quote.
const QUOTED_WORD = 'env A=$B it\'s';

Deno.test('the longest answered prefix answers; others do not',
async () => {
    await withFailClosedTools(async (tools) => {
        tools.answer([
            {
                tool: 'render',
                argv: ['jobs', 'list'],
                status: 0,
                stdout: 'any list\n',
            },
            {
                tool: 'render',
                argv: ['jobs', 'list', 'crn-stub'],
                status: 3,
                stdout: 'owner list\n',
            },
            {
                tool: 'render',
                argv: ['jobs', 'create', QUOTED_WORD],
                status: 0,
                stdout: 'quoted\n',
            },
        ]);
        const calls = [
            'render jobs list crn-stub -o json',
            'render jobs list srv-stub',
            `render jobs create "${QUOTED_WORD.replace('$', '\\$')}"`,
            'render jobs create "env A= it\'s"',
            'render jobs',
            'curl jobs list',
        ];
        const results: [number, string, string][] = [];
        for (const call of calls) {
            const result = await tools.run('sh', ['-c', call]);
            results.push([result.status, result.stdout, result.stderr]);
        }
        const unanswered = (tool: string) =>
            [97, '', `${tool} stub: no answer\n`];
        assertEquals(results, [
            [3, 'owner list\n', ''],
            [0, 'any list\n', ''],
            [0, 'quoted\n', ''],
            unanswered('render'),
            unanswered('render'),
            unanswered('curl'),
        ]);
        assertEquals(tools.calls(), [
            'render jobs list crn-stub -o json',
            'render jobs list srv-stub',
            `render jobs create ${QUOTED_WORD}`,
            'render jobs create env A= it\'s',
            'render jobs',
            'curl jobs list',
        ]);
    });
});

// A word that holds a space, and an empty word, keep their
// boundaries: the same words split differently are another
// call, and the table does not answer it.
Deno.test('the log keeps each argv word whole',
async () => {
    await withFailClosedTools(async (tools) => {
        tools.answer([{
            tool: 'render',
            argv: ['jobs', 'create', QUOTED_WORD],
            status: 0,
            stdout: '',
        }]);
        const split = await tools.run('sh', [
            '-c', 'render jobs create env \'A=$B\' "it\'s"',
        ]);
        const whole = await tools.run('sh', [
            '-c', 'render jobs create \'\' \'a b\'',
        ]);
        assertEquals([split.status, whole.status], [97, 97]);
        assertEquals(tools.argvs(), [
            ['render', 'jobs', 'create', 'env', 'A=$B', 'it\'s'],
            ['render', 'jobs', 'create', '', 'a b'],
        ]);
        assertEquals(tools.calls(), [
            `render jobs create ${QUOTED_WORD}`,
            'render jobs create  a b',
        ]);
    });
});

// A Render log that fills in late: the first call gets the
// answer's reply, the next its `then` replies in order, and
// every call after the last of them gets that one again.
Deno.test('an answer with later replies gives them in order',
async () => {
    await withFailClosedTools(async (tools) => {
        tools.answer([{
            tool: 'render',
            argv: ['logs'],
            status: 0,
            stdout: 'first\n',
            then: [
                { status: 3, stdout: 'second\n' },
                { status: 0, stdout: 'last\n' },
            ],
        }]);
        const results: [number, string][] = [];
        for (let call = 0; call < 4; call += 1) {
            const result = await tools.run('sh', ['-c', 'render logs']);
            results.push([result.status, result.stdout]);
        }
        assertEquals(results, [
            [0, 'first\n'],
            [3, 'second\n'],
            [0, 'last\n'],
            [0, 'last\n'],
        ]);
        assertEquals(tools.calls(), Array(4).fill('render logs'));
    });
});

Deno.test('a table that answers ambiguously is refused',
async () => {
    await withFailClosedTools((tools) => {
        const answer = {
            tool: 'render',
            argv: ['services'],
            status: 0,
            stdout: '',
        } as const;
        assertThrows(
            () => tools.answer([answer, answer]),
            Error,
            'duplicate answer',
        );
        assertThrows(
            () => tools.answer([{ ...answer, argv: [] }]),
            Error,
            'has no argv',
        );
        assertThrows(
            () => tools.answer([{ ...answer, status: 256 }]),
            Error,
            'status out of range',
        );
        assertThrows(
            () => tools.answer([{
                ...answer,
                then: [{ status: -1, stdout: '' }],
            }]),
            Error,
            'status out of range',
        );
        return Promise.resolve();
    });
});

Deno.test('the stub directory is gone when the body ends',
async () => {
    const bin = await withFailClosedTools((tools) =>
        Promise.resolve(tools.bin));
    assertStrictEquals(existsSync(bin), false);
});

Deno.test('a named FA_ variable reaches the child beside the'
    + ' toolchain', async () => {
    await withFailClosedTools(async (tools) => {
        const result = await tools.runWith(
            'sh',
            ['-c', 'printf "%s\\n" "$FA_PROBE"; env | sed "s/=.*//"'
                + ' | sort'],
            { FA_PROBE: 'probe' },
        );
        assertStrictEquals(result.status, 0);
        const lines = result.stdout.trimEnd().split('\n');
        assertStrictEquals(lines[0], 'probe');
        assertEquals(lines.slice(1), [
            ...toolchainNames(),
            ...SET_BY_THE_TOOLS,
            'FA_PROBE',
            'TMPDIR',
            ...SHELL_OWNED,
        ].sort());
    });
});

Deno.test('a variable the tools own or a script does not is'
    + ' refused', async () => {
    await withFailClosedTools((tools) => {
        for (const name of [
            'PATH', 'HOME', 'TMPDIR', 'RENDER_API_KEY',
            ...SET_BY_THE_TOOLS,
        ]) {
            assertThrows(
                () => tools.runWith('sh', ['-c', 'true'], {
                    [name]: 'x',
                }),
                Error,
                `variable ${name} is not passable`,
            );
        }
        return Promise.resolve();
    });
});

// Whether a call saw the Render key, under either name, is
// recorded, never the key itself.
Deno.test('each stub notes whether it saw the Render key',
async () => {
    await withFailClosedTools(async (tools) => {
        const result = await tools.run('sh', [
            '-c',
            'RENDER_API_KEY=rnd_stub curl u; git v;'
                + ' RENDER_TOKEN=rnd_stub sleep x; docker w',
        ]);
        assertStrictEquals(result.status, 97);
        assertEquals(
            tools.calls(),
            ['curl u', 'git v', 'sleep x', 'docker w'],
        );
        assertEquals(tools.keyHolders(), ['curl', 'sleep']);
    });
});

// deno is recorded only as a key holder, and still runs.
Deno.test('deno notes whether it saw the Render key and runs',
async () => {
    await withFailClosedTools(async (tools) => {
        const result = await tools.run('sh', [
            '-c',
            'deno eval "console.log(1)";'
                + ' RENDER_TOKEN=rnd_stub deno eval "console.log(2)"',
        ]);
        assertStrictEquals(result.status, 0, result.stderr);
        assertStrictEquals(result.stdout, '1\n2\n');
        assertEquals(tools.calls(), []);
        assertEquals(tools.keyHolders(), ['deno']);
    });
});

// A temp HOME moves deno's default cache with it, to an empty
// one, so a child is told where this process keeps its own:
// it loads, asking no registry, a module this file loaded.
Deno.test('a child reads the deno cache this process reads',
async () => {
    await withFailClosedTools(async (tools) => {
        const result = await tools.run(Deno.execPath(), [
            'eval', '--cached-only', 'import "@std/assert";',
        ]);
        assertStrictEquals(result.status, 0, result.stderr);
    });
});
