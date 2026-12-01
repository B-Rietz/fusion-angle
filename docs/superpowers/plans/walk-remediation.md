# Walk remediation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use
> superpowers:subagent-driven-development to implement this
> plan task-by-task (the operator chose it). Steps use
> checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the Layer 3 walk fill the window it runs in and
leave no emulation behind, name every control a walker must
find, and end each of the walk's four unpinned observations as
a red-then-green pin, a closed non-reproduction, or a
corrected comment.

**Architecture:** Three kinds of change, in this order: plan
text (`TEST-PLAN.md`, `ARCHITECTURE.md`), then pins (one
Layer 1, two Layer 2), then fixes that a red pin earns. Two
cases are re-walked once by an explorer subagent after both
gates are green. Nothing changes product behaviour without a
red test first.

**Tech Stack:** Deno 2.9.8, `Deno.test` with `@std/assert`,
the Layer 2 CDP fixtures in `tests/browser/fixtures.ts`, the
browser-use plugin for the re-walk, Markdown.

**Spec:** `docs/superpowers/specs/walk-remediation-design.md`.
W1 to W7 are its work items. W8 is done and is not planned
here.

## Global Constraints

- **Base.** Every line number and file below is cited at
  `2b31729b2` (branch `combined-89-96`, pull request 98). This
  branch sits on `master` (`eddcca3ed`), where
  `web-app/records/record-panel.ts`, case F78, and the
  one-page tests do not exist. Task 1 is the gate for every
  other task. Never commit to `combined-89-96`.
- **Moved lines.** If the merge moved a cited line, find the
  quoted text, not the number.
- **Commit before any `./bin/test` form**; it refuses a dirty
  tree. Each commit runs `./bin/test validate --syntax`.
- **One concern per commit.** Subject: one line of about 50
  characters, present-tense imperative, no body, then one
  blank line and the `Co-Authored-By:` trailer naming the
  model that wrote the commit. Never move and change content
  in one commit.
- **Never** `git stash` bare, force-push, `git branch -D`, or
  merge; the operator initiates every merge.
- **Voice.** 78-character lines and 4-space indent in code;
  no inline styles; prose says "organization admin" or
  "operator", never bare "admin"; `grant` is a verb.
- **Secrets.** Log no required env, password, token, cookie,
  or code; the re-walk never pastes one into a checkpoint.
- **A product commit cites a mitigation stub only when the
  stub's `Reproduced by` names a red test** (AGENTS.md).
- **Subagents.** Every prompt begins `Go to Medium Church!`,
  never passes `isolation`, never runs
  `./bin/deploy --render`. The master does not drive the
  product and does not patch during a walk.
- **Claude sandbox.** Export what the rebased tree's AGENTS.md
  names before any `deno` or `./bin/test` command: `DENO_DIR`
  and `FA_SHA_RESULT_CACHE_ROOT`, both under `$TMPDIR`. Git
  writes under `.git/worktrees/walk-remediation/` need the
  sandbox disabled for that one command. Chrome cannot launch
  inside the sandbox: run Layer 2 with the sandbox disabled,
  or attach with `FA_CHROME_DEBUG_URL` to a Chrome started
  outside it.
- **One browser test file.** `./bin/test browser` runs the
  whole suite and needs a clean tree. For one file, do what
  `bin/test-browser` does:

