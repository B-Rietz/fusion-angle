import { assert, assertStrictEquals } from '@std/assert';
import { useBrowser, withAdminPage, type Origin, type Page } from
    './fixtures.ts';
import { registryUrl } from
    '../../web-app/app/browser-drive.ts';

const browser = useBrowser();
// A seeded approved, baseline-scored Stark project: its
// actual sliders are live on first paint.
const CUSTOMER_SEGMENTATION = 'wqGTTFdYUGnmBxWCppmkOQ';
const PANEL_NAME = `document.querySelector(`
    + `'#project-panel h2')?.textContent.trim()`;
const CARD_IDS = `[...document.querySelectorAll(`
    + `'#projects-list [data-project-card]')]`
    + `.map(c => c.dataset.projectCard)`;
const OPEN_CARDS = `[...document.querySelectorAll(`
    + `'[data-project-card][aria-current]')]`
    + `.map(c => c.dataset.projectCard)`;
const TITLE_INPUT = `document.getElementById(`
    + `'project-edit-title')`;
const SAVE_SCORES = `document.querySelector(`
    + `'#project-panel [data-action="save-objectives"]')`;

function card(id: string): string {
    return `[data-project-card="${id}"]`;
}

function nameOnCard(id: string): string {
    return `document.querySelector('${card(id)} h3')`
        + `?.textContent.trim()`;
}

function addressId(page: Page): Promise<string | null> {
    return page.evaluate<string | null>(
        `new URLSearchParams(location.search).get('id')`,
    );
}

async function openProjects(
    page: Page, origin: Origin, query = '',
): Promise<void> {
    await page.navigate(
        registryUrl(origin.baseUrl, 'projects', query),
    );
    await page.ready('projects');
    await page.until(
        `${PANEL_NAME} !== undefined`, 'a project in the panel',
    );
}

async function untilPanelHolds(
    page: Page, id: string,
): Promise<void> {
    await page.until(
        `${PANEL_NAME} !== undefined`
        + ` && ${PANEL_NAME} === ${nameOnCard(id)}`,
        'the panel holds ' + id,
    );
}

// A long list puts most cards below the fold: scroll the
// card into view, then click its middle.
async function pick(page: Page, id: string): Promise<void> {
    await page.evaluate(
        `document.querySelector('${card(id)}')`
        + `.scrollIntoView({ block: 'center' })`,
    );
    await page.click(card(id));
}

// The panel's own buttons, wherever its scroll left them.
function press(page: Page, selector: string): Promise<unknown> {
    return page.evaluate(
        `document.querySelector(${JSON.stringify(selector)})`
        + `.click()`,
    );
}

function type(
    page: Page, selector: string, value: string,
): Promise<unknown> {
    return page.evaluate(
        `(() => { const i = document.querySelector(`
        + `${JSON.stringify(selector)});`
        + ` i.value = ${JSON.stringify(value)};`
        + ` i.dispatchEvent(new Event('input',`
        + ` { bubbles: true })); })()`,
    );
}

async function untilToast(page: Page, text: string): Promise<void> {
    await page.until(
        `[...document.querySelectorAll('.toast')]`
        + `.some(t => t.textContent.includes(`
        + `${JSON.stringify(text)}))`,
        'the toast ' + text,
    );
}

// Another tab's write, as this tab hears it.
async function ringBells(page: Page): Promise<void> {
    await page.evaluate(`(() => {
        const bus = new BroadcastChannel('fusion-angle:data');
        bus.postMessage({ kind: 'full' });
        bus.close();
    })()`);
}

Deno.test(
    'the projects page opens the first card beside the list',
    async () => {
        await withAdminPage(browser.get(), async (page, origin) => {
            await openProjects(page, origin);
            const [first] = await page.evaluate<string[]>(CARD_IDS);
            assert(first !== undefined);
            await untilPanelHolds(page, first);
            assertStrictEquals(
                await page.evaluate<string>(`${OPEN_CARDS}.join()`),
                first,
            );
            assertStrictEquals(await addressId(page), null);
        });
    },
);

Deno.test(
    'picking a project fills the panel and names it in the'
    + ' address',
    async () => {
        await withAdminPage(browser.get(), async (page, origin) => {
            await openProjects(page, origin);
            const [, second] = await page.evaluate<string[]>(
                CARD_IDS,
            );
            assert(second !== undefined);
            await pick(page, second);
            await untilPanelHolds(page, second);
            assertStrictEquals(await addressId(page), second);
            assertStrictEquals(
                await page.evaluate<string>(`${OPEN_CARDS}.join()`),
                second,
            );
            assert(await page.evaluate<boolean>(
                `location.pathname`
                + `.endsWith('/projects/index.html')`,
            ));
            await openProjects(page, origin, 'id=' + second);
            await untilPanelHolds(page, second);
        });
    },
);

