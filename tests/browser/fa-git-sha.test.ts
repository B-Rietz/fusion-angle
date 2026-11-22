import {
    assertExists,
    assertMatch,
    assertNotStrictEquals,
    assertStrictEquals,
} from '@std/assert';
import {
    type Page,
    useBrowser,
    withAdminPage,
    withTimeout,
} from './fixtures.ts';
import { TEST_GIT_SHA } from '../fixtures/running-commit.ts';
import {
    ELEMENT_TIMEOUT_MS,
    registryUrl,
} from '../../web-app/app/browser-drive.ts';

const browser = useBrowser();

type SentHeaders = Readonly<Record<string, string>>;

// The headers Chrome puts on the wire for the page's next
// /api/ request. requestWillBeSentExtraInfo carries the
// sent headers but no URL, requestWillBeSent the URL, in
// either order: join the two on requestId.
async function nextApiRequestHeaders(
    page: Page,
    send: () => Promise<unknown>,
): Promise<SentHeaders> {
    const session = page.session;
    const urls = new Map<string, string>();
    const sent = new Map<string, SentHeaders>();
    const api = Promise.withResolvers<SentHeaders>();
    const settle = (requestId: string): void => {
        const url = urls.get(requestId);
        const headers = sent.get(requestId);
        if (
            url !== undefined
            && headers !== undefined
            && new URL(url).pathname.startsWith('/api/')
        ) {
            api.resolve(headers);
        }
    };
    const offUrl = session.client.on(
        'Network.requestWillBeSent',
        (params, sessionId) => {
            if (sessionId !== session.sessionId) return;
            const event = params as {
                readonly requestId: string;
                readonly request: { readonly url: string };
            };
            urls.set(event.requestId, event.request.url);
            settle(event.requestId);
        },
    );
    const offHeaders = session.client.on(
        'Network.requestWillBeSentExtraInfo',
        (params, sessionId) => {
            if (sessionId !== session.sessionId) return;
            const event = params as {
                readonly requestId: string;
                readonly headers: SentHeaders;
            };
            sent.set(event.requestId, event.headers);
            settle(event.requestId);
        },
    );
    try {
        await send();
        return await withTimeout(
            api.promise, 'an /api/ request', ELEMENT_TIMEOUT_MS,
        );
    } finally {
        offUrl();
        offHeaders();
    }
}

Deno.test("a page names the server's build", async () => {
    await withAdminPage(browser.get(), async (page, origin) => {
        await page.navigate(
            registryUrl(origin.baseUrl, 'dashboard'),
        );
        await page.ready('dashboard');
        assertStrictEquals(
            await page.evaluate<string>(
                `document.querySelector(`
                + `'meta[name="fa-git-sha"]').content`,
            ),
            TEST_GIT_SHA,
        );
    });
});

// KNOWN seam (ARCHITECTURE.md): Chrome replaces the
// client's user-agent. The client sets
// `user-agent: fusion-angle/<sha>` on every request, and
// Chrome sends its own line instead (crbug.com/571722).
// This pin flips red on the day Chrome honors the line;
// the close protocol then deletes the seam.
Deno.test('Chrome replaces the client user-agent', async () => {
    await withAdminPage(browser.get(), async (page, origin) => {
        const headers = await nextApiRequestHeaders(
            page,
            () => page.navigate(
                registryUrl(origin.baseUrl, 'dashboard'),
            ),
        );
        const userAgent = Object.entries(headers).find(
            ([name]) => name.toLowerCase() === 'user-agent',
        )?.[1];
        assertExists(userAgent);
        assertNotStrictEquals(
            userAgent, 'fusion-angle/' + TEST_GIT_SHA,
        );
        assertMatch(userAgent, /Chrome\//);
    });
});
