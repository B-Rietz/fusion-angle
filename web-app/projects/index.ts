import {
    $, $$, $required, getRequiredAttribute,
} from '../app/dom.ts';
import { createPageAbort } from '../app/page-lifecycle.ts';
import {
    buildSkeleton,
    loadInto,
} from '../app/loading-states.ts';
import { subscribeOnce } from '../../client/channels.ts';
import { handlePageLoadError } from '../app/page-loader.ts';
import { ICON_SIZE, iconFolderKanban } from '../app/icons.ts';
import { showToast } from '../app/toast.ts';
import { getHref, putAddress } from
    '../app/adapters/location.ts';
import { projectAddress } from '../app/project-address.ts';
import {
    initProjectPanel,
    openProject,
    openProjectId,
    projectIsEditing,
    projectHoldsInput,
    reloadProject,
} from './project-panel.ts';
import {
    getProjects,
    projectOf,
    putProjectPosition,
    subscribeProjectChanges,
    subscribeProjectScoreChanges,
    subscribeObjectiveChanges,
} from '../../client/index.ts';
import { sessionContext } from '../app/client.ts';
import type { RequestContext } from '../../client/request-context.ts';
import {
    isProjectState,
    type Project,
} from '../../shared/types.ts';
import { getProjectsScoreColumn } from '../app/scoring-aggregate.ts';
import {
    ProjectListPresenter,
    buildInitialProjectListState,
    applyProjectListUpdate,
    applyProjectFilterToggle,
    applyProjectSortToggle,
    type ProjectListState,
} from '../app/presenters/index.ts';
import {
    initDragReorder,
} from '../app/drag-reorder.ts';

const { signal } = createPageAbort();

type ScoreRow = Awaited<
    ReturnType<typeof getProjectsScoreColumn>
>[number];

let projectState: ProjectListState | null = null;
let scoreMap: Map<string, ScoreRow> = new Map();
let projectListEl: HTMLElement | null = null;
let projectBadgesEl: HTMLElement | null = null;
let projectSortControlsEl: HTMLElement | null = null;
let panelEl: HTMLElement | null = null;

const MOBILE_MEDIA_QUERY = '(max-width: 767px)';
const EDITING_NOTICE = 'Save or cancel your changes first';

async function loadScoreMap(
    ctx: RequestContext,
): Promise<Map<string, ScoreRow>> {
    const scoreColumn =
        await getProjectsScoreColumn(ctx);
    return new Map(
        scoreColumn.map(
            s => [s.projectId, s],
        ),
    );
}

export async function init(
    params?: Record<string, string>,
): Promise<void> {
    const listEl = $required(
        '#projects-list', document,
    );
    panelEl = $required('#project-panel', document);
    // The named project's read, so the page is ready once
    // both sides have painted.
    let opened: Promise<void> = Promise.resolve();

    const ctx = sessionContext();
    await loadInto({
        container: listEl,
        skeleton: buildSkeleton('card-list', 4),
        // Match the refresh idiom: projects + scores in
        // one wave. Return Project[] so the empty-state
        // arc still sees an empty list as empty.
        fetch: async () => {
            const [projects, scores] =
                await Promise.all([
                    getProjects(ctx),
                    loadScoreMap(ctx),
                ]);
            scoreMap = scores;
            return projects;
        },
        retry: () => init(params),
        emptyState: {
            icon: iconFolderKanban(ICON_SIZE['2xl'], ''),
            title: 'No Projects Yet',
            description:
                'Ideas, when promoted, become a project.',
            action: {
                label: 'Create Idea',
                href: '../ideas/create.html',
            },
            onEmpty: () => {
                panelEl?.classList.add('hidden');
                subscribeOnce(
                    subscribeProjectChanges,
                    () => init(params),
                    err => handlePageLoadError('projects', err),
                );
            },
        },
        onData: projects => {
            opened = onProjectsLoaded(
                projects, listEl, params,
            );
        },
    });
    await opened;
}

