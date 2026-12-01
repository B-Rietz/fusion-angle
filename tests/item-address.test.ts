import { assertStrictEquals } from '@std/assert';
import {
    addressWithout,
    itemAddress,
} from '../web-app/app/item-address.ts';

const WORKBOX = 'http://local/workbox/index.html';
const RECORDS = 'https://example.test/records/index.html';
const FLOWS = 'http://local/flows/index.html';
const IDEAS = 'http://local/ideas/index.html';
const PROJECTS = 'https://example.com/projects/index.html';

Deno.test(
    'opening names the item beside the organization',
    () => {
        for (const [href, id, address] of [
            [
                WORKBOX + '?organization=O1', 'W1',
                '/workbox/index.html?organization=O1&id=W1',
            ],
            [
                RECORDS + '?organization=o-1', 'r-1',
                '/records/index.html?organization=o-1&id=r-1',
            ],
            [
                FLOWS + '?organization=O1', 'F1',
                '/flows/index.html?organization=O1&id=F1',
            ],
            [
                IDEAS + '?organization=O1', 'I1',
                '/ideas/index.html?organization=O1&id=I1',
            ],
            [
                PROJECTS + '?organization=o-1', 'p-1',
                '/projects/index.html?organization=o-1&id=p-1',
            ],
        ] as const) {
            assertStrictEquals(itemAddress(href, id), address);
        }
    },
);

Deno.test('opening another replaces the id', () => {
    for (const [href, id, address] of [
        [
            WORKBOX + '?organization=O1&id=W1', 'W2',
            '/workbox/index.html?organization=O1&id=W2',
        ],
        [
            FLOWS + '?organization=O1&id=F1', 'F2',
            '/flows/index.html?organization=O1&id=F2',
        ],
        [
            IDEAS + '?organization=O1&id=I1', 'I2',
            '/ideas/index.html?organization=O1&id=I2',
        ],
        [
            PROJECTS + '?id=p-1', 'p-2',
            '/projects/index.html?id=p-2',
        ],
    ] as const) {
        assertStrictEquals(itemAddress(href, id), address);
    }
});

Deno.test('closing removes the id and keeps the rest', () => {
    assertStrictEquals(
        addressWithout(
            WORKBOX + '?organization=O1&id=W1', 'id',
        ),
        '/workbox/index.html?organization=O1',
    );
    assertStrictEquals(
        addressWithout(WORKBOX + '?id=W1', 'id'),
        '/workbox/index.html',
    );
});

// The Records page drops the instance, then names the record.
Deno.test('naming another record drops the linked instance', () => {
    const dropped = addressWithout(
        RECORDS + '?id=r-1&instance=i-1', 'instance',
    );
    assertStrictEquals(dropped, '/records/index.html?id=r-1');
    assertStrictEquals(
        itemAddress(new URL(dropped, RECORDS).href, 'r-2'),
        '/records/index.html?id=r-2',
    );
});