```bash
RUN_DIR="$(mktemp -d "$TMPDIR/fusion-browser.XXXXXX")"
( source bin/build-lib; bundle_client "$RUN_DIR/site" \
    > /dev/null 2>&1 ); mkdir "$RUN_DIR/tmp"
FA_STATIC_ROOT="$RUN_DIR/site" \
FA_JWT_HMAC_SIGNING_KEY=test-hmac-signing-key \
FA_CHROME_DEBUG_URL="$WS" TMPDIR="$RUN_DIR/tmp" TZ=UTC \
    deno test --frozen --no-check --sanitize-resources \
    --allow-env --allow-read --allow-write --allow-net \
    --allow-run \
    --preload ./tests/hmac-test-key.ts \
    --preload ./tests/local-storage-stub.ts \
    --preload ./tests/worker-name-prefix.ts \
    tests/browser/NAME.test.ts
rm -rf "$RUN_DIR"
```

  `WS` is the attached Chrome's `webSocketDebuggerUrl` from
  `http://127.0.0.1:PORT/json/version`. Where Chrome can
  launch, set `FA_CHROME` to its binary in place of
  `FA_CHROME_DEBUG_URL`.

## Subagent brief

Every task prompt opens with this block, then the task's own
text and its Interfaces.

```
Go to Medium Church!

Work only in /Users/tmornini/code/fusion-angle/.worktrees/
walk-remediation (branch walk-remediation). Read its
AGENTS.md first. Create no worktree.

Voice: 78-character lines, 4-space indent, no inline styles;
"organization admin" or "operator", never bare "admin";
`grant` is a verb. One concern per commit; subject of about
50 characters, present-tense imperative, no body, then the
Co-Authored-By trailer for your model. Commit before any
./bin/test form. Never stash bare, force-push, -D, or merge.

Patterns: presenters return SafeHtml; RequestContext is a
client verb's first argument; a client verb returns an
HttpMessage; validators at the gate, trust inside; tests
assert behaviour, never implementation; never weaken a test.

Report: what you changed, the commands you ran with their
summary lines, your commits, and anything you could not do.
```

Per task, the master adds the commandments touched and the
abominations risked that the task names.

## Dispatch

| Work | Agent type |
|---|---|
| Plan text and the comment (Tasks 2, 3, 4, 9) | `coder` |
| Pins (Tasks 5, 6, 7) | `planner` |
| Fixes (Tasks 8, 10, 14) | `architect` |
| Task review | `planner` |
| Whole-branch review | `architect` |
| Re-walk (Task 13) | general-purpose explorer |

## Review Focus

1. **A second cookie jar's window.** SV6, SV7, SV10, and F37a
   open a new window that Setup never sized, so its viewport
   is not 1280×800. Task 2's Setup text sizes every window
   the walk opens; the teardown line is its check.
2. **A narrow case cut short.** An explorer that stops inside
   I10 to I15 leaves the override live for its successor.
   Task 2's teardown runs on every return, finished or not.
3. **A tab that arrives with a stale override.** The
   operator's Chrome still holds overrides from the last rig.
   Task 2's Setup clears before it measures.
4. **Space after a drag with Auto-Fit on.** F55 expects the
   toast, not the toggle. Task 6 pins both arms.
5. **A sign-out while the other jar still holds a live access
   token.** It is refused at its next refresh, not at once.
   Task 4's prose says so and cites the existing pin
   `tests/api-token-gate.test.ts` 'a logout-everywhere does
   not kill a live access token'.

---

### Task 1: Base the branch on the walked tree (master's task)

**Files:** none.

**Interfaces:**
- Produces: a branch whose history contains `2b31729b2`.
  Every later task assumes it.

- [ ] **Step 1: Ask the operator which base.** Two choices:
  **wait** until the operator has merged `combined-89-96` to
  `master`, then `git rebase master`; or **rebase now** with
  `git rebase combined-89-96`, which stacks this branch on
  pull request 98 so it can only merge after it. Do neither
  without the answer.

- [ ] **Step 2: Rebase as told, then verify.**

Run: `git merge-base --is-ancestor 2b31729b2 HEAD && echo based`
Expected: `based`

Run: `./bin/test validate --syntax`
Expected: exit 0.

---

### Task 2: W1, size the window and leave no override

**Files:**
- Modify: `TEST-PLAN.md:151-163` (the explorer prompt's
  "Setup, once" paragraph), `:2094-2103` (C6), `:7186-7197`
  (`### Mobile Responsive` and I10), and the explorer prompt's
  end (after the "If context is tight" paragraph).

