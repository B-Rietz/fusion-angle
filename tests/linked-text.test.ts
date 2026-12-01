import { assertStrictEquals } from '@std/assert';
import { linkedText } from '../web-app/app/linked-text.ts';
import { DISPLAY_ABSENT } from '../web-app/app/format.ts';

const LINK_OPEN = '<a class="text-link" href="';
const LINK_ATTRS =
    '" target="_blank" rel="noopener noreferrer">';

Deno.test('linkedText shows the absent mark for empty text', () => {
    assertStrictEquals(
        linkedText('').toString(), DISPLAY_ABSENT,
    );
});

Deno.test('linkedText leaves text without an address as text', () => {
    assertStrictEquals(
        linkedText('Plain words').toString(), 'Plain words',
    );
});

Deno.test(
    'linkedText makes a web address a link that opens in a'
    + ' new tab, leaving the words around it',
    () => {
        const url = 'https://example.com/doc?tab=t.0';
        assertStrictEquals(
            linkedText('Doc: ' + url + ' Interested: Jess.')
                .toString(),
            'Doc: ' + LINK_OPEN + url + LINK_ATTRS + url
                + '</a> Interested: Jess.',
        );
    },
);

Deno.test(
    'linkedText keeps sentence punctuation out of the link',
    () => {
        const url = 'http://example.com/a';
        assertStrictEquals(
            linkedText('See ' + url + '.').toString(),
            'See ' + LINK_OPEN + url + LINK_ATTRS + url
                + '</a>.',
        );
    },
);

Deno.test(
    'linkedText escapes the text and links only http and https',
    () => {
        assertStrictEquals(
            linkedText('<b>javascript:alert(1)</b>').toString(),
            '&lt;b&gt;javascript:alert(1)&lt;/b&gt;',
        );
    },
);

Deno.test('linkedText links every address in the text', () => {
    const text = linkedText(
        'https://a.example and https://b.example',
    ).toString();
    assertStrictEquals(text.split(LINK_OPEN).length - 1, 2);
});

Deno.test(
    'linkedText keeps a closing bracket the address opened'
    + ' and drops one that closes the sentence',
    () => {
        const wiki = 'https://en.wikipedia.org/wiki/Mercury_(planet)';
        assertStrictEquals(
            linkedText('See ' + wiki).toString(),
            'See ' + LINK_OPEN + wiki + LINK_ATTRS + wiki + '</a>',
        );
        const url = 'https://example.com/a';
        assertStrictEquals(
            linkedText('(see ' + url + ').').toString(),
            '(see ' + LINK_OPEN + url + LINK_ATTRS + url + '</a>).',
        );
    },
);
