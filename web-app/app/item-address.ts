// A list page's address, open on one of its items. Every
// other query parameter — the organization stamp boot writes
// among them — stays.
const ITEM_PARAM = 'id';

export function itemAddress(href: string, id: string): string {
    const url = new URL(href);
    url.searchParams.set(ITEM_PARAM, id);
    return url.pathname + url.search + url.hash;
}

// The address without one query parameter: the id once
// nothing is open, or what belonged to the item open before.
export function addressWithout(href: string, name: string): string {
    const url = new URL(href);
    url.searchParams.delete(name);
    return url.pathname + url.search + url.hash;
}
