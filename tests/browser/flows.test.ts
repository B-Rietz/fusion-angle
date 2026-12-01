import { assert, assertStrictEquals } from '@std/assert';
import {
    useBrowser,
    withAdminPage,
    withHeldRequests,
    type Origin,
    type Page,
} from './fixtures.ts';
import { registryUrl } from
    '../../web-app/app/browser-drive.ts';
import {
    CANVAS,
    LAYOUT_TEST,
    NODE,
    ONBOARDING,
    nodeCount,
    nodeIdNamed,
    nodeSelector,
    openFlow as openDesigner,
} from './canvas.ts';

const browser = useBrowser();
const LEAD_TO_CLOSE = 'Lead-to-Close';
// The record the seed binds Lead-to-Close to.
const BOUND_RECORD = 'Customer Profile';
const PANEL_NAME = `document.querySelector(`
    + `'#flow-panel h2')?.textContent.trim()`;

// The id on the card whose title reads `name`.
function cardIdOf(page: Page, name: string): Promise<string> {
    return page.until<string>(
        `[...document.querySelectorAll('[data-flow-card]')]
            .find(c => c.querySelector('h3')?.textContent.trim()
                === ${JSON.stringify(name)})
            ?.getAttribute('data-flow-card') ?? false`,
        'a card for ' + name,
    );
}

function addressId(page: Page): Promise<string | null> {
    return page.evaluate<string | null>(
        `new URLSearchParams(location.search).get('id')`,
    );
}

async function openFlows(
    page: Page, origin: Origin, query = '',
): Promise<void> {
    await page.navigate(
        registryUrl(origin.baseUrl, 'flows', query),
    );
    await page.ready('flows');
    await page.until(
        `${PANEL_NAME} !== undefined`, 'a flow in the panel',
    );
}

function untilPanelNames(page: Page, name: string): Promise<unknown> {
    return page.until(
        `${PANEL_NAME} === ${JSON.stringify(name)}`,
        'the panel holds ' + name,
    );
}

function untilDrawn(page: Page): Promise<unknown> {
    return page.waitFor('#flow-preview svg .flow-node');
}

Deno.test(
    'the flows page opens the first flow beside the list',
    async () => {
        await withAdminPage(browser.get(), async (page, origin) => {
            await openFlows(page, origin);
            const first = await page.evaluate<string>(
                `document.querySelector('[data-flow-card] h3')
                    .textContent.trim()`,
            );
            await untilPanelNames(page, first);
            await untilDrawn(page);
            assert(await page.evaluate<boolean>(
                `document.querySelector('[data-flow-card]')
                    .getAttribute('aria-current') === 'true'`,
            ));
            assertStrictEquals(
                await page.evaluate<number>(
                    `document.querySelectorAll(
                        '[data-flow-card][aria-current]').length`,
                ),
                1,
            );
        });
    },
);

Deno.test(
    'the address names the flow the panel opens, drawn'
    + ' read-only with its readiness',
    async () => {
        await withAdminPage(browser.get(), async (page, origin) => {
            await openFlows(page, origin);
            const id = await cardIdOf(page, LAYOUT_TEST);
            await openFlows(page, origin, 'id=' + id);
            await untilPanelNames(page, LAYOUT_TEST);
            await untilDrawn(page);
            assertStrictEquals(
                await page.evaluate<string>(
                    `document.querySelector('[data-flow-readiness]')
                        .getAttribute('data-flow-readiness')`,
                ),
                'not-ready',
            );
            // The drawing takes no focus and has no ports.
            assertStrictEquals(
                await page.evaluate<boolean>(
                    `document.querySelector('.flow-preview-canvas')
                        .inert`,
                ),
                true,
            );
            assertStrictEquals(
                await page.evaluate<number>(
                    `[...document.querySelectorAll(
                        '#flow-preview [data-connect-port]')]
                        .filter(p => p.getBoundingClientRect()
                            .width > 0).length`,
                ),
                0,
            );
            assert(
                (await page.evaluate<string>(
                    `document.querySelector('#flow-panel a.btn-primary')
                        .getAttribute('href')`,
                )).endsWith('flows/detail.html?flowId=' + id),
            );
        });
    },
);

