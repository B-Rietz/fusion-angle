import { assertEquals } from '@std/assert';
import { userAgentOf } from '../shared/user-agent.ts';
import { createHttpFacade } from '../client/http-facade.ts';
import { createAppClient } from '../web-app/app/client.ts';
import { getIdeaEntities } from '../client/ideas.ts';
import {
    IN_PROCESS_ORIGIN,
    inProcessFetch,
} from './in-page-facade.ts';
import { adminContext } from './context-fixtures.ts';
import { organizationToken } from './token-fixtures.ts';
import { TEST_GIT_SHA } from './fixtures/running-commit.ts';

Deno.test('userAgentOf names the product and the build', () => {
    assertEquals(
        userAgentOf(TEST_GIT_SHA),
        'fusion-angle/' + TEST_GIT_SHA,
    );
});

Deno.test('the in-process server receives the build user-agent',
async () => {
    const { db } = await adminContext();
    const handle = inProcessFetch(db);
    const received: (string | null)[] = [];
    const capture: typeof fetch = (input, init) => {
        const request = new Request(input, init);
        received.push(request.headers.get('user-agent'));
        return handle(request);
    };
    const ctx = createAppClient(createHttpFacade(
        IN_PROCESS_ORIGIN, capture, TEST_GIT_SHA,
    )).requestContext(await organizationToken());
    await getIdeaEntities(ctx);
    assertEquals(received, ['fusion-angle/' + TEST_GIT_SHA]);
});
