import {
    $, $$, $required, getRequiredAttribute,
    populateIcons,
} from '../app/dom.ts';
import { createPageAbort } from '../app/page-lifecycle.ts';
import { html, setHtml } from '../app/safe-html.ts';
import { reportFault } from '../app/error-helpers.ts';
import {
    buildSkeleton,
    loadInto,
} from '../app/loading-states.ts';
import {
    bindCrossTab,
    subscribeOnce,
} from '../../client/channels.ts';
import { handlePageLoadError } from '../app/page-loader.ts';
import {
    ICON_SIZE,
    iconPlus, iconLightbulb,
} from '../app/icons.ts';
import { navigateTo } from '../app/navigation.ts';
import { showToast } from '../app/toast.ts';
import { getHref, putAddress } from
    '../app/adapters/location.ts';
import { ideaAddress } from '../app/idea-address.ts';
import {
    initIdeaPanel,
    openIdea,
    openIdeaId,
    ideaIsEditing,
    reloadIdea,
} from './idea-panel.ts';
import {
    getIdeas,
    getIdeaSubmissions,
    ideaOf,
    putIdea,
    subscribeIdeaChanges,
    type IdeaSubmission,
} from '../../client/index.ts';
import { sessionContext } from '../app/client.ts';
import {
    isIdeaState, documentFieldsOf, type Idea,
} from '../../shared/types.ts';
import {
    IdeaListPresenter,
    buildInitialIdeaListState,
    applyIdeaListUpdate,
    applyIdeaFilterToggle,
    applyIdeaSubmission,
    buildIdeaReadinessSlot,
    buildIdeaSubmitterSlot,
    type IdeaListState,
} from '../app/presenters/index.ts';
import {
    initDragReorder,
} from '../app/drag-reorder.ts';

const { signal } = createPageAbort();

let ideaState: IdeaListState | null = null;
let listEl: HTMLElement | null = null;
let badgesEl: HTMLElement | null = null;
let panelEl: HTMLElement | null = null;

const MOBILE_MEDIA_QUERY = '(max-width: 767px)';
const EDITING_NOTICE = 'Save or cancel your changes first';

export async function init(
    params?: Record<string, string>,
): Promise<void> {
    const listen = bindCrossTab();
    const teamListEl = $required(
        '#ideas-list', document,
    );
    const panel = $required('#idea-panel', document);
    // The named idea's read, so the page is ready once both
    // sides have painted.
    let opened: Promise<void> = Promise.resolve();

    const ctx = sessionContext();
    await loadInto({
        container: teamListEl,
        skeleton: buildSkeleton('card-list', 4),
        fetch: () => getIdeas(ctx),
        retry: () => init(params),
        emptyState: {
            icon: iconLightbulb(ICON_SIZE['2xl'], ''),
            title: 'No Ideas Yet',
            description:
                'Start innovating by creating'
                + ' your first idea.',
            action: {
                label: html`${iconPlus(ICON_SIZE.base, '')}
                    Create Your First Idea`,
                href: 'create.html',
            },
            onEmpty: () => {
                panel.classList.add('hidden');
                $(
                    '#create-idea-btn', document,
                )?.classList.add('hidden');
                // Same-tab notify() paints subscribers of
                // subscribeIdeaChanges. An empty list
                // waits for another tab's bell instead,
                // so a write in this tab does not wake it.
                subscribeOnce(
                    listen, init,
                    err => handlePageLoadError(
                        'ideas', err,
                    ),
                );
            },
        },
        onData: ideas => {
            opened = onIdeasLoaded(
                ideas, teamListEl, panel, params,
            );
        },
    });

    populateIcons([
        ['#create-btn-icon', iconPlus(ICON_SIZE.base, '')],
    ]);

    $('#create-idea-btn', document)
        ?.addEventListener(
            'click',
            () => navigateTo('idea-create'),
            { signal },
        );
    await opened;
}

// Each card's submission lands on its own read after the
// list paints; an idea already holding one keeps it.
function fillSubmissions(ideas: readonly Idea[]): void {
    if (!ideaState) return;
    const known = ideaState.submissions;
    const ctx = sessionContext();
    const pending = getIdeaSubmissions(
        ctx,
        ideas.map(idea => idea.idForLink())
            .filter(id => !known.has(id)),
    );
    let faulted = false;
    for (const [id, submission] of pending) {
        submission.then(
            settled => {
                if (!ideaState) return;
                ideaState = applyIdeaSubmission(
                    ideaState, id, settled,
                );
                paintSubmission(id, settled);
            },
            err => {
                if (faulted) return;
                faulted = true;
                reportFault(
                    ctx, 'Failed to load idea submissions', err,
                );
            },
        );
    }
}

function paintSubmission(
    id: string, submission: IdeaSubmission,
): void {
    const idea = ideaState?.ideas
        .find(i => i.idForLink() === id);
    if (!listEl || !idea) return;
    const submitter = $(
        `[data-idea-submitter="${id}"]`, listEl,
    );
    if (submitter) {
        setHtml(submitter, buildIdeaSubmitterSlot(submission));
    }
    const readiness = $(
        `[data-idea-readiness="${id}"]`, listEl,
    );
    if (readiness) {
        setHtml(
            readiness,
            buildIdeaReadinessSlot(idea, submission),
        );
    }
}

