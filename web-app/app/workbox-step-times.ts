import type { GraphNode, Id } from '../../shared/types.ts';
import type { RequestContext } from
    '../../client/request-context.ts';
import {
    getWorkOrderVersions,
    projectTransitions,
    workOrderEventsOf,
    type TransitionEvent,
    type WorkOrder,
} from '../../client/work-orders-queries.ts';
import {
    buildFlowStats,
    FLOW_STATS_WINDOW_DAYS,
} from './flow-stats-aggregate.ts';

// How long work usually spends at one step, as Flow
// Statistics measures it.
export interface StepTime {
    readonly stepName: string;
    readonly meanSeconds: number;
    readonly sdSeconds: number;
    readonly visits: number;
}

// Every timed step among the nodes given, by node.
export function stepTimesOf(
    nodes: readonly GraphNode[],
    transitions: readonly TransitionEvent[],
    nowMs: number,
): ReadonlyMap<Id, StepTime> {
    const model = buildFlowStats({
        nodes,
        edges: [],
        transitions,
        nowMs,
        windowDays: FLOW_STATS_WINDOW_DAYS,
        memberNameById: new Map(),
    });
    const times = new Map<Id, StepTime>();
    for (const stat of model.nodes) {
        if (stat.avgSeconds === null || stat.sdSeconds === null) {
            continue;
        }
        times.set(stat.id, {
            stepName: stat.displayName,
            meanSeconds: stat.avgSeconds,
            sdSeconds: stat.sdSeconds,
            visits: stat.visitsInWindow,
        });
    }
    return times;
}

// The usual time at each step of the flows the named steps
// belong to, from one versions read per work order in
// those flows. Any read that fails fails the whole answer:
// a baseline missing some history would mislead.
export async function getStepTimes(
    ctx: RequestContext,
    workOrders: readonly WorkOrder[],
    nodeIds: ReadonlySet<Id>,
    nowMs: number,
): Promise<ReadonlyMap<Id, StepTime>> {
    const related = workOrders.filter((wo) =>
        wo.flowGraph.nodes.some((node) => nodeIds.has(node.id)));
    // Every read settles before this call does: a rejection
    // must not leave its siblings running past the caller.
    const reads = await Promise.allSettled(
        related.map((wo) => getWorkOrderVersions(ctx, wo.id)),
    );
    const transitions: TransitionEvent[] = [];
    for (const [index, read] of reads.entries()) {
        if (read.status === 'rejected') {
            throw read.reason;
        }
        transitions.push(...projectTransitions(
            related[index]!.id, workOrderEventsOf(read.value),
        ));
    }
    // Node ids are unique across flows, so one pass over
    // every related flow's history answers for all of them.
    const nodes = new Map<Id, GraphNode>();
    for (const wo of related) {
        for (const node of wo.flowGraph.nodes) {
            nodes.set(node.id, node);
        }
    }
    return stepTimesOf([...nodes.values()], transitions, nowMs);
}
