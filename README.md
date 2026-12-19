# Fusion Angle: drops and pull requests

A read-only dashboard of [tmornini/fusion-angle](https://github.com/tmornini/fusion-angle): what is waiting on whom, what merged, and what the
[status page](https://fusionangle.com/status) says is live. Refreshed every 30 minutes by this branch's Action; the page at
<https://b-rietz.github.io/fusion-angle/> shows the time of the last refresh. Everything here is already public.

## Pull requests

| # | Title | Who | Waiting | State |
|---|---|---|---|---|
| [109](https://github.com/tmornini/fusion-angle/pull/109) | [Fix] Let only the holder or an admin release a claim | B-Rietz | 10 d | Needs Tom: review |
| [110](https://github.com/tmornini/fusion-angle/pull/110) | [Fix] Show an admin Release on another member's claim | B-Rietz | 10 d | Needs Tom: review |
| [107](https://github.com/tmornini/fusion-angle/pull/107) | [UI/UX] Scale the page up on large monitors | B-Rietz | 14 d | Needs the author: conflicts with master |

## Deploy

- Live: `d76a590e` Merge the walk fixes (2026-12-18), status page says UP.
- Merged but not deployed: 0 commits.

## Roadmap (TODO.md)

0 numbered items remain; .


Left the file most recently: **11.** Processes (2026-12-02); **12.** Headless AI worker (2026-12-02); **14.** Unify the three member kinds (2026-12-02).

## Conflict radar

| # | Files master also changed |
|---|---|
| [107](https://github.com/tmornini/fusion-angle/pull/107) | TEST-PLAN.md, tests/browser/viewport.test.ts, web-app/app/presenters/flow-designer.ts, web-app/app/styles/pages-dashboard.css, web-app/app/styles/pages-flow-detail.css, web-app/app/styles/pages-flow-stats.css |
| [110](https://github.com/tmornini/fusion-angle/pull/110) | TEST-PLAN.md, tests/browser/workbox-box.test.ts, web-app/workbox/work-order-box.ts |
| [109](https://github.com/tmornini/fusion-angle/pull/109) | API.md, api/routes.ts |

---

Built by `build.py` from the GitHub API, the upstream git history and the status page; the page is `site/`.
