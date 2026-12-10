import { assertEquals } from '@std/assert';
import { useBrowser, withAdminPage } from './fixtures.ts';
import { SEED_RECORD_TYPE_ID } from
    '../../api/mock-data/seed-message-pairs.ts';
import { registryUrl } from
    '../../web-app/app/browser-drive.ts';

const browser = useBrowser();

const ROW = '#tab-record-instances .record-instance-row';

// Every instance row's four border widths.
const BORDERS = `[...document.querySelectorAll('${ROW}')]
    .map(row => {
        const s = getComputedStyle(row);
        return [s.borderTopWidth, s.borderRightWidth,
            s.borderBottomWidth, s.borderLeftWidth];
    })`;

const EDGE = '1px';

Deno.test(
    'every record instance sits in its own bordered box,'
    + ' the last one too',
    async () => {
        await withAdminPage(browser.get(), async (page, origin) => {
            await page.navigate(registryUrl(
                origin.baseUrl, 'records',
                'id=' + SEED_RECORD_TYPE_ID,
            ));
            await page.ready('records');
            await page.click('[data-tab="record-instances"]');
            await page.waitFor(ROW);
            const borders =
                await page.evaluate<string[][]>(BORDERS);
            assertEquals(
                borders,
                borders.map(() => [EDGE, EDGE, EDGE, EDGE]),
            );
        });
    },
);