// The address names the project to open; with none named, or
// one not listed, the first card opens.
function onProjectsLoaded(
    projects: Project[],
    listEl: HTMLElement,
    params: Record<string, string> | undefined,
): Promise<void> {
    // scoreMap already filled by the boot fetch wave.
    const panel = $required('#project-panel', document);
    panel.classList.remove('hidden');
    initProjectPanel(panel, signal);

    projectState =
        buildInitialProjectListState(projects);
    projectListEl = listEl;
    projectBadgesEl = $(
        '#status-badges', document,
    );
    projectSortControlsEl = $(
        '#sort-controls', document,
    );

    rerenderProjects();
    if (projectBadgesEl) {
        projectBadgesEl.addEventListener(
            'click', onBadgeClick,
            { signal },
        );
    }
    if (projectSortControlsEl) {
        projectSortControlsEl.addEventListener(
            'click', onSortClick,
            { signal },
        );
    }
    listEl.addEventListener(
        'click', onCardClick,
        { signal },
    );
    listEl.addEventListener(
        'keydown', onCardKey,
        { signal },
    );

    subscribeProjectChanges(() => void refresh());
    subscribeProjectScoreChanges(() => void refreshScores());
    subscribeObjectiveChanges(() => void refreshScores());

    initDragReorder(
        listEl,
        '[data-project-card]',
        'data-project-card',
        async (id, newPosition) => {
            if (!projectState) return;
            const project = projectState.projects
                .find(p => p.idForLink() === id);
            if (!project) return;
            const saved = await putProjectPosition(
                sessionContext(), project.message, newPosition,
            );
            // The next drag of this card latches the head this
            // save made, not the one it replaced.
            if (!projectState) return;
            projectState = applyProjectListUpdate(
                projectState,
                projectState.projects.map(p =>
                    p.idForLink() === id ? projectOf(saved) : p),
            );
        },
    );

    const named = params?.id;
    const id = named !== undefined && isListed(named)
        ? named
        : firstCardId();
    if (id === null) return Promise.resolve();
    const opened = openProject(id);
    markOpenProject();
    return opened;
}

function isListed(id: string): boolean {
    return projectState?.projects.some(
        p => p.idForLink() === id,
    ) ?? false;
}

function firstCardId(): string | null {
    if (!projectListEl) return null;
    const card = $('[data-project-card]', projectListEl);
    return card === null
        ? null
        : getRequiredAttribute(card, 'data-project-card');
}

// A write here or in another tab: list again, then read the
// open project again. One that is gone gives way to the
// first card, unless its form is open.
async function refresh(): Promise<void> {
    const ctx = sessionContext();
    const [projects, scores] = await Promise.all([
        getProjects(ctx),
        loadScoreMap(ctx),
    ]);
    projectState = applyProjectListUpdate(
        projectState!, projects,
    );
    scoreMap = scores;
    rerenderProjects();
    const open = openProjectId();
    if (open !== null && isListed(open)) {
        await reloadProject();
        return;
    }
    if (projectIsEditing()) return;
    const first = firstCardId();
    if (first === null) {
        panelEl?.replaceChildren();
        return;
    }
    putAddress(projectAddress(getHref(), first));
    const opened = openProject(first);
    markOpenProject();
    await opened;
}

// A score or an objective changed: the cards' impact and the
// open project's objectives follow.
async function refreshScores(): Promise<void> {
    scoreMap = await loadScoreMap(sessionContext());
    rerenderProjects();
    await reloadProject();
}

function rerenderProjects(): void {
    const presenter = new ProjectListPresenter(
        projectState!, scoreMap,
    );
    if (projectBadgesEl) {
        presenter.renderBadges(projectBadgesEl);
    }
    if (projectSortControlsEl) {
        presenter.renderSortControls(
            projectSortControlsEl,
        );
    }
    // A repaint replaces the cards: a card whose link held
    // focus hands it to its project's card.
    const focused = focusedCardId();
    presenter.renderList(projectListEl!);
    if (focused !== null) {
        const card = cardOf(focused);
        if (card) focusCard(card, { preventScroll: true });
    }
    markOpenProject();
}

