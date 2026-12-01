import { assertStrictEquals } from '@std/assert';
import { projectAddress } from
    '../web-app/app/project-address.ts';

const PAGE = 'https://example.com/projects/index.html';

Deno.test('naming a project keeps the other parameters', () => {
    assertStrictEquals(
        projectAddress(PAGE + '?organization=o-1', 'p-1'),
        '/projects/index.html?organization=o-1&id=p-1',
    );
});

Deno.test('naming another project replaces the id', () => {
    assertStrictEquals(
        projectAddress(PAGE + '?id=p-1', 'p-2'),
        '/projects/index.html?id=p-2',
    );
});