**Interfaces:**
- Produces: the checkpoint lines `STOPPED-AT SETUP: viewport
  WxH`, `RIG viewport clean`, and `RIG override left on
  {case}`, which Task 13's master reads.

Commandments: V Clarity, I Reliability. Risks: Default Values
(a silent smaller viewport), Obscurity.

- [ ] **Step 1: Replace the override clause in Setup.** Delete
  "set `Emulation.setDeviceMetricsOverride` to 1280×800 …
  each restores);". After "That tab stays visible for the
  whole walk." insert:

```
Send it `Emulation.clearDeviceMetricsOverride`: the walk
sets no default override, and an earlier rig may have left
one.
```

  After the sentence that ends "below the macOS menu bar."
  insert:

```
Then size the window, not the page. Read
`window.innerWidth` and `window.innerHeight`, read
`Browser.getWindowBounds` for the window
`Browser.getWindowForTarget` named, and take bounds minus
inner, width and height, as the chrome delta.
`Browser.setWindowBounds` to 1280 plus the delta wide and
800 plus the delta high, then read the inner size again.
It must be exactly 1280×800. If it is not, the display
cannot hold the walk: append `STOPPED-AT SETUP: viewport
WxH` to the checkpoint and return. Never fall back to an
override or a smaller size. Keep the delta; teardown uses
it. A second cookie jar opens its own window: give it the
same normal-state and sizing steps before its first
gesture.
```

- [ ] **Step 2: Commit.** Subject: `Size the walk's window,
  not an override`.

- [ ] **Step 3: End the narrow cases with a clear.** In C6,
  drop "as Setup does for 1280×800," and replace "Restore the
  1280×800 override if you lowered it, and" with "End with
  `Emulation.clearDeviceMetricsOverride` if you set it,
  confirm `window.innerHeight` reads 800, and". In I10,
  replace "Restore ≥768px." with "Send
  `Emulation.clearDeviceMetricsOverride`; the window is 1280
  wide." In `### Mobile Responsive`, after "layout." add:

```
I11 through I15 set it again and end, after I15, with
`Emulation.clearDeviceMetricsOverride`, never a second
override. These cases and C6 are the only ones that
override; a case that names another size a window can
reach sets the window with Setup's arithmetic and puts
1280×800 back.
```

- [ ] **Step 4: Audit the other cases that name a size.**

```bash
grep -nE \
    "on a phone|[0-9]{3,4} (pixels )?wide|[0-9]{3,4}px|≤ ?767" \
    TEST-PLAN.md
```

  At `2b31729b2` it touches B5, C4, D9, D39, D42, E12, E14,
  E15, F1, F3, F49, F74, F75, F78, G9, I9, I22, I23, I31,
  R25, R26, WB29, and WB33. For each: a size named only
  inside a `Pin:` needs nothing; a size the walker must drive
  that a window can reach is already covered by Step 3's
  sentence; a size that needs `mobile: true` or a width under
  Chrome's minimum window is **not** to be given an override
  here. List those in your report for the operator and change
  nothing for them.

- [ ] **Step 5: Commit.** Subject: `Clear the override the
  narrow cases set`.

- [ ] **Step 6: Add the teardown.** After the paragraph that
  ends "Never invent BLOCKED rows to look finished." insert:

```
Before you return, finished or stopped: for every target
in every context you opened, read `window.innerWidth`,
`window.innerHeight`, and that target's window bounds.
Inner plus the Setup delta must equal the bounds. Where it
does not, an override is still live: send
`Emulation.clearDeviceMetricsOverride`, read again, and
append `RIG override left on {case}` to the checkpoint.
Append `RIG viewport clean` when every target agrees.
```

  In `### The master's steps` step 4, after "one stub per
  FAIL cluster." add: "A `RIG override left` line is a rig
  defect; name it in the summary."