Deno.test('an id that is not listed opens the first card', async () => {
    await withAdminPage(browser.get(), async (page, origin) => {
        await openProjects(page, origin, 'id=nothing-here');
        const [first] = await page.evaluate<string[]>(CARD_IDS);
        assert(first !== undefined);
        await untilPanelHolds(page, first);
    });
});

Deno.test('an open edit form keeps its project', async () => {
    await withAdminPage(browser.get(), async (page, origin) => {
        await openProjects(page, origin);
        const [first, second] = await page.evaluate<string[]>(
            CARD_IDS,
        );
        assert(first !== undefined && second !== undefined);
        await press(page, '#project-edit-btn');
        await page.waitFor('#project-edit-title');
        await type(page, '#project-edit-title', 'Half typed');
        await pick(page, second);
        await untilToast(page, 'Save or cancel your changes first');
        assertStrictEquals(
            await page.evaluate<string>(`${TITLE_INPUT}.value`),
            'Half typed',
        );
        assertStrictEquals(
            await page.evaluate<string>(`${OPEN_CARDS}.join()`),
            first,
        );
    });
});

Deno.test(
    'a change elsewhere leaves the edit form open',
    async () => {
        await withAdminPage(browser.get(), async (page, origin) => {
            await openProjects(page, origin);
            await press(page, '#project-edit-btn');
            await page.waitFor('#project-edit-title');
            await type(page, '#project-edit-title', 'Half typed');
            await page.evaluate(
                `document.querySelector('[data-project-card]')`
                + `.dataset.painted = 'before'`,
            );
            await ringBells(page);
            await page.until(
                `document.querySelector(`
                + `'[data-project-card][data-painted]') === null`,
                'the list repainted',
            );
            assertStrictEquals(
                await page.evaluate<string>(`${TITLE_INPUT}.value`),
                'Half typed',
            );
            await press(page, '#project-cancel-btn');
            await page.waitFor('#project-edit-btn');
        });
    },
);

Deno.test('saving in the panel renames the card', async () => {
    await withAdminPage(browser.get(), async (page, origin) => {
        await openProjects(page, origin);
        const [first] = await page.evaluate<string[]>(CARD_IDS);
        assert(first !== undefined);
        await press(page, '#project-edit-btn');
        await page.waitFor('#project-edit-title');
        await type(page, '#project-edit-title', 'Renamed Here');
        await press(page, '#project-save-btn');
        await untilToast(page, 'Project saved');
        await page.until(
            `${PANEL_NAME} === 'Renamed Here'`
            + ` && ${nameOnCard(first)} === 'Renamed Here'`,
            'the panel and card renamed',
        );
    });
});

Deno.test(
    'scores saved in the panel repaint it in place',
    async () => {
        await withAdminPage(browser.get(), async (page, origin) => {
            await openProjects(
                page, origin, 'id=' + CUSTOMER_SEGMENTATION,
            );
            const slider = '#project-panel .actual-slider'
                + ':not([disabled])';
            await page.waitFor(slider);
            assert(await page.evaluate<boolean>(
                `${SAVE_SCORES}.disabled`,
            ));
            await type(page, slider, '-44');
            await page.until(
                `!${SAVE_SCORES}.disabled`, 'Save enabled',
            );
            await press(
                page, '#project-panel '
                + '[data-action="save-objectives"]',
            );
            await page.until(
                `${SAVE_SCORES}?.disabled === true`
                + ` && document.querySelector(`
                + `${JSON.stringify(slider)}).value === '-44'`,
                'the saved score painted',
            );
            await untilPanelHolds(page, CUSTOMER_SEGMENTATION);
        });
    },
);

Deno.test(
    'the project heading stays while the panel scrolls',
    async () => {
        await withAdminPage(browser.get(), async (page, origin) => {
            await page.setViewport(1280, 600, false);
            await openProjects(page, origin);
            const headTop = `document.querySelector(`
                + `'.project-panel-head')`
                + `.getBoundingClientRect().top`;
            await page.evaluate(
                `document.getElementById('project-panel')`
                + `.scrollTop = 40`,
            );
            const held = await page.evaluate<number>(headTop);
            await page.evaluate(
                `document.getElementById('project-panel')`
                + `.scrollTop = 400`,
            );
            assert(await page.evaluate<boolean>(
                `document.getElementById('project-panel')`
                + `.scrollTop > 40`,
            ));
            assertStrictEquals(
                await page.evaluate<number>(headTop), held,
            );
        });
    },
);

