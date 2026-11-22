import { assertStrictEquals } from '@std/assert';
import { withBuildMeta } from '../server/build-meta.ts';
import { TEST_GIT_SHA } from './fixtures/running-commit.ts';

const META = '<meta name="fa-git-sha" content="'
    + TEST_GIT_SHA + '">';

Deno.test('withBuildMeta names the build before </head>', () => {
    assertStrictEquals(
        withBuildMeta(
            '<html><head><title>t</title></head>'
            + '<body></body></html>',
            TEST_GIT_SHA,
        ),
        '<html><head><title>t</title>' + META + '</head>'
        + '<body></body></html>',
    );
});

Deno.test('withBuildMeta inserts once', () => {
    assertStrictEquals(
        withBuildMeta(
            '<head></head><template><head></head></template>',
            TEST_GIT_SHA,
        ),
        '<head>' + META + '</head>'
        + '<template><head></head></template>',
    );
});

Deno.test('withBuildMeta leaves a page with no head', () => {
    const page = '<p>no head here</p>';
    assertStrictEquals(withBuildMeta(page, TEST_GIT_SHA), page);
});