- [ ] **Step 7: Verify and commit.**

Run: `grep -c "setDeviceMetricsOverride" TEST-PLAN.md`
Expected: 2 (C6 and `### Mobile Responsive`).

Run: `./bin/test validate --syntax`
Expected: exit 0.

  Subject: `Assert no override survives the walk`.

---

### Task 3: W2, name the flow card's statistics control

**Files:**
- Modify: `TEST-PLAN.md:3266-3267` (F78).

**Interfaces:**
- Consumes: the control at
  `web-app/app/presenters/flow.ts:107`: a button with class
  `flow-card-stats-btn`, `data-flow-stats`, `title="Stats"`,
  `aria-label="Flow statistics"`, and a bar-chart icon.

Commandments: III Uniformity, V Clarity.

- [ ] **Step 1: Reword.** Replace "Click a card's Statistics
  button." with:

```
Click the bar-chart icon button on a card (title
"Stats", accessible name "Flow statistics",
`.flow-card-stats-btn`).
```

  Leave the `Pin:` line: `'a card's Statistics button opens
  statistics, not the card'` is the test's real name.

- [ ] **Step 2: Check the other mentions.**

Run: `grep -nE "Statistics button|Stats button" TEST-PLAN.md`

  Lines 3290 and 5732 name the designer header's labelled
  Stats button, a different control. Change a line only if it
  means the card's icon; say in your report what you found.

- [ ] **Step 3: Verify and commit.**

Run: `./bin/test validate --syntax`
Expected: exit 0. Subject: `Name the flow card's statistics
control`.

---

### Task 4: W4 prose, say that Sign out is identity-wide

**Files:**
- Modify: `TEST-PLAN.md:1797` (B23), `:8686-8693` (SV9),
  `ARCHITECTURE.md:510-514`.

**Interfaces:**
- Produces: the sentences Task 5's pin is cited under. This
  task adds no `Pin:` line; Task 5 adds its own.

Commandments: V Clarity, II Security.

- [ ] **Step 1: B23.** After "and the page navigates to
  `auth`;" insert "the revocation is one stamp for the
  identity, so every other cookie jar signed in as it is
  refused at its next refresh;".

- [ ] **Step 2: SV9.** After the parenthesis that ends "not a
  failed cookie clear.)" add:

```
The stamp is the identity's, not the jar's: a second
cookie jar signed in as the same identity is refused at
its next refresh too. A jar that still holds a live
access token keeps it until that refresh or its expiry.
```

- [ ] **Step 3: ARCHITECTURE.md.** After "not on the very
  next request." add: "Sign out sends logout-everywhere: one
  stamp for the identity, which ends its sessions in every
  cookie jar, each at its own next refresh."

- [ ] **Step 4: Verify and commit.**

Run: `./bin/test validate --syntax`
Expected: exit 0. Subject: `Say that Sign out ends every jar's
session`.

---

### Task 5: W4 pin, a sign-out in one jar refuses another