// The address names the idea to open; with none named, or
// one no longer listed, the first card opens.
function onIdeasLoaded(
    ideas: Idea[],
    teamListEl: HTMLElement,
    panel: HTMLElement,
    params: Record<string, string> | undefined,
): Promise<void> {
    // The button is static markup: the empty render hides it
    // (onEmpty) and a populated one shows it again, so the
    // empty→populated re-init keeps its CTA.
    $('#create-idea-btn', document)
        ?.classList.remove('hidden');
    ideaState = buildInitialIdeaListState(ideas);
    listEl = teamListEl;
    badgesEl = $(
        '#status-badges', document,
    );
    panelEl = panel;
    panel.classList.remove('hidden');
    initIdeaPanel(panel, signal);

    rerenderIdeas();
    fillSubmissions(ideas);
    if (badgesEl) {
        badgesEl.addEventListener(
            'click', onBadgeClick,
            { signal },
        );
    }
    listEl.addEventListener(
        'click', onCardClick,
        { signal },
    );

    subscribeIdeaChanges(() => void refresh());

    initDragReorder(
        listEl,
        '[data-idea-card]',
        'data-idea-card',
        async (id, newPosition) => {
            if (!ideaState) return;
            const held = ideaState.ideas
                .find(idea => idea.idForLink() === id);
            if (!held) return;
            const saved = await putIdea(
                sessionContext(), held.message,
                {
                    ...documentFieldsOf(held.message),
                    position: newPosition,
                },
            );
            // The next drag of this card latches the head this
            // save made, not the one it replaced.
            if (!ideaState) return;
            ideaState = applyIdeaListUpdate(
                ideaState,
                ideaState.ideas.map(idea =>
                    idea.idForLink() === id
                        ? ideaOf(saved)
                        : idea),
            );
        },
    );

    const named = params?.id;
    const id = named !== undefined && isListed(ideas, named)
        ? named
        : firstCardId();
    if (id === null) return Promise.resolve();
    const opened = openIdea(id);
    markOpenIdea();
    return opened;
}

function isListed(ideas: readonly Idea[], id: string): boolean {
    return ideas.some(idea => idea.idForLink() === id);
}

function firstCardId(): string | null {
    if (!listEl) return null;
    const card = $('[data-idea-card]', listEl);
    return card === null
        ? null
        : getRequiredAttribute(card, 'data-idea-card');
}

// A write here or in another tab: list again, then read the
// open idea again. An idea that has left the list, archived,
// gives way to the first card, unless its form is open.
async function refresh(): Promise<void> {
    if (!ideaState || !listEl) return;
    const updated = await getIdeas(
        sessionContext(),
    );
    ideaState = applyIdeaListUpdate(
        ideaState, updated,
    );
    rerenderIdeas();
    fillSubmissions(updated);
    const open = openIdeaId();
    if (open !== null && isListed(updated, open)) {
        await reloadIdea();
        return;
    }
    if (ideaIsEditing()) return;
    const first = firstCardId();
    if (first === null) {
        panelEl?.replaceChildren();
        return;
    }
    putAddress(ideaAddress(getHref(), first));
    const opened = openIdea(first);
    markOpenIdea();
    await opened;
}

function rerenderIdeas(): void {
    if (!ideaState || !listEl) return;
    const presenter =
        new IdeaListPresenter(ideaState);
    if (badgesEl) {
        presenter.renderBadges(badgesEl);
    }
    presenter.renderList(listEl);
    markOpenIdea();
}

// The card whose idea the panel holds carries aria-current;
// no other card does.
function markOpenIdea(): void {
    if (!listEl) return;
    const openId = openIdeaId();
    for (const card of $$('[data-idea-card]', listEl)) {
        if (card.getAttribute('data-idea-card') === openId) {
            card.setAttribute('aria-current', 'true');
        } else {
            card.removeAttribute('aria-current');
        }
    }
}

// A filter narrows the list only: the open idea stays open.
function onBadgeClick(e: MouseEvent): void {
    if (
        !ideaState || !badgesEl || !listEl
    ) return;
    if (
        !(e.target instanceof HTMLElement)
    ) return;
    const badge = e.target.closest<HTMLElement>(
        '[data-state]',
    );
    if (!badge) return;
    const s = getRequiredAttribute(badge, 'data-state');
    if (!isIdeaState(s)) return;
    ideaState = applyIdeaFilterToggle(
        ideaState, s,
    );
    rerenderIdeas();
}

// A plain click on a card opens its idea in the panel; a
// modified click on its title follows the link, as any link
// does. The card's Convert button goes to conversion.
function onCardClick(e: MouseEvent): void {
    if (
        !(e.target instanceof Element)
    ) return;
    // The reorder handle is not navigation.
    if (e.target.closest('.drag-handle')) return;
    const convertBtn = e.target
        .closest<HTMLElement>(
            '[data-idea-convert]',
        );
    if (convertBtn) {
        navigateTo('idea-convert', {
            ideaId: getRequiredAttribute(
                convertBtn,
                'data-idea-convert',
            ),
        });
        return;
    }
    const card = e.target.closest<HTMLElement>(
        '[data-idea-card]',
    );
    if (!card) return;
    if (e.target.closest('a[href]') && isModifiedClick(e)) {
        return;
    }
    e.preventDefault();
    selectIdea(getRequiredAttribute(card, 'data-idea-card'));
}

// An open form is never dropped by picking another idea.
function selectIdea(id: string): void {
    if (id !== openIdeaId()) {
        if (ideaIsEditing()) {
            showToast(EDITING_NOTICE, 'info');
            return;
        }
        void openIdea(id);
        putAddress(ideaAddress(getHref(), id));
        markOpenIdea();
    }
    if (matchMedia(MOBILE_MEDIA_QUERY).matches) {
        panelEl?.scrollIntoView({ block: 'start' });
    }
}

function isModifiedClick(e: MouseEvent): boolean {
    return e.metaKey || e.ctrlKey || e.shiftKey || e.altKey;
}
