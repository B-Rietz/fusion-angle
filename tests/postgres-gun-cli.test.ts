import {
    assertEquals,
    assertMatch,
    assertNotMatch,
    assertStrictEquals,
} from '@std/assert';
import {
    type FailClosedTools,
    type ToolAnswer,
    type ToolRun,
    withFailClosedTools,
} from './fixtures/fail-closed-tools.ts';
import {
    type RenderTable,
    renderStubRun,
    renderStubRunWithAmbientKey,
    writeRenderSession,
} from './render-stub.ts';
import { renderWipeStartCommand } from '../server/postgres-wipe.ts';
import { SEED_REVEAL_HEADER } from '../server/seed.ts';

type GunResult = ToolRun & {
    readonly calls: readonly string[];
};

async function gunRun(
    tools: FailClosedTools,
    script: string,
    args: string[],
): Promise<GunResult> {
    const result = await tools.run(script, args);
    return { ...result, calls: tools.calls() };
}

function runGun(
    script: string,
    args: string[],
): Promise<GunResult> {
    return withFailClosedTools((tools) =>
        gunRun(tools, script, args));
}

Deno.test('wipe compose target exits 1 with usage',
async () => {
    const result = await runGun(
        './bin/postgres-wipe',
        ['--postgres', 'compose'],
    );
    assertStrictEquals(result.status, 1);
    assertMatch(result.stderr, /Usage:/);
    assertEquals(result.calls, []);
});

Deno.test('seed compose target exits 1 with usage',
async () => {
    const result = await runGun(
        './bin/postgres-seed',
        ['--postgres', 'compose', '--mock-data'],
    );
    assertStrictEquals(result.status, 1);
    assertMatch(result.stderr, /Usage:/);
    assertEquals(result.calls, []);
});

Deno.test('wipe local with TOKEN exits 1',
async () => {
    const result = await runGun(
        './bin/postgres-wipe',
        ['--postgres', 'local', 'TOKEN'],
    );
    assertStrictEquals(result.status, 1);
    assertMatch(result.stderr, /Usage:/);
    assertEquals(result.calls, []);
});

Deno.test('seed missing mode exits 1 with usage',
async () => {
    const result = await runGun(
        './bin/postgres-seed',
        ['--postgres', 'local'],
    );
    assertStrictEquals(result.status, 1);
    assertMatch(result.stderr, /Usage:/);
    assertEquals(result.calls, []);
});

Deno.test('wipe --help exits 0', async () => {
    const result = await runGun(
        './bin/postgres-wipe',
        ['--help'],
    );
    assertStrictEquals(result.status, 0);
    assertMatch(result.stdout, /Usage:/);
    assertEquals(result.calls, []);
});

Deno.test('wipe help describes the schema reset',
() => {
    const src = Deno.readTextFileSync(
        'bin/postgres-wipe',
    );
    assertMatch(src, /DROP SCHEMA/);
    assertMatch(src, /public/);
    assertMatch(src, /Does not seed\./);
    assertNotMatch(src, /message_pairs/);
});

Deno.test('seed --help exits 0', async () => {
    const result = await runGun(
        './bin/postgres-seed',
        ['--help'],
    );
    assertStrictEquals(result.status, 0);
    assertMatch(result.stdout, /Usage:/);
    assertEquals(result.calls, []);
});

Deno.test('wipe source local path is compose run',
() => {
    const src = Deno.readTextFileSync(
        'bin/postgres-wipe',
    );
    assertMatch(src, /docker compose/);
    assertMatch(src, /run --build --rm wipe/);
    assertNotMatch(src, /deno run/);
    assertNotMatch(src, /--postgres compose/);
});

Deno.test('seed source local path is compose run',
() => {
    const src = Deno.readTextFileSync(
        'bin/postgres-seed',
    );
    assertMatch(src, /docker compose/);
    assertMatch(src, /run --build --rm seed/);
    assertNotMatch(src, /deno run/);
    assertNotMatch(src, /--postgres compose/);
});

