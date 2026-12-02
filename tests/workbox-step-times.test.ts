import {
    assert,
    assertEquals,
    assertRejects,
} from '@std/assert';
import type { GraphNode } from '../shared/types.ts';
import {
    getWorkOrders,
    type TransitionEvent,
    type WorkOrder,
} from '../client/work-orders-queries.ts';
import { createHttpFacade } from '../client/http-facade.ts';
import { createAppClient } from '../web-app/app/client.ts';
import { getStepTimes, stepTimesOf } from
    '../web-app/app/workbox-step-times.ts';
import { TEST_GIT_SHA } from './fixtures/running-commit.ts';
import { STARK_ORGANIZATION } from
    '../api/mock-data/seed-constants.ts';
import {
    IN_PROCESS_ORIGIN,
    inPageContext,
    inProcessFetch,
    recordedContext,
} from './in-page-facade.ts';
import { seededMockDb } from './mock-seed.ts';
import { organizationToken } from './token-fixtures.ts';

const NOW_MS = Date.parse('2026-05-01T12:00:00.000Z');
const MINUTE_MS = 60_000;

function node(
    id: string,
    over: Partial<GraphNode> = {},
): GraphNode {
    return {
        id, name: id.toUpperCase(),
        positionX: 0, positionY: 0,
        isCreate: false, isArchive: false,
        memberIds: [], attributes: [], taskInstructions: '',
        ...over,
    };
}

const NODES = [
    node('c', { isCreate: true }),
    node('a', { name: 'Data Capture' }),
    node('b'),
    node('z', { isArchive: true }),
];

function at(minutesAgo: number): string {
    return new Date(NOW_MS - minutesAgo * MINUTE_MS).toISOString();
}

// A work order created into A at `start` minutes ago that
// left A for Archive `minutes` later.
function passedThroughA(
    id: string,
    start: number,
    minutes: number,
): TransitionEvent[] {
    return [
        { id: id + '-0', workOrderId: id, kind: 'creation',
          toNodeId: 'a', memberId: 'm', at: at(start) },
        { id: id + '-1', workOrderId: id, kind: 'step',
          fromNodeId: 'a', toNodeId: 'z', memberId: 'm',
          at: at(start - minutes) },
    ];
}

Deno.test('a step\'s usual time is the mean and spread of its'
+ ' visits', () => {
    const times = stepTimesOf(NODES, [
        ...passedThroughA('w1', 600, 2),
        ...passedThroughA('w2', 500, 4),
        ...passedThroughA('w3', 400, 6),
    ], NOW_MS);
    const a = times.get('a');
    assertEquals(a, {
        stepName: 'Data Capture',
        meanSeconds: 240,
        // sqrt(((120-240)² + 0 + (360-240)²) / 3) ≈ 98
        sdSeconds: 98,
        visits: 3,
    });
});

Deno.test('a step nobody has visited has no usual time', () => {
    const times = stepTimesOf(
        NODES, passedThroughA('w1', 600, 2), NOW_MS,
    );
    assertEquals(times.has('b'), false);
    assertEquals(times.has('c'), false);
    assertEquals(times.has('z'), false);
});

Deno.test('visits older than the stats window do not count',
() => {
    const days = 24 * 60;
    const times = stepTimesOf(NODES, [
        ...passedThroughA('old', 100 * days, 60),
        ...passedThroughA('new', 600, 2),
    ], NOW_MS);
    assertEquals(times.get('a')?.visits, 1);
    assertEquals(times.get('a')?.meanSeconds, 120);
});

const ONBOARDING = 'Customer Onboarding';

function inFlow(
    workOrders: readonly WorkOrder[],
    flowName: string,
): WorkOrder[] {
    return workOrders.filter(
        (wo) => wo.flowGraph.name === flowName,
    );
}

// The seeded Customer Onboarding flow's Data Capture step.
function dataCaptureOf(
    workOrders: readonly WorkOrder[],
): GraphNode {
    const step = inFlow(workOrders, ONBOARDING)[0]
        ?.flowGraph.nodes
        .find((each) => each.name === 'Data Capture');
    assert(step !== undefined, 'Data Capture is not seeded');
    return step;
}

function versionsPathOf(wo: WorkOrder): string {
    return '/api/organizations/' + STARK_ORGANIZATION
        + '/work-orders/' + wo.id + '/versions/';
}

Deno.test('usual times read one history for each work order'
+ ' in the named steps\' flows, and none beyond', async () => {
    const { ctx, sent } = recordedContext(
        await seededMockDb(), await organizationToken(),
    );
    const workOrders = await getWorkOrders(ctx);
    const onboarding = inFlow(workOrders, ONBOARDING);
    assert(
        onboarding.length < workOrders.length,
        'the seed holds no second flow to leave unread',
    );
    const step = dataCaptureOf(workOrders);
    const before = sent.length;
    const times = await getStepTimes(
        ctx, workOrders, new Set([step.id]), Date.now(),
    );
    assertEquals(
        sent.slice(before).map((request) => request.path)
            .toSorted(),
        onboarding.map(versionsPathOf).toSorted(),
    );
    assertEquals(times.get(step.id)?.stepName, 'Data Capture');
});

Deno.test('one unreadable history fails the usual times',
async () => {
    const db = await seededMockDb();
    const token = await organizationToken();
    const workOrders = await getWorkOrders(
        inPageContext(db, token),
    );
    const step = dataCaptureOf(workOrders);
    const unreadable = versionsPathOf(
        inFlow(workOrders, ONBOARDING)[0]!,
    );
    const reach = inProcessFetch(db);
    const ctx = createAppClient(createHttpFacade(
        IN_PROCESS_ORIGIN,
        (input, init) => {
            const request = new Request(input, init);
            return new URL(request.url).pathname === unreadable
                ? Promise.resolve(Response.json(
                    { error: 'unreadable' }, { status: 500 },
                ))
                : reach(request);
        },
        TEST_GIT_SHA,
    )).requestContext(token);
    await assertRejects(() => getStepTimes(
        ctx, workOrders, new Set([step.id]), Date.now(),
    ));
});
