// The Projects page's address naming the project its panel
// holds. Every other query parameter — the organization
// stamp boot writes among them — stays.
const PROJECT_PARAM = 'id';

export function projectAddress(href: string, id: string): string {
    const url = new URL(href);
    url.searchParams.set(PROJECT_PARAM, id);
    return url.pathname + url.search + url.hash;
}