// A local gun builds the image it runs from this tree: a
// bare `docker compose build` skips the profiled seed and
// wipe, and an image older than the FA_GIT_SHA proof runs
// against the database silently.
const LOCAL_GUNS = [
    {
        script: './bin/postgres-wipe',
        args: ['--postgres', 'local'],
        run: 'run --build --rm wipe',
    },
    {
        script: './bin/postgres-seed',
        args: ['--postgres', 'local', '--mock-data'],
        run: 'run --build --rm seed --mock-data',
    },
];

for (const { script, args, run } of LOCAL_GUNS) {
    Deno.test(`${script} local builds what it runs`,
    async () => {
        const result = await withFailClosedTools(
            async (tools) => {
                tools.answer([{
                    tool: 'docker',
                    argv: ['compose'],
                    status: 0,
                    stdout: '',
                }]);
                return await gunRun(tools, script, args);
            },
        );
        assertStrictEquals(result.status, 0, result.stderr);
        assertEquals(result.calls, [
            `docker compose -f ${Deno.cwd()}/compose.yaml ${run}`,
        ]);
    });
}

Deno.test('gun source render path is the CLI',
() => {
    const lib = Deno.readTextFileSync(
        'bin/postgres-lib',
    );
    const wipe = Deno.readTextFileSync(
        'bin/postgres-wipe',
    );
    const seed = Deno.readTextFileSync(
        'bin/postgres-seed',
    );
    const src = `${lib}\n${wipe}\n${seed}`;
    assertMatch(src, /render jobs create/);
    assertMatch(src, /render jobs list/);
    assertMatch(src, /render logs/);
    assertMatch(src, /type -P render/);
    assertNotMatch(src, /http_json/);
    assertNotMatch(src, /api\.render\.com/);
    assertNotMatch(src, /jobs get "/);
});

function runGunWithSession(
    script: string,
    args: string[],
    expiresAt: string,
): Promise<GunResult> {
    return withFailClosedTools((tools) => {
        writeRenderSession(tools.home, expiresAt);
        return gunRun(tools, script, args);
    });
}

Deno.test('wipe render accepts an epoch expires_at',
async () => {
    const future = Math.floor(Date.now() / 1000)
        + 3600;
    const result = await runGunWithSession(
        './bin/postgres-wipe',
        ['--postgres', 'render', 'rnd_stub'],
        String(future),
    );
    assertNotMatch(result.stderr, /expired/);
    assertStrictEquals(result.status, 1);
    assertMatch(result.stderr, /Error: Postgres list failed\n/);
    assertEquals(result.calls, [
        'render postgres list -o json',
    ]);
});

Deno.test('wipe render rejects a past epoch expires_at',
async () => {
    const past = Math.floor(Date.now() / 1000)
        - 3600;
    const result = await runGunWithSession(
        './bin/postgres-wipe',
        ['--postgres', 'render', 'rnd_stub'],
        String(past),
    );
    assertStrictEquals(result.status, 1);
    assertMatch(result.stderr, /expired/);
    assertEquals(result.calls, []);
});

// A token that sees one Postgres, one Docker web service,
// and one Docker cron job service: the owner.
type ServiceRow = {
    readonly id: string;
    readonly name: string;
    readonly type: string;
    readonly runtime: string;
};

const WEB: ServiceRow = {
    id: 'srv-web',
    name: 'web',
    type: 'web_service',
    runtime: 'docker',
};

const OWNER: ServiceRow = {
    id: 'crn-owner',
    name: 'owner',
    type: 'cron_job',
    runtime: 'docker',
};

// Render expands the `$` in the job, never the local shell.
const OWNER_SEED_START = 'env FA_GIT_SHA=$RENDER_GIT_COMMIT'
    + ' ./render-out/fusion-angle seed --mock-data';

const SIGN_IN = 'ada@stub.test\tstub-password';

// The seed's last line but one, written after its commit.
const ROOT_LINE = JSON.stringify({
    level: 'info',
    message: 'seeded',
    root: '/migrations/0000-root',
});

// Render's record of the job's creation opens its log window,
// to the second.
const JOB_CREATED_AT = '2026-11-22T00:00:07.654321Z';
const JOB_LOG_START = '2026-11-22T00:00:07Z';

// A seed log is read at most this many times, this many
// seconds apart.
const JOB_LOG_READS = 12;
const JOB_LOG_POLL_SEC = 5;

const COMMITTED = 'Error: seed job job-1 succeeded and may have'
    + ' committed; read everything it printed, any sign-ins'
    + ' included, in its log in the Render dashboard';

function render(
    argv: readonly string[],
    stdout: unknown,
): ToolAnswer {
    return {
        tool: 'render',
        argv,
        status: 0,
        stdout: JSON.stringify(stdout),
    };
}

function discoveryTable(
    services: readonly ServiceRow[],
): ToolAnswer[] {
    return [
        render(['postgres', 'list'], [{
            postgres: {
                id: 'dpg-stub',
                name: 'db',
                owner: { id: 'tea-stub' },
            },
        }]),
        render(['services'], services.map((row) => ({
            service: {
                id: row.id,
                name: row.name,
                type: row.type,
                serviceDetails: { runtime: row.runtime },
            },
        }))),
    ];
}

const DISCOVERY_CALLS = [
    'render postgres list -o json',
    'render services -o json',
];

// The owner's jobs, listed before a gun creates its own.
const UNENDED_CHECK_CALL = `render jobs list ${OWNER.id} -o json`;

function seedLog(lines: readonly string[]): ToolAnswer {
    return render(['logs'], lines.map((message) => ({ message })));
}

// Each answer the owner jobs need, on the owner service
// only: a call that names the web service gets no answer,
// and neither does a start command split into several words.
function ownerTable(startCommand: string): RenderTable {
    return [
        ...discoveryTable([WEB, OWNER]),
        render(
            ['jobs', 'create', OWNER.id, '--start-command', startCommand],
            { id: 'job-1', createdAt: JOB_CREATED_AT },
        ),
        render(['jobs', 'list', OWNER.id], [
            { id: 'job-1', status: 'succeeded' },
        ]),
        seedLog([SEED_REVEAL_HEADER, SIGN_IN, ROOT_LINE]),
        render(['restart', WEB.id], {}),
        {
            tool: 'sleep',
            argv: [String(JOB_LOG_POLL_SEC)],
            status: 0,
            stdout: '',
        },
    ];
}

type Gun = {
    readonly name: string;
    readonly script: string;
    readonly args: string[];
    readonly startCommand: string;
};

const GUNS: readonly Gun[] = [
    {
        name: 'wipe',
        script: './bin/postgres-wipe',
        args: ['--postgres', 'render', 'rnd_stub'],
        startCommand: renderWipeStartCommand(),
    },
    {
        name: 'seed',
        script: './bin/postgres-seed',
        args: ['--postgres', 'render', 'rnd_stub', '--mock-data'],
        startCommand: OWNER_SEED_START,
    },
];

const WIPE_GUN = GUNS[0]!;
const SEED_GUN = GUNS[1]!;

function linesStarting(
    log: readonly string[],
    prefix: string,
): string[] {
    return log.filter((line) => line.startsWith(prefix));
}

function jobCreates(
    argvs: readonly (readonly string[])[],
): (readonly string[])[] {
    return argvs.filter((argv) =>
        argv[0] === 'render' && argv[1] === 'jobs'
        && argv[2] === 'create');
}

// The start command is one argv word, `$` unexpanded.
function ownerJobCreate(startCommand: string): string[] {
    return [
        'render', 'jobs', 'create', OWNER.id,
        '--start-command', startCommand,
        '--confirm', '-o', 'json',
    ];
}

function linesNaming(
    log: readonly string[],
    id: string,
): string[] {
    return log.filter((line) => line.split(' ').includes(id));
}

Deno.test('wipe render runs its job on the owner service',
async () => {
    const result = await renderStubRun(
        WIPE_GUN.script,
        WIPE_GUN.args,
        ownerTable(WIPE_GUN.startCommand),
    );
    assertStrictEquals(result.status, 0, result.stderr);
    assertEquals(jobCreates(result.argvs), [
        ownerJobCreate(renderWipeStartCommand()),
    ]);
    assertEquals(linesNaming(result.log, WEB.id), []);
});

Deno.test('seed render runs its job on the owner service',
async () => {
    const result = await renderStubRun(
        SEED_GUN.script,
        SEED_GUN.args,
        ownerTable(SEED_GUN.startCommand),
    );
    assertStrictEquals(result.status, 0, result.stderr);
    assertEquals(jobCreates(result.argvs), [
        ownerJobCreate(OWNER_SEED_START),
    ]);
    assertStrictEquals(
        result.stdout,
        `${SEED_REVEAL_HEADER}\n${SIGN_IN}\n`,
    );
});

// The seed restarts the web service it serves from, and
// names it nowhere else.
Deno.test('seed render restarts the web service',
async () => {
    const result = await renderStubRun(
        SEED_GUN.script,
        SEED_GUN.args,
        ownerTable(SEED_GUN.startCommand),
    );
    assertStrictEquals(result.status, 0, result.stderr);
    assertEquals(linesNaming(result.log, WEB.id), [
        `render restart ${WEB.id} --confirm -o json`,
    ]);
});

const NOT_DOCKER: ServiceRow = { ...OWNER, runtime: 'node' };

const OWNER_REFUSALS: readonly {
    readonly name: string;
    readonly services: readonly ServiceRow[];
    readonly stderr: RegExp;
}[] = [
    {
        name: 'no cron job service',
        services: [WEB],
        stderr: /expected exactly one cron job service, found 0\n/,
    },
    {
        name: 'two cron job services',
        services: [
            WEB,
            { ...OWNER, id: 'crn-a', name: 'owner-a' },
            { ...OWNER, id: 'crn-b', name: 'owner-b', type: 'cron' },
        ],
        stderr: new RegExp(
            'expected exactly one cron job service, found 2\n'
            + '  owner-a \\(crn-a\\)\n'
            + '  owner-b \\(crn-b\\)\n',
        ),
    },
    {
        name: 'a cron job service not on Docker',
        services: [WEB, NOT_DOCKER],
        stderr: /cron job service runtime is node, not docker\n/,
    },
];

for (const gun of GUNS) {
    for (const refusal of OWNER_REFUSALS) {
        Deno.test(`${gun.name} render refuses ${refusal.name}`,
        async () => {
            const result = await renderStubRun(
                gun.script,
                gun.args,
                discoveryTable(refusal.services),
            );
            assertStrictEquals(result.status, 1, result.stderr);
            assertMatch(result.stderr, refusal.stderr);
            assertEquals(result.log, DISCOVERY_CALLS);
        });
    }
}

// Not 1, so a gun that passes the CLI's status through
// cannot pass for one that exits 1 by name.
const CLI_FAILED_STATUS = 2;

// The table with every answer whose argv begins with
// `words` failing, as the CLI does when a call is refused.
function failing(
    table: RenderTable,
    words: readonly string[],
): RenderTable {
    return table.map((answer) =>
        words.every((word, at) => answer.argv[at] === word)
            ? { ...answer, status: CLI_FAILED_STATUS }
            : answer);
}

Deno.test('a failed owner job create names its step',
async () => {
    const table = failing(
        ownerTable(WIPE_GUN.startCommand), ['jobs', 'create'],
    );
    const result = await renderStubRun(
        WIPE_GUN.script, WIPE_GUN.args, table,
    );
    assertStrictEquals(result.status, 1, result.stderr);
    assertMatch(
        result.stderr,
        /Error: wipe job create on crn-owner failed\n/,
    );
    assertEquals(linesStarting(result.log, 'render jobs list'), [
        UNENDED_CHECK_CALL,
    ]);
});

// The wait's list, after the refusal's own has passed.
Deno.test('a failed owner job list names its step',
async () => {
    const table = answering(ownerTable(WIPE_GUN.startCommand), {
        ...render(['jobs', 'list', OWNER.id], []),
        then: [{ status: CLI_FAILED_STATUS, stdout: '' }],
    });
    const result = await renderStubRun(
        WIPE_GUN.script, WIPE_GUN.args, table,
    );
    assertStrictEquals(result.status, 1, result.stderr);
    assertMatch(
        result.stderr,
        /Error: wipe job job-1 list on crn-owner failed\n/,
    );
});

// Each Render call a gun makes exits 1 naming its step, and
// the id it acted on, when the CLI refuses it; no later step
// runs.
const STEP_FAILURES: readonly {
    readonly step: string;
    readonly gun: Gun;
    readonly words: readonly string[];
    readonly stderr: RegExp;
    readonly calls: readonly string[];
}[] = [
    {
        step: 'Postgres list',
        gun: WIPE_GUN,
        words: ['postgres', 'list'],
        stderr: /Error: Postgres list failed\n/,
        calls: ['render postgres list -o json'],
    },
    {
        step: 'services list',
        gun: WIPE_GUN,
        words: ['services'],
        stderr: /Error: services list failed\n/,
        calls: DISCOVERY_CALLS,
    },
];

for (const failure of STEP_FAILURES) {
    Deno.test(`a failed ${failure.step} names its step`,
    async () => {
        const result = await renderStubRun(
            failure.gun.script,
            failure.gun.args,
            failing(
                ownerTable(failure.gun.startCommand),
                failure.words,
            ),
        );
        assertStrictEquals(result.status, 1, result.stderr);
        assertMatch(result.stderr, failure.stderr);
        assertEquals(result.log, failure.calls);
    });
}

Deno.test('a failed seed log read names its job',
async () => {
    const result = await renderStubRun(
        SEED_GUN.script,
        SEED_GUN.args,
        failing(ownerTable(SEED_GUN.startCommand), ['logs']),
    );
    assertStrictEquals(result.status, 1, result.stderr);
    assertMatch(result.stderr, /Error: seed job job-1 logs failed\n/);
    assertStrictEquals(result.stdout, '');
    assertEquals(linesStarting(result.log, 'render restart'), []);
});

Deno.test('a failed web restart names its service',
async () => {
    const result = await renderStubRun(
        SEED_GUN.script,
        SEED_GUN.args,
        failing(ownerTable(SEED_GUN.startCommand), ['restart']),
    );
    assertStrictEquals(result.status, 1, result.stderr);
    assertMatch(result.stderr, /Error: restart of srv-web failed\n/);
    assertEquals(linesStarting(result.log, 'render restart'), [
        `render restart ${WEB.id} --confirm -o json`,
    ]);
});

// The table with `replacing`'s answer in place of the one for
// the same call.
function answering(
    table: RenderTable,
    replacing: ToolAnswer,
): RenderTable {
    return table.map((answer) =>
        answer.tool === replacing.tool
            && answer.argv.join(' ') === replacing.argv.join(' ')
            ? replacing
            : answer);
}

Deno.test('seed render reads its log from the job\'s creation',
async () => {
    const result = await renderStubRun(
        SEED_GUN.script,
        SEED_GUN.args,
        ownerTable(SEED_GUN.startCommand),
    );
    assertStrictEquals(result.status, 0, result.stderr);
    assertEquals(
        result.argvs.filter((argv) => argv[1] === 'logs'),
        [[
            'render', 'logs', '--resources', 'job-1',
            '--start', JOB_LOG_START,
            '--direction', 'forward', '--limit', '100', '-o', 'json',
        ]],
    );
});

// After the seed committed, a log the gun cannot use names the
// job and says where its sign-ins are; nothing restarts.
const SEED_LOG_FAILURES: readonly {
    readonly name: string;
    readonly lines: readonly string[];
    readonly stderr: string;
    readonly reads: number;
}[] = [
    {
        name: 'without the sign-ins',
        lines: [ROOT_LINE],
        stderr: 'Error: seed job job-1 log lacks the sign-ins',
        reads: 1,
    },
    {
        name: 'without the root line',
        lines: [SEED_REVEAL_HEADER, SIGN_IN],
        stderr: 'Error: seed job job-1 log lacks'
            + ' "root":"/migrations/0000-root"'
            + ` after ${JOB_LOG_READS} reads`,
        reads: JOB_LOG_READS,
    },
];

for (const failure of SEED_LOG_FAILURES) {
    Deno.test(`a seed log ${failure.name} names its job`,
    async () => {
        const result = await renderStubRun(
            SEED_GUN.script,
            SEED_GUN.args,
            answering(
                ownerTable(SEED_GUN.startCommand),
                seedLog(failure.lines),
            ),
        );
        assertStrictEquals(result.status, 1, result.stderr);
        assertEquals(
            result.stderr.trimEnd().split('\n').slice(-2),
            [failure.stderr, COMMITTED],
        );
        assertStrictEquals(
            linesStarting(result.log, 'render logs').length,
            failure.reads,
        );
        assertEquals(linesStarting(result.log, 'render restart'), []);
    });
}

// A jobs list the wait cannot read names the job, the service
// it was listed on, and what is wrong.
for (const stdout of ['not json', '{}', '[{"id":"job-1"}]']) {
    Deno.test(`an owner job list answering ${stdout} names its job`,
    async () => {
        const result = await renderStubRun(
            WIPE_GUN.script,
            WIPE_GUN.args,
            answering(ownerTable(WIPE_GUN.startCommand), {
                ...render(['jobs', 'list', OWNER.id], []),
                then: [{ status: 0, stdout }],
            }),
        );
        assertStrictEquals(result.status, 1, result.stderr);
        assertStrictEquals(
            result.stderr,
            'Error: wipe job job-1 list on crn-owner is not'
                + ' readable\n',
        );
    });
}

// The key reaches the render CLI alone, never deno or another
// child, even when the operator's shell exports one of its own.
for (const gun of GUNS) {
    Deno.test(`${gun.name} render hands the key to render alone`,
    async () => {
        const result = await renderStubRunWithAmbientKey(
            gun.script,
            gun.args,
            ownerTable(gun.startCommand),
        );
        assertStrictEquals(result.status, 0, result.stderr);
        assertEquals(
            result.keyHolders,
            linesStarting(result.log, 'render ').map(() => 'render'),
        );
    });
}

// A job still running on the owner service (a seed whose wait
// timed out, say) could commit after this gun's wipe or
// beside its seed: each gun refuses, as the deploy does,
// before it creates a job.
for (const gun of GUNS) {
    Deno.test(`${gun.name} render waits out a running owner job`,
    async () => {
        const result = await renderStubRun(
            gun.script,
            gun.args,
            answering(ownerTable(gun.startCommand), render(
                ['jobs', 'list', OWNER.id],
                [{ id: 'job-stray', status: 'running' }],
            )),
        );
        assertStrictEquals(result.status, 1, result.stderr);
        assertStrictEquals(
            result.stderr,
            'Error: owner job job-stray (running) has not ended;'
                + ' wait for it to end, then rerun\n',
        );
        assertEquals(result.log, [
            ...DISCOVERY_CALLS,
            UNENDED_CHECK_CALL,
        ]);
    });
}
