import { assertStrictEquals } from '@std/assert';
import { ideaAddress } from '../web-app/app/idea-address.ts';

const PAGE = 'http://local/ideas/index.html';

Deno.test(
    'opening names the idea beside the organization',
    () => {
        assertStrictEquals(
            ideaAddress(PAGE + '?organization=O1', 'I1'),
            '/ideas/index.html?organization=O1&id=I1',
        );
    },
);

Deno.test('opening another replaces the id', () => {
    assertStrictEquals(
        ideaAddress(PAGE + '?organization=O1&id=I1', 'I2'),
        '/ideas/index.html?organization=O1&id=I2',
    );
});
