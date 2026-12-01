import { assertEquals } from '@std/assert';
import type { GraphNode } from '../shared/types.ts';
import type { TransitionEvent } from
    '../client/work-orders-queries.ts';
import { stepTimesOf } from
    '../web-app/app/workbox-step-times.ts';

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