for (const width of [1280, 1024, 900, 320]) {
    Deno.test(
        `the projects page fits a ${width}px viewport`,
        async () => {
            await withAdminPage(
                browser.get(),
                async (page, origin) => {
                    // Desktop emulation at every width, as the
                    // workbox width test explains.
                    await page.setViewport(width, 800, false);
                    await openProjects(page, origin);
                    const overflow = `Math.max(`
                        + `document.documentElement.scrollWidth`
                        + ` - innerWidth, ...['project-panel',`
                        + ` 'projects-list'].map(id => { const e`
                        + ` = document.getElementById(id);`
                        + ` return e.scrollWidth - e.clientWidth;`
                        + ` }))`;
                    assert(
                        await page.evaluate<number>(overflow)
                            <= 0,
                        'reading overflows',
                    );
                    await press(page, '#project-edit-btn');
                    await page.waitFor('#project-edit-title');
                    assert(
                        await page.evaluate<number>(overflow)
                            <= 0,
                        'editing overflows',
                    );
                },
            );
        },
    );
}

Deno.test(
    'a narrow panel stacks each objective row',
    async () => {
        await withAdminPage(browser.get(), async (page, origin) => {
            await page.setViewport(1024, 800, false);
            await openProjects(
                page, origin, 'id=' + CUSTOMER_SEGMENTATION,
            );
            const row = '#project-panel .project-objective-row';
            await page.waitFor(row);
            const name = await page.rect(
                `${row} .project-objective-header`,
            );
            const gauge = await page.rect(
                `${row} .project-objective-gauge`,
            );
            const slider = await page.rect(
                `${row} .project-objective-slider`,
            );
            assert(
                name.y + name.height <= gauge.y,
                'the gauge is not under the name',
            );
            assert(
                gauge.y + gauge.height <= slider.y,
                'the slider is not under the gauge',
            );
        });
    },
);

function cardFocused(id: string): string {
    return `document.activeElement?.closest(`
        + `'[data-project-card]')`
        + `?.dataset.projectCard === ${JSON.stringify(id)}`;
}

Deno.test('the arrow keys walk the cards and open them', async () => {
    await withAdminPage(browser.get(), async (page, origin) => {
        await openProjects(page, origin);
        const [first, second] = await page.evaluate<string[]>(
            CARD_IDS,
        );
        assert(first !== undefined && second !== undefined);
        await pick(page, first);
        await page.key('ArrowDown');
        await untilPanelHolds(page, second);
        assert(await page.evaluate<boolean>(cardFocused(second)));
        assertStrictEquals(await addressId(page), second);
        await page.key('ArrowUp');
        await untilPanelHolds(page, first);
        // The top card is where up stops.
        await page.key('ArrowUp');
        assert(await page.evaluate<boolean>(cardFocused(first)));
    });
});

Deno.test('the arrow keys keep an unsaved slider', async () => {
    await withAdminPage(browser.get(), async (page, origin) => {
        await openProjects(
            page, origin, 'id=' + CUSTOMER_SEGMENTATION,
        );
        const slider = '#project-panel .actual-slider'
            + ':not([disabled])';
        await page.waitFor(slider);
        await type(page, slider, '-44');
        await page.evaluate(
            `document.querySelector(`
            + `'${card(CUSTOMER_SEGMENTATION)} a[href]')`
            + `.focus()`,
        );
        const ids = await page.evaluate<string[]>(CARD_IDS);
        assert(ids.length > 1);
        const key = ids.indexOf(CUSTOMER_SEGMENTATION) === 0
            ? 'ArrowDown'
            : 'ArrowUp';
        await page.key(key);
        assert(await page.evaluate<boolean>(
            `!(${cardFocused(CUSTOMER_SEGMENTATION)})`,
        ));
        assertStrictEquals(
            await page.evaluate<string>(`${OPEN_CARDS}.join()`),
            CUSTOMER_SEGMENTATION,
        );
        assertStrictEquals(
            await page.evaluate<string>(
                `document.querySelector(`
                + `${JSON.stringify(slider)}).value`,
            ),
            '-44',
        );
    });
});

Deno.test(
    'the reorder handle keeps its arrow keys',
    async () => {
        await withAdminPage(browser.get(), async (page, origin) => {
            await openProjects(page, origin);
            const [first] = await page.evaluate<string[]>(CARD_IDS);
            assert(first !== undefined);
            await page.evaluate(
                `document.querySelector(`
                + `'${card(first)} .drag-handle').focus()`,
            );
            await page.key('ArrowDown');
            await page.until(
                `(${CARD_IDS})[1] === ${JSON.stringify(first)}`,
                'the card moved down one slot',
            );
            assertStrictEquals(
                await page.evaluate<string>(`${OPEN_CARDS}.join()`),
                first,
            );
            assertStrictEquals(await addressId(page), null);
            await untilPanelHolds(page, first);
        });
    },
);

Deno.test('the list shows each project title whole', async () => {
    await withAdminPage(browser.get(), async (page, origin) => {
        await page.setViewport(1024, 800, false);
        await openProjects(page, origin);
        assertStrictEquals(
            await page.evaluate<number>(
                `[...document.querySelectorAll(`
                + `'#projects-list [data-project-card] h3')]`
                + `.filter(h => h.scrollWidth > h.clientWidth)`
                + `.length`,
            ),
            0,
        );
    });
});

