import { assertStrictEquals } from '@std/assert';
import { isUnder } from '../web-app/app/card-picker.ts';

// A 24px gap parts the two sides.
const LIST = { left: 288, right: 555 };

Deno.test('a panel past the list\'s right edge is beside it', () => {
    assertStrictEquals(
        isUnder(LIST, { left: 579, right: 992 }), false,
    );
});

Deno.test('a panel that starts where its list does is under it', () => {
    assertStrictEquals(
        isUnder({ left: 288, right: 992 }, { left: 288, right: 992 }),
        true,
    );
});

Deno.test('a panel flush against its list is beside it', () => {
    assertStrictEquals(
        isUnder(LIST, { left: 555, right: 992 }), false,
    );
});
