# Fusion Angle: drops and pull requests

A read-only dashboard of [tmornini/fusion-angle](https://github.com/tmornini/fusion-angle): what is waiting on whom, what merged, and what the
[status page](https://fusionangle.com/status) says is live. Refreshed every 30 minutes by this branch's Action; the page at
<https://b-rietz.github.io/fusion-angle/> shows the time of the last refresh. Everything here is already public.

## Pull requests

| # | Title | Who | Waiting | State |
|---|---|---|---|---|
| [20](https://github.com/tmornini/fusion-angle/pull/20) | Add CC0 1.0 license | tmornini | 37 d | Needs Tom: review |
| [89](https://github.com/tmornini/fusion-angle/pull/89) | [UI/UX] Group the sidebar links under headings | B-Rietz | 5 d | Needs Tom: review |
| [90](https://github.com/tmornini/fusion-angle/pull/90) | [UI/UX] Fit the Organization page into two columns | B-Rietz | 5 d | Needs Tom: review |
| [91](https://github.com/tmornini/fusion-angle/pull/91) | [UI/UX] Show the Workbox as a queue that highlights waiting work | B-Rietz | 5 d | Needs Tom: review |
| [92](https://github.com/tmornini/fusion-angle/pull/92) | [UI/UX] Put the records on one page | B-Rietz | 3 d | Needs Tom: review |
| [93](https://github.com/tmornini/fusion-angle/pull/93) | [UI/UX] Open flows beside the list, and focus a state's transitions | B-Rietz | 3 d | Needs Tom: review |
| [94](https://github.com/tmornini/fusion-angle/pull/94) | [UI/UX] Open ideas beside the list | B-Rietz | 2 d | Needs Tom: review |
| [95](https://github.com/tmornini/fusion-angle/pull/95) | [UI/UX] Open projects beside the list | B-Rietz | 2 d | Needs Tom: review |
| [96](https://github.com/tmornini/fusion-angle/pull/96) | [Proposal] Propose AWS hosting and compliance | B-Rietz | 1 d | Needs Tom: review |
| [97](https://github.com/tmornini/fusion-angle/pull/97) | [UI/UX] Search ideas and link the web addresses in them | B-Rietz | 0 d | Needs Tom: review |

## Deploy

- Live: `eddcca3e` Stack dashboard gauges in a column beside Objectives (2026-11-24), status page says UP.
- Merged but not deployed: 0 commits.

## Roadmap (TODO.md)

15 numbered items remain; 15 under Critical product path.

- **0e.** Everything we own, named `fa_`
- **0f.** The ledger fenced
- **0g.** `FA_GIT_SHA`
- **0h.** Retire `schema_marker` for migrations the ledger holds
- **0i.** Wipe and reseed every live database onto the ledger store's table at the ledger's deplo…
- **5.** A person's first sign-in

Left the file most recently: **4.** `/status` (2026-11-04); **0d.** Admins act within their organization. Any organization's admin can write a password cre… (2026-10-09); **0b.** F37a, R22, and WB22 moored to the product; Task 10 of `docs/superpowers/plans/test-plan… (2026-10-08).

## Conflict radar

Master has not moved since any open branch was cut; nothing to rebase.

---

Built by `build.py` from the GitHub API, the upstream git history and the status page; the page is `site/`.
