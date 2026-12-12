// A detail card's body marks itself scrolled, so the card
// draws the line under its heading only while content sits
// under it. One listener serves every page: scroll does not
// bubble, so it listens in the capture phase.
const BODY_SELECTOR = '.list-detail-body';
const SCROLLED = 'data-scrolled';

function markScrolled(body: Element): void {
    body.toggleAttribute(SCROLLED, body.scrollTop > 0);
}

function initListDetailScroll(): void {
    document.addEventListener('scroll', (e) => {
        const target = e.target;
        if (target instanceof Element
            && target.matches(BODY_SELECTOR)) {
            markScrolled(target);
        }
    }, { capture: true, passive: true });
}

// A view changed under the same heading starts at its top.
function resetListDetailScroll(from: Element): void {
    const body = from.closest(BODY_SELECTOR)
        ?? from.closest('.list-detail-panel')
            ?.querySelector(BODY_SELECTOR);
    if (!body) return;
    body.scrollTop = 0;
    markScrolled(body);
}

export { initListDetailScroll, resetListDetailScroll };
