// The Ideas page's address naming the idea its panel holds.
// Every other query parameter — the organization stamp boot
// writes among them — stays.
const IDEA_PARAM = 'id';

export function ideaAddress(href: string, id: string): string {
    const url = new URL(href);
    url.searchParams.set(IDEA_PARAM, id);
    return url.pathname + url.search + url.hash;
}
