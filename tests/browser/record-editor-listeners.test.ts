import { assertStrictEquals } from '@std/assert';
import { SEED_RECORD_TYPE_ID } from
    '../../api/mock-data/seed-message-pairs.ts';
import {
    useBrowser, withAdminPage, type Page,
} from './fixtures.ts';
import { registryUrl } from
    '../../web-app/app/browser-drive.ts';

const browser = useBrowser();
const TYPE_SELECT = 'select[data-action="attribute-type"]';

// Counts how often the page root's content is replaced: one
// render is one replacement.
const COUNT_RENDERS = `(() => {
    window.__renders = 0;
    new MutationObserver(records => {
        for (const r of records) {
            if (r.target.id === 'page-root') window.__renders++;
        }
    }).observe(document.getElementById('page-root'),
        { childList: true });
})()`;

async function addAttribute(
    page: Page, name: string,
): Promise<void> {
    await page.evaluate(`(el => {
        el.value = ${JSON.stringify(name)};
        el.dispatchEvent(new Event('input', { bubbles: true }));
    })(document.getElementById(
        'record-pending-attribute-name'))`);
    await page.evaluate(`document.getElementById(
        'record-add-attribute-btn').click()`);
    await page.until(
        `[...document.querySelectorAll('${TYPE_SELECT}')]`
        + `.length > 0 && document.getElementById(`
        + `'record-pending-attribute-name').value === ''`,
        'the attribute row for ' + name,
    );
}

Deno.test(
    'each edit in the record editor renders the page once,'
    + ' however many edits came before',
    async () => {
        await withAdminPage(
            browser.get(),
            async (page, origin) => {
                await page.navigate(registryUrl(
                    origin.baseUrl, 'record-detail',
                    'id=' + SEED_RECORD_TYPE_ID,
                ));
                await page.ready('record-detail');
                await page.waitFor('#record-edit-btn');
                await page.evaluate(`document.getElementById(
                    'record-edit-btn').click()`);
                await page.waitFor(
                    '#record-pending-attribute-name',
                );
                for (const name of ['One', 'Two', 'Three', 'Four']) {
                    await addAttribute(page, name);
                }
                await page.evaluate(COUNT_RENDERS);
                await page.evaluate(`(s => {
                    s.value = 'number';
                    s.dispatchEvent(
                        new Event('change', { bubbles: true }));
                })([...document.querySelectorAll(
                    '${TYPE_SELECT}')].pop())`);
                await page.until(
                    'window.__renders > 0', 'a render',
                );
                assertStrictEquals(
                    await page.evaluate<number>(
                        'window.__renders',
                    ),
                    1,
                );
            },
        );
    },
);