// The colour each of the drawing's hazard glyphs of one
// tone paints with, and the colour the tone's token names.
function hazardColors(
    page: Page, tone: 'danger' | 'warning',
): Promise<{ token: string; glyphs: string[] }> {
    return page.evaluate(
        `(() => {
            const probe = document.createElement('span');
            probe.style.color = 'hsl(var(--${tone}))';
            document.body.append(probe);
            const token = getComputedStyle(probe).color;
            probe.remove();
            return {
                token,
                glyphs: [...document.querySelectorAll(
                    '#flow-preview .flow-node-${tone}')]
                    .map(g => getComputedStyle(g).color),
            };
        })()`,
    );
}

Deno.test(
    'the drawing wears the designer\'s hazard tones',
    async () => {
        await withAdminPage(browser.get(), async (page, origin) => {
            await openFlows(page, origin);
            // Layout Test has states with no members; two of
            // Lead-to-Close's have one member each.
            for (const [name, tone] of [
                [LAYOUT_TEST, 'danger'],
                [LEAD_TO_CLOSE, 'warning'],
            ] as const) {
                const id = await cardIdOf(page, name);
                await openFlows(page, origin, 'id=' + id);
                await untilPanelNames(page, name);
                await untilDrawn(page);
                const { token, glyphs } =
                    await hazardColors(page, tone);
                assert(glyphs.length > 0, `no ${tone} in ${name}`);
                for (const glyph of glyphs) {
                    assertStrictEquals(glyph, token);
                }
            }
        });
    },
);

const PANEL_TEXT =
    `document.querySelector('#flow-panel').textContent`;

Deno.test(
    'the panel names the record its flow is bound to',
    async () => {
        await withAdminPage(browser.get(), async (page, origin) => {
            await openFlows(page, origin);
            const bound = await cardIdOf(page, LEAD_TO_CLOSE);
            const unbound = await cardIdOf(page, LAYOUT_TEST);
            await openFlows(page, origin, 'id=' + bound);
            await untilPanelNames(page, LEAD_TO_CLOSE);
            assert(await page.evaluate<boolean>(
                `${PANEL_TEXT}.includes('Record: ${BOUND_RECORD}')`,
            ));
            await page.click(
                `[data-flow-card="${unbound}"] .flex-fill`,
            );
            await untilPanelNames(page, LAYOUT_TEST);
            assert(await page.evaluate<boolean>(
                `${PANEL_TEXT}.includes('No record bound')`,
            ));
        });
    },
);

Deno.test(
    'a flow whose record names cannot be read says so, and'
    + ' Try Again reads them',
    async () => {
        await withAdminPage(browser.get(), async (page, origin) => {
            await openFlows(page, origin);
            const id = await cardIdOf(page, LEAD_TO_CLOSE);
            await withHeldRequests(
                page,
                '*/record-types/*',
                (request) => request.method === 'GET',
                async (hold) => {
                    await page.navigate(registryUrl(
                        origin.baseUrl, 'flows', 'id=' + id,
                    ));
                    await hold.fail(await hold.next());
                    const retry = '#flow-panel [data-retry-btn]';
                    await page.waitFor(retry);
                    assertStrictEquals(
                        await page.evaluate<boolean>(
                            `${PANEL_TEXT}.includes('No record bound')`,
                        ),
                        false,
                    );
                    hold.stopHolding();
                    await page.click(retry);
                    await untilPanelNames(page, LEAD_TO_CLOSE);
                    assert(await page.evaluate<boolean>(
                        `${PANEL_TEXT}.includes(`
                        + `'Record: ${BOUND_RECORD}')`,
                    ));
                },
            );
        });
    },
);

