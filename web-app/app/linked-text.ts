import { html, type SafeHtml } from './safe-html.ts';
import { displayText } from './format.ts';

// A web address in saved text reads as a link that opens
// in a new tab; every other character stays text, escaped
// as html`` escapes it. Only http and https become links,
// so a saved value can never become a script link.
// Punctuation that ends a sentence stays out of the link;
// a closing bracket stays in when the address opened it.
const WEB_ADDRESS = /https?:\/\/[^\s<>"']+/g;
const TRAILING_PUNCTUATION = /[.,;:!?]+$/;

export function linkedText(value: string): SafeHtml {
    if (value === '') return html`${displayText(value)}`;
    const parts: SafeHtml[] = [];
    let last = 0;
    for (const match of value.matchAll(WEB_ADDRESS)) {
        const start = match.index;
        const address = trimmed(match[0]);
        parts.push(html`${value.slice(last, start)}`);
        parts.push(html`<a class="text-link" href="${
            address
        }" target="_blank" rel="noopener noreferrer">${
            address
        }</a>`);
        last = start + address.length;
    }
    parts.push(html`${value.slice(last)}`);
    return html`${parts}`;
}

function trimmed(address: string): string {
    const text = address.replace(TRAILING_PUNCTUATION, '');
    const last = text.at(-1);
    const open = last === ')' ? '(' : last === ']' ? '[' : null;
    if (open === null) return text;
    const opened = text.split(open).length - 1;
    const closed = text.split(last!).length - 1;
    return closed > opened ? trimmed(text.slice(0, -1)) : text;
}
