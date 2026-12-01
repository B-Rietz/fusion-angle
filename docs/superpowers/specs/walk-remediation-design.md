# Walk remediation — design

Source: the Layer 3 walk of `2b31729b2` ("Share one list and
detail across five pages", worktree `combined-89-96`), 424
distinct cases: 420 PASS, 0 FAIL, 3 BLOCKED (C2b, WB27, R23),
1 DRIFT (F78). Checkpoint:
`/tmp/fusion-angle-walk-2b31729b227fcd24fd1af2d24b99553bbd1cc613.txt`.

Size: a small change set — seven small items, two of which
start as investigations. This is the short design; no builder
check ran.

## Why

A zero-FAIL walk still left things worth acting on: the walk
rig painted a page that does not fill the operator's window, a
plan case names a control ambiguously, one behaviour the plan
never states, and four observations no pin covers. The goal is
a walk that matches what the operator sees, and the
observations either pinned or closed.

## Goals

- The walk's browser fills the window it runs in, and leaves no
  emulation behind.
- Every plan line names what a walker can find and click.
- Each observation ends as a red-then-green pin, a closed
  non-reproduction, or a corrected comment — never "noted".

## Non-goals

- Moving `last-successful-test-plan`. It stays at `a08acb821`;
  the plan says to tag the merge when `combined-89-96` lands.
- Re-walking the whole plan. Only F78 and WB27 are re-walked.
- Hardening the catalog test against stray empty directories
  (the operator removed the one that tripped master; see W8).
- Changing the sign-out revocation model.

## Anti-goals

- A product commit citing an observation without a red test.
  AGENTS.md: a mitigation stub's `Reproduced by` must name a
  red test.
- A walker that silently falls back to a smaller viewport.

## Constraints

- Plan-text edits (W1, W2, W4) change `TEST-PLAN.md`, which the
  line numbers below cite at `2b31729b2`. Branch that work after
  `combined-89-96` merges, or rebase onto it; the operator
  initiates the merge.
- Every explorer prompt begins `Go to Medium Church!`. No
  subagent runs `./bin/deploy --render` or gets `isolation`.
- One concern per commit; Layer 1 green before the operator's
  merge; Layer 2 green before any walk.

## Approaches (the viewport, W1)

The rig's setup (`TEST-PLAN.md:154`) sets
`Emulation.setDeviceMetricsOverride` to 1280×800 and nothing
ever clears it, so the page renders 1280×800 inside a larger
window (operator screenshot: app 1280×800 in a window of about
1728×905 CSS px).

- **A. Real window bounds** — size the window so its inner
  viewport is 1280×800; override only where a case needs a
  width Chrome's window cannot reach. *Chosen.* Fills the
  window, keeps the viewport reproducible, and leaves nothing
  to leak outside the narrow cases.
- **B. Fit the override to the window** — fills the window but
  the viewport varies by machine, so breakpoint cases and
  viewport-centre clicks stop being reproducible between
  walkers. Rejected.
- **C. Keep 1280×800 and just clear it** — deterministic, but
  the dead margin is the very thing the operator reported.
  Rejected.

## Work items

**W1. Viewport (decided: A).** Replace the setup step. After the
existing normal-state, `top` ≥ 80 window step, read
`window.innerWidth/innerHeight` and the window bounds, take the
difference as the chrome delta, and set bounds so the inner
viewport is 1280×800. No default override. I10–I15 (≤767 wide)
and C6 (400 high) keep an override and end with
`Emulation.clearDeviceMetricsOverride`, not a restore to
1280×800. Add a teardown assertion over every target and
context: inner size equals window bounds minus delta, so no
override remains. If the display cannot hold 1280×800, the
walker stops and says so (my call). The rig that painted the
operator's tabs left overrides live there; closing those tabs
and contexts is the operator's, or on their say-so.

**W2. F78 drift (decided).** My first read was backwards: the
document is not wrong about the control, it names it badly. The
card does carry a Statistics button — an icon-only bar chart,
`.flow-card-stats-btn`, `data-flow-stats`, `title="Stats"`,
`aria-label="Flow statistics"` (`web-app/app/presenters/flow.ts:107`),
and the green pin `tests/browser/flows.test.ts` 'a card's
Statistics button opens statistics, not the card' clicks it.
The explorer looked for a labelled button and scored DRIFT.
Reword F78 to name the control by its icon, title, and
accessible name, and grep the plan for any other "Statistics
button" that means the same control. Then re-walk F78 once,
including the other-tab half the explorer did not drive.

**W3. WB27 (decided: re-walk, pin only if reproduced).** An
explorer saw `.record-wo-link` on the Records page do nothing
(four clicks, focus plus Enter; no navigation, request, or
console error). The handler is sound on reading
(`web-app/records/record-panel.ts:436`) and the green pin
`tests/browser/workbox-box.test.ts` 'the Records page's work
order link opens it in the workbox' passes. Re-walk once on a
fresh load, with no stale override, recording the record type,
the instance, and read-or-edit mode. Reproduced: red browser
test first, then the fix. Not reproduced: close as a driver
artifact and add the missing precondition to the case text. The
Cmd-click half (WB27, R23) stays a named driver limit.

**W4. SV9 sign-out (decided: intended, document and pin).** The
Sign out button PUTs an identity-wide `token-revocations` stamp
(`api/authentication.ts:678`), so signing out in one cookie jar
ends the same identity in every other. State that in B23 and
SV9, add one sentence to ARCHITECTURE.md's named covenant
beside "logout-everywhere", and add a Layer 1 pin: one identity
signed in on two jars, sign out on one, the other jar's refresh
is refused. Check first whether one exists; extend it if so.

**W5. F55, Space after a node drag (in scope).**
FLOW-CANVAS.md says Space toggles pan whenever the canvas or a
node has focus. The explorer saw, three times, that after any
node body-drag Space toggled nothing and showed no toast until
reload; the keydown arrives `defaultPrevented`, and marquee and
further drags still work. Write the red Layer 2 pin first
(drag a node, press Space with the canvas focused, assert the
toggle), then the mitigation stub with `Reproduced by` naming
it, then the fix. Hypothesis to test, not a finding: the
gesture state is left mid-gesture after the drag, and the
"toggle is ignored mid-gesture" rule eats the key. If the pin is
green at `2b31729b2`, close it as not reproduced and say what
the explorer did differently.

**W6. WB20 comment (in scope).** A comment in `workbox-inbox.ts`
says a claimed work order is "never hidden"; WB20 and the
product omit another member's claim. Correct the comment to
the spec. No behaviour change, no test.

**W7. ViewTransition `InvalidStateError` (in scope).** Seen in
console logs on organization switches while a tab may have been
hidden; two switches on a visible tab were clean. Add a Layer 2
pin that switches organization with the page hidden. Fix only
if it goes red. Hypothesis, to confirm: a rejected transition
promise goes unhandled when the document is hidden.

**W8. Master's stale `get/` directory (done).** Master's Layer 1
failed at `tests/api-documentation-catalog.test.ts` 'the
generated tree holds the catalog, the grid, and the samples'
because an untracked, empty `web-app/api-documentation/get/`
tree (dated Nov 20) sat on disk and the test forbids that
retired name. The operator asked for it removed; it is, master
is clean, and the file's 18 tests pass. Nothing else to do.

## Left to the builder

- Test file names and helpers for the W4, W5, W7 pins; reuse
  `tests/browser/two-jars.test.ts` and the flow-designer tests
  where they fit.
- The exact CDP calls for W1's bounds arithmetic.
- Whether W5/W7 need a `docs/superpowers/test-plan-mitigations/`
  stub or close as non-reproductions.
- Commit order: plan text (W1, W2, W4 prose), then pins, then
  fixes, one concern each.