**Files:**
- Modify: `tests/api-token-exchange-revocation.test.ts`
  (extend; it already holds 'refresh rejects a logged-out
  token' at `:259`).
- Modify: `TEST-PLAN.md` (B23 and SV9 `Pin:` lines).

**Interfaces:**
- Consumes: the file's own `grantRequest`,
  `tokenRequestSeed`, `seedTokenRevocationPair`, `revokedDb`,
  `USER_1`, and, inside the test at `:271` ('refresh on a
  logged-out but live jti is the revocation, not reuse'),
  the PUT that seeds a live jti
  (`identities/USER_1/tokens/<jti>`, `action: 'issued'`) and
  the token minted for it.
- Produces: the test name `a sign-out in one jar refuses the
  same identity's refresh in another`.

Commandments: I Reliability, II Security. Risks: Test
Weakening, a test that cannot fail.

- [ ] **Step 1: Check what exists.** The spec asks for one
  identity on two jars, a sign-out on one, the other's
  refresh refused. `:259` proves a refused refresh for one
  token. Confirm no test in `tests/api-token-*.test.ts` or
  `tests/api-identity-token-revocations-self.test.ts` already
  uses two live jtis of one identity. If one does, extend
  that test instead and say so.

- [ ] **Step 2: Extract the unrevoked database.** Move
  everything in `revokedDb()` above its
  `seedTokenRevocationPair` call into
  `memberDb(): Promise<MemoryDbAdapter>`; `revokedDb()` calls
  it, then stamps. No behaviour change; the file's tests stay
  green. Commit: `Seed the member before the revocation`.

- [ ] **Step 3: Write the test.**

```ts
Deno.test("a sign-out in one jar refuses the same"
    + " identity's refresh in another", async () => {
    // Control: unrevoked, jar B's token refreshes.
    const live = await memberDb();
    await seedLiveJti(live, JAR_B_JTI);
    assertStrictEquals(
        (await refreshWith(live, JAR_B_JTI)).ok, true);

    const db = await memberDb();
    await seedLiveJti(db, JAR_A_JTI);
    await seedLiveJti(db, JAR_B_JTI);
    // Jar A signs out: one stamp, for the identity.
    await seedTokenRevocationPair(
        db, generateIdentifier(), USER_1, nowUtc());
    const refused = await refreshWith(db, JAR_B_JTI);
    assertStrictEquals(refused.ok, false);
    if (!refused.ok) assertStrictEquals(refused.status, 401);
});
```

  `JAR_A_JTI` and `JAR_B_JTI` are `generateIdentifier()`
  constants. `seedLiveJti(db, jti)` is the `:271` test's PUT.
  `refreshWith(db, jti)` mints that test's token for the jti
  and returns `postToken`'s result as that test does. Make
  the `:271` test use both helpers. If the control cannot
  rotate with `tokenRequestSeed()`, say why in your report,
  drop the control, and let Step 4's mutation stand as the
  proof the test can fail.

- [ ] **Step 4: See it fail, then pass.** Comment out the
  `seedTokenRevocationPair` line.

Run: the AGENTS.md single-file `deno test` command on
`tests/api-token-exchange-revocation.test.ts`
Expected: FAIL at `refused.ok`. Restore the line; expected:
all pass.

- [ ] **Step 5: Cite it.** Add to B23's and SV9's `Pin:`:
  `tests/api-token-exchange-revocation.test.ts 'a sign-out
  in one jar refuses the same identity's refresh in
  another'`.

- [ ] **Step 6: Commit.** Subject: `Pin a sign-out refusing
  the identity's other jar`.

---

### Task 6: W5 pin, Space after a node body drag

**Files:**
- Modify: `tests/browser/canvas-pan.test.ts`.

**Interfaces:**
- Consumes: from `./canvas.ts` `openFlow`, `nodeIdNamed`,
  `nodeSelector`, `ONBOARDING`, `CANVAS`, `WRAP`; the file's
  own `AUTO_FIT`, `PAN_ON`, `AUTOFIT_TOAST`, `focusCanvas`;
  `page.drag(from, to)`, `page.center(selector)`,
  `page.key(' ')`, `page.until(expr, label)`.
- Produces: the test names below, which Task 8's stub cites.

Commandments: I Reliability. Risks: a test that cannot fail,
a false prophet (flaky timing).

- [ ] **Step 1: Write both tests.**

```ts
Deno.test('Space toggles pan after a node body drag',
async () => {
    await withAdminPage(browser.get(), async (page, origin) => {
        await openFlow(page, origin, ONBOARDING);
        await page.click(AUTO_FIT);
        const review = await nodeIdNamed(page, 'Review');
        const from = await page.center(nodeSelector(review));
        await page.drag(from, { x: from.x + 60, y: from.y + 40 });
        await focusCanvas(page);
        await page.key(' ');
        await page.until(PAN_ON, 'pan cursor on');
    });
});
```

  The second, `'Space after a node body drag still toasts
  under Auto-Fit'`, omits `page.click(AUTO_FIT)` and ends as
  `'Space under Auto-Fit toasts and does not enter pan'`
  does: the `AUTOFIT_TOAST` wait, then `PAN_ON` is false.

- [ ] **Step 2: Run them at this tree.**

Run: the one-file browser command (Global Constraints) on
`tests/browser/canvas-pan.test.ts`
Expected by the walk: both FAIL waiting for the pan cursor or
the toast.

- [ ] **Step 3: Report which branch.** **Red:** commit the
  tests, subject `Pin Space after a node body drag`, and
  report the failure text; Task 8 follows. **Green on three
  runs:** commit the same tests under the same subject and
  report green; Task 8 becomes its not-reproduced branch.

---

### Task 7: W7 pin, an organization switch on a hidden page

**Files:**
- Modify: `tests/browser/organization-in-page-url.test.ts`.

**Interfaces:**
- Consumes: the file's `withPageAs`, `WAYNE_IDEA_QUERY`,
  `SWITCH_BUTTON` (`[data-switch-organization-btn]`);
  `page.session.client.on(method, fn)` with the
  `sessionId` guard `fixtures.ts:945` shows;
  `page.session.send(method, params)`;
  `browser.newPageIn(contextId)` with the first page's
  context id, which ends with `Page.bringToFront`.
- Produces: the test name `a switch made while the page is
  hidden surfaces no fault`.

Commandments: I Reliability. Risks: Swallowed Failures, a
false prophet.

- [ ] **Step 1: Hide the page, and prove it.** After the
  switch button is in the page, open a second page in the
  same context with `newPageIn`, then
  `page.until("document.visibilityState === 'hidden'", …)`
  on the first. If it never reads hidden, minimize instead:
  `Browser.getWindowForTarget`, then `Browser.setWindowBounds`
  with `windowState: 'minimized'`. If neither hides it, stop:
  report that Layer 2 cannot hide a page, write no test, and
  Task 10 takes its third branch.

- [ ] **Step 2: Write the test.** Collect
  `Runtime.exceptionThrown` events for this page's session
  from before the switch. Click with
  `page.evaluate("document.querySelector(" +
  "'[data-switch-organization-btn]').click()")`: a hidden
  page gets no compositor input. Wait for
  `page.ready('ideas')`. Assert: no collected exception, and
  no `.toast` whose text holds `InvalidStateError` or
  `Transition was aborted`. Close the second page in a
  `finally`.

- [ ] **Step 3: Run it at this tree and report the branch.**
  **Red:** commit, subject `Pin an organization switch on a
  hidden page`, report the exception text. **Green on three
  runs:** commit the same test, report green.

---

### Task 8: W5, fix or close

**Files (red branch):**
- Create: `docs/superpowers/test-plan-mitigations/YYYY-MM-DD-F-F55.md`
  (the day it is written).
- Modify: what the root cause names; start at
  `web-app/app/flow-interactions.ts:825-842` (`handleSpace`
  returns on `ke.defaultPrevented`) and the reducer's
  `onSpaceToggle` in `web-app/app/flow-fsm-reduce.ts`.

**Interfaces:**
- Consumes: Task 6's two test names and its reported branch.

Commandments: I Reliability, IV Logic, VIII Simplicity. Risks:
Internal Defense, Cleverness, breaking a FLOW-CANVAS.md MUST
NOT.

- [ ] **Step 1 (red): Write the stub.** Fields as
  `2026-10-20-G-G47.md` has them: Section F; Cases F55; Pin
  (F55's existing pins and Task 6's two); Expected
  (FLOW-CANVAS.md:16-20: Space toggles pan whenever the
  canvas or a node has focus); Observed (after a node body
  drag Space toggles nothing and toasts nothing until reload;
  the keydown arrives `defaultPrevented`); Suspected layer;
  `Reproduced by:` Task 6's test names, "red at" this tree's
  short SHA. Commit: `Record Space going dead after a node
  drag`.

- [ ] **Step 2 (red): Find the cause before changing code.**
  The spec's hypothesis, not a finding: the gesture state is
  left mid-gesture after the drag, and "the toggle is ignored
  mid-gesture" eats the key. Find what prevents the default
  or holds the gesture, and name it in your report.

- [ ] **Step 3 (red): Fix at the cause, least change.**

Run: the one-file browser command on
`tests/browser/canvas-pan.test.ts`,
`canvas-gestures.test.ts`, and `canvas-keyboard.test.ts`
Expected: all pass, Task 6's two among them.

  Commit, citing nothing but the behaviour: `Let Space toggle
  pan after a node drag`.

- [ ] **Step 1 (green): Close it.** Write no stub and change
  no product code. In your report say what the explorer did
  that the pin does not (focus, Auto-Fit, Auto Layout, which
  node, which flow), from the checkpoint line for F55.

---

### Task 9: W6, correct the claim comment

**Files:**
- Modify: `web-app/app/presenters/workbox-inbox.ts:241-244`.

Commandments: V Clarity. Risks: Obscurity. No behaviour
change and no test.

- [ ] **Step 1: Replace the comment's last two lines** ("The
  inbox names the claim-holder … shown, never hidden.") so
  the comment reads:

```ts
// A work order's claim that is live now: the head's claim,
// judged against its expiresAt by the page that reads the
// twin. The inbox lists this member's live claims and omits
// another member's; no row names a claimant.
```

- [ ] **Step 2: Verify and commit.**

Run: `./bin/test validate --syntax`
Expected: exit 0. Subject: `Say which claims the inbox
omits`.

---

### Task 10: W7, fix or close

**Files (red branch):**
- Create: `docs/superpowers/test-plan-mitigations/YYYY-MM-DD-I-view-transition.md`.
- Modify: `web-app/app/error-helpers.ts` (`initErrorSurfacing`
  at `:94`, the `unhandledrejection` listener at `:109`).

**Interfaces:**
- Consumes: Task 7's test name and its reported branch.
  `isSkippedViewTransition` (`:33`) already keeps this fault
  from the toast and the log; the listener returns without
  `event.preventDefault()`, so the browser may still print
  it.

Commandments: I Reliability. Risks: Swallowed Failures (hide
only the skipped transition, nothing else).

- [ ] **Step 1 (red): Stub, then cause, then fix,** as Task 8
  Steps 1 to 3. Stub: Section I; Cases "none; console
  observation on organization switches, walk of
  `2b31729b2`". The hypothesis to confirm: a rejected
  transition promise goes unhandled when the document is
  hidden. Keep `tests/error-helpers.test.ts` 'shouldSurfaceFault
  hides a skipped view transition' green and add the unit
  case your cause needs. Subjects: `Record the hidden switch's
  view transition fault`, then one for the fix.

- [ ] **Step 1 (green): Close it.** No stub, no product
  change; report that a hidden switch surfaces no fault at
  Layer 2 and the pin now holds it.

- [ ] **Step 1 (no pin possible): Hand it to TODO.md.** Add
  one bullet at the end of `## Critical functionality path`
  with the observation and its oracle ("a Layer 2 test that
  can hide a page switches organization and collects no
  `Runtime.exceptionThrown`"). Subject: `List the hidden
  switch's view transition fault`.

---

### Task 11: Squash and Layer 1 (master's task)

- [ ] **Step 1: Squash to one commit per feature,** local
  only: the spec and this plan; W1; W2; W4 (prose and pin);
  W5 (pin, stub, fix); W6; W7 (pin, stub, fix). Keep the
  subjects above for each feature's surviving commit.

- [ ] **Step 2: Layer 1.**

Run: `./bin/test validate`
Expected: `ok | N passed | 0 failed` twice, lint clean,
`SCHEMA.svg is up to date`, `api-documentation is up to
date`, exit 0.

---

### Task 12: Layer 2 (master's task)

- [ ] **Step 1: Run it before any walk.**

Run: `./bin/test validate browser`
Expected: Layer 1's lines, then `ok | N passed | 0 failed`
for the browser suite, exit 0.

---

### Task 13: Re-walk F78 and WB27 (master and one explorer)

**Interfaces:**
- Consumes: Task 2's Setup and teardown text, Task 3's F78.
- Produces: checkpoint lines for F78 and WB27 in
  `/tmp/fusion-angle-walk-${SHA}.txt`, `SHA` being this
  branch's HEAD.

- [ ] **Step 1: Deploy.** Launch
  `./bin/deploy --local 8080 --postgres mock-data` as the
  harness's own background task, nothing wrapped around it
  (`TEST-PLAN.md` `### The master's steps` 2). Use a free
  port if another checkout holds 8080. Read the seed reveal
  once. Create the checkpoint file empty.

- [ ] **Step 2: Dispatch one explorer.** Fill
  `TEST-PLAN.md`'s `### The explorer prompt`, which begins
  `Go to Medium Church!`, and add:

```
Remaining IDs, the whole job: F78, WB27.
F78: drive every sentence, the other-tab half too.
WB27: on a fresh load of the Records page, before
clicking the work order link, record in the checkpoint
line the record's name, whether the panel is reading or
editing, and whether an instance form is open. The link
shows only while the panel is reading. Then click once.
The Cmd-click halves of WB27 and R23 are a named driver
limit: one attempt.
```

  Pass no `isolation`. The master drives nothing.

- [ ] **Step 3: Read the result, then J1.** Expect scored
  lines for F78 and WB27 and `RIG viewport clean`. A
  `STOPPED-AT SETUP` line means the display cannot hold
  1280×800: stop and tell the operator. Stop the deploy task
  with the harness's task stop and wait for `Removed`.

---

### Task 14: W3, act on the WB27 re-walk

**Files (reproduced):**
- Modify: `tests/browser/workbox-box.test.ts` (beside 'the
  Records page's work order link opens it in the workbox' at
  `:529`), a stub
  `docs/superpowers/test-plan-mitigations/YYYY-MM-DD-F2-WB27.md`,
  then `web-app/records/record-panel.ts:436-444` or what the
  cause names.
**Files (not reproduced):**
- Modify: `TEST-PLAN.md:5147-5149` (WB27).

**Interfaces:**
- Consumes: Task 13's WB27 line and the state it recorded.

- [ ] **Step 1 (reproduced): Red test first.** Add a test
  that puts the panel in the recorded state (record, mode,
  instance) and clicks `.record-wo-link`; it must fail as the
  walk did. Commit it, write the stub with `Reproduced by`
  naming it, then fix at the cause and rerun
  `workbox-box.test.ts` and `records.test.ts`. Then Tasks 11
  and 12 run again.

- [ ] **Step 1 (not reproduced): Close it in the case text.**
  After "click a work order link." add "The link shows while
  the record is open for reading, not in its edit form." Say
  in the report that the first walk's dead click was a driver
  artifact and what differed. Subject: `Say when the Records
  work order link shows`. Then `./bin/test validate` again.

- [ ] **Step 2: F78.** PASS closes W2. DRIFT again: report the
  explorer's words to the operator; change no text without a
  ruling.

---

### Task 15: Hand back (master's task)

- [ ] **Step 1: Report to the operator:** each W item's
  outcome with its commit, the pins' red or green at first
  run, any case Task 2 Step 4 listed, the gates' summary
  lines, and the branch name. `last-successful-test-plan`
  stays where it is (spec, Non-goals). Merging is the
  operator's to start.