Deno.test(
    'a card click opens its flow in the panel and names it'
    + ' in the address',
    async () => {
        await withAdminPage(browser.get(), async (page, origin) => {
            await openFlows(page, origin);
            const target = await cardIdOf(page, ONBOARDING);
            const other = await cardIdOf(page, LAYOUT_TEST);
            await openFlows(page, origin, 'id=' + other);
            await untilPanelNames(page, LAYOUT_TEST);
            await page.click(
                `[data-flow-card="${target}"] .flex-fill`,
            );
            await untilPanelNames(page, ONBOARDING);
            assertStrictEquals(await addressId(page), target);
            assert(await page.evaluate<boolean>(
                `location.pathname.endsWith('/flows/index.html')`,
            ));
            assert(await page.evaluate<boolean>(
                `document.querySelector('[data-flow-card="${target}"]')
                    .getAttribute('aria-current') === 'true'`,
            ));
        });
    },
);

Deno.test(
    'hovering a state in the designer fades what it does'
    + ' not touch',
    async () => {
        await withAdminPage(browser.get(), async (page, origin) => {
            await openFlows(page, origin);
            const id = await cardIdOf(page, LAYOUT_TEST);
            await page.navigate(registryUrl(
                origin.baseUrl, 'flow-detail', 'flowId=' + id,
            ));
            await page.ready('flow-detail');
            const deep = '.flow-canvas [data-node-id][aria-label='
                + '"Deep Review"]';
            await page.waitFor(deep);
            await page.hover(await page.center(deep));
            await page.until(
                `document.querySelector('svg.flow-canvas')
                    .classList.contains('flow-focusing')`,
                'the canvas focusing',
            );
            // Deep Review, Triage before it, the four panels
            // after it; the five transitions between them.
            assertStrictEquals(
                await page.evaluate<number>(
                    `document.querySelectorAll(
                        '.flow-canvas .flow-node.flow-lit').length`,
                ),
                6,
            );
            assertStrictEquals(
                await page.evaluate<number>(
                    `document.querySelectorAll(
                        '.flow-canvas .flow-edge.flow-lit').length`,
                ),
                5,
            );
            const wrap = await page.rect('.flow-canvas-wrap');
            await page.hover({ x: wrap.x + 4, y: wrap.y + 4 });
            await page.hover({ x: 4, y: 4 });
            await page.until(
                `!document.querySelector('svg.flow-canvas')
                    .classList.contains('flow-focusing')`,
                'the focus cleared',
            );
        });
    },
);

// How many of the elements paint under half opacity. A
// hovered state paints at 0.85, so it is never one of them.
function fadedCount(selector: string): string {
    return `[...document.querySelectorAll(`
        + `${JSON.stringify(selector)})].filter(el => `
        + `Number(getComputedStyle(el).opacity) < 0.5).length`;
}

Deno.test(
    'a focused state fades every other state and transition,'
    + ' the Create state\'s among them',
    async () => {
        await withAdminPage(browser.get(), async (page, origin) => {
            await openDesigner(page, origin, LAYOUT_TEST);
            const states = await nodeCount(page);
            // The Create state's transition is drawn with no
            // .flow-edge; data-edge-ref marks every one.
            const transitions = await page.evaluate<number>(
                `document.querySelectorAll(
                    '${CANVAS} [data-edge-ref]').length`,
            );
            await page.hover(await page.center(nodeSelector(
                await nodeIdNamed(page, 'Deep Review'),
            )));
            // Six states and five transitions stay lit.
            await page.until(
                `${fadedCount(`${CANVAS} ${NODE}`)} === ${states - 6}`,
                'every other state faded',
            );
            await page.until(
                `${fadedCount(`${CANVAS} [data-edge-ref]`)}`
                + ` === ${transitions - 5}`,
                'every other transition faded',
            );
        });
    },
);

Deno.test(
    'the designer\'s back button reopens the list on its flow',
    async () => {
        await withAdminPage(browser.get(), async (page, origin) => {
            await openFlows(page, origin);
            const id = await cardIdOf(page, LAYOUT_TEST);
            await page.navigate(registryUrl(
                origin.baseUrl, 'flow-detail', 'flowId=' + id,
            ));
            await page.ready('flow-detail');
            await page.click('#flow-back-btn');
            await page.ready('flows');
            await untilPanelNames(page, LAYOUT_TEST);
            assertStrictEquals(await addressId(page), id);
        });
    },
);
