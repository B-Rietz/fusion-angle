import { assert } from '@std/assert';
import {
    useBrowser,
    withAdminPage,
    type Origin,
    type Page,
} from './fixtures.ts';
import { registryUrl } from
    '../../web-app/app/browser-drive.ts';

const browser = useBrowser();
const PAGE_FITS = `document.documentElement.scrollHeight`
    + ` <= innerHeight`;
// Both sides end inside the window, a gap above its bottom.
const SIDES_FIT = `['.list-detail-list', '.list-detail-panel']`
    + `.every(s => document.querySelector(s)`
    + `.getBoundingClientRect().bottom <= innerHeight)`;
const LIST_SCROLLS = `(() => { const l = document`
    + `.querySelector('.list-detail-list');`
    + ` return l.scrollHeight > l.clientHeight`
    + ` && getComputedStyle(l).overflowY === 'auto'; })()`;

const LIST_UNFILLED = `getComputedStyle(document`
    + `.querySelector('.list-detail-list')).backgroundColor`
    + ` === 'rgba(0, 0, 0, 0)'`;
const NO_SCROLLBARS = `['html', '.list-detail-list',`
    + ` '.list-detail-panel'].every(s => getComputedStyle(`
    + `document.querySelector(s)).scrollbarWidth === 'none')`;

async function openProjectsAt(
    page: Page, origin: Origin, height: number,
): Promise<void> {
    await page.setViewport(1512, height, false);
    await page.navigate(registryUrl(origin.baseUrl, 'projects'));
    await page.ready('projects');
    await page.waitFor('#project-edit-btn');
}

Deno.test(
    'in a tall window the list and the panel scroll on their'
    + ' own, and nothing waits below the fold',
    async () => {
        await withAdminPage(browser.get(), async (page, origin) => {
            await openProjectsAt(page, origin, 801);
            assert(await page.evaluate<boolean>(PAGE_FITS));
            assert(await page.evaluate<boolean>(SIDES_FIT));
            assert(await page.evaluate<boolean>(LIST_SCROLLS));
        });
    },
);

Deno.test(
    'the list takes no fill and neither side draws a scrollbar',
    async () => {
        await withAdminPage(browser.get(), async (page, origin) => {
            await openProjectsAt(page, origin, 801);
            assert(await page.evaluate<boolean>(LIST_UNFILLED));
            assert(await page.evaluate<boolean>(NO_SCROLLBARS));
        });
    },
);

Deno.test('in a short window the page scrolls', async () => {
    await withAdminPage(browser.get(), async (page, origin) => {
        await openProjectsAt(page, origin, 560);
        assert(!await page.evaluate<boolean>(PAGE_FITS));
        assert(!await page.evaluate<boolean>(LIST_SCROLLS));
    });
});
