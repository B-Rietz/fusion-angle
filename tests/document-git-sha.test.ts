import { assertEquals, assertThrows } from '@std/assert';
import { documentGitSha } from '../web-app/app/document-git-sha.ts';
import { TEST_GIT_SHA } from './fixtures/running-commit.ts';

// A page whose one meta answers as given, for the gate that
// reads it.
function pageNaming(
    meta: { readonly content: string } | null,
): Pick<Document, 'querySelector'> {
    return {
        querySelector: (selectors: string) =>
            selectors === 'meta[name="fa-git-sha"]' ? meta : null,
    } as unknown as Pick<Document, 'querySelector'>;
}

Deno.test('documentGitSha reads the page\'s build', () => {
    assertEquals(
        documentGitSha(pageNaming({ content: TEST_GIT_SHA })),
        TEST_GIT_SHA,
    );
});

Deno.test('documentGitSha refuses a page with no build', () => {
    assertThrows(
        () => documentGitSha(pageNaming(null)),
        Error,
        'page names no build',
    );
    assertThrows(
        () => documentGitSha(pageNaming({ content: 'abc' })),
        Error,
        'page names no build',
    );
});