function focusedCardId(): string | null {
    const active = document.activeElement;
    if (
        !(active instanceof Element)
        || !projectListEl?.contains(active)
    ) return null;
    return active.closest('[data-project-card]')
        ?.getAttribute('data-project-card') ?? null;
}

function cardOf(id: string): HTMLElement | undefined {
    if (!projectListEl) return undefined;
    return $$('[data-project-card]', projectListEl).find(
        (card) =>
            card.getAttribute('data-project-card') === id,
    );
}

function focusCard(card: Element, options: FocusOptions): void {
    card.querySelector<HTMLElement>('a[href]')?.focus(options);
}

// The card whose project the panel holds carries
// aria-current; no other card does.
function markOpenProject(): void {
    if (!projectListEl) return;
    const openId = openProjectId();
    for (
        const card of $$('[data-project-card]', projectListEl)
    ) {
        if (card.getAttribute('data-project-card') === openId) {
            card.setAttribute('aria-current', 'true');
        } else {
            card.removeAttribute('aria-current');
        }
    }
}

function onSortClick(e: MouseEvent): void {
    if (
        !(e.target instanceof HTMLElement)
    ) return;
    const toggle = e.target.closest<HTMLElement>(
        '[data-sort-toggle]',
    );
    if (!toggle) return;
    projectState = applyProjectSortToggle(
        projectState!,
    );
    rerenderProjects();
}

function onBadgeClick(e: MouseEvent): void {
    if (
        !(e.target instanceof HTMLElement)
    ) return;
    const badge = e.target.closest<HTMLElement>(
        '[data-state]',
    );
    if (!badge) return;
    const s = getRequiredAttribute(badge, 'data-state');
    if (!isProjectState(s)) return;
    projectState = applyProjectFilterToggle(
        projectState!, s,
    );
    rerenderProjects();
}

// A plain click on a card opens its project in the panel; a
// modified click on its title follows the link, as any link
// does.
function onCardClick(e: MouseEvent): void {
    if (
        !(e.target instanceof Element)
    ) return;
    // The reorder handle is not navigation.
    if (e.target.closest('.drag-handle')) return;
    const card = e.target
        .closest<HTMLElement>(
            '[data-project-card]',
        );
    if (!card) return;
    if (e.target.closest('a[href]') && isModified(e)) return;
    e.preventDefault();
    // The arrow keys walk on from the card that holds focus.
    focusCard(card, { preventScroll: true });
    selectProject(
        getRequiredAttribute(card, 'data-project-card'),
    );
}

// Up and down walk the cards as the list draws them,
// stopping at either end. Each step opens its project,
// except where opening would cost the person something: an
// open form, an unsaved slider, or a phone's scroll away
// from the list. There only focus moves, and Enter opens.
function onCardKey(e: KeyboardEvent): void {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    if (isModified(e) || !projectListEl) return;
    if (!(e.target instanceof Element)) return;
    // The reorder handle's arrows move its card.
    if (e.target.closest('.drag-handle')) return;
    const card = e.target.closest('[data-project-card]');
    if (!card) return;
    e.preventDefault();
    const cards = $$('[data-project-card]', projectListEl);
    const step = e.key === 'ArrowDown' ? 1 : -1;
    const at = cards.findIndex((each) => each === card);
    const next = cards[at + step];
    if (next === undefined) return;
    focusCard(next, {});
    if (
        matchMedia(MOBILE_MEDIA_QUERY).matches
        || projectHoldsInput()
    ) {
        return;
    }
    selectProject(
        getRequiredAttribute(next, 'data-project-card'),
    );
}

// An open form is never dropped by picking another project.
function selectProject(id: string): void {
    if (id !== openProjectId()) {
        if (projectIsEditing()) {
            showToast(EDITING_NOTICE, 'info');
            return;
        }
        void openProject(id);
        putAddress(projectAddress(getHref(), id));
        markOpenProject();
    }
    if (matchMedia(MOBILE_MEDIA_QUERY).matches) {
        panelEl?.scrollIntoView({ block: 'start' });
    }
}

function isModified(e: MouseEvent | KeyboardEvent): boolean {
    return e.metaKey || e.ctrlKey || e.shiftKey || e.altKey;
}
