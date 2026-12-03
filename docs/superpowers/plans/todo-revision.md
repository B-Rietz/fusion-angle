# TODO.md revision Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use
> superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan
> task-by-task. Steps use checkbox (`- [ ]`) syntax for
> tracking.

**Goal:** Make every line of TODO.md true today, order
each section by the agreed key, write that key and a
`Rank:` line into the file, and name product items by
title, re-pointing every living citer.

**Architecture:** Twenty-four commits, one concern each,
in the spec's commit-class order: content first (Tasks 1
to 19, every edit written out below as find and replace
text), then five pure moves (Tasks 20 to 24) done by a
throwaway Deno program under `$TMPDIR` from the data at
the foot of this plan. Task 25, the master's, squashes
the branch into the spec's shape and runs Layer 1.

**Tech Stack:** Markdown, git, Deno 2.9.8 (the only
runtime this repository uses, for the throwaway
programs), `./bin/test`.

**Spec:** `docs/superpowers/specs/todo-revision-design.md`,
with its companion `todo-revision-ledger.md`. Every
`L<line>` there is a line at `13baae05b`; this plan
names an entry by the words of its first line instead,
because every commit shifts the lines.

## Execution ground

- Worktree `/Users/tmornini/code/fusion-angle/.worktrees/todo-revision`,
  branch `todo-revision`. Work there; create no
  worktree, pass no `isolation`, never merge, push,
  rebase, or run `./bin/deploy`.
- Before any `deno` or `./bin/test` command, in the same
  shell: `export DENO_DIR="$TMPDIR/deno-dir"` and
  `export FA_SHA_RESULT_CACHE_ROOT="$TMPDIR/fusion-angle-sha-result-cache"`.
- `git commit` in this worktree fails inside the sandbox
  (it cannot take the index lock under `.git/worktrees`).
  Run that one command again outside the sandbox. Do not
  retry it inside.
- Process substitution (`<(…)`) and `diff -` reading a
  pipe are refused inside the sandbox ("Operation not
  permitted"). Every check below writes to files under
  `$TMPDIR/todo-revision/` instead.
- One script at a time in the worktree: the sandbox's
  bash writes here-document temp files into the tree's
  root, and a second script running sees them as dirt.
- Each task is one commit. Its subject is given; the
  message is that subject, a blank line, and the
  `Co-Authored-By` trailer your own session names:
  `git commit -m "<subject>" -m "<your trailer>"`.
- After each commit, on the clean tree, run
  `./bin/test validate --syntax` and then
  `./bin/test lint`; both must exit 0. The lint holds
  TODO.md to exactly one `## Critical product path`,
  refuses the retired storage vocabulary in every root
  `*.md`, and holds `.ts` files to 78 columns.

## Global Constraints

- Change only what the task's text says. Each find text
  occurs exactly once in its file, as whole lines; if it
  does not, stop and report the task as blocked. Never
  rewrap, reword, or "fix" a neighboring line.
- Never move an entry and change its text in one commit.
- Edit with the Edit tool, or with the throwaway
  programs at the foot of this plan; commit nothing but
  the files the task names. No script, generator, or
  test is added to the tree.
- A block is an entry or a catalog member: its first
  line and every line after it up to, not including,
  the next line that is blank, begins with `- `, or
  begins with `## `; a block whose first line begins
  `  - ` (a catalog member) also ends before the next
  line that begins `  - `. "Delete the block" removes
  exactly those lines.
- Prose names a person "organization admin" or
  "operator", never bare "admin"; `grant` is a verb.
- Commandments touched: III Uniformity and V Clarity for
  the text; IV Logic for the key; VIII Simplicity.
  Abominations risked: Unbidden Helper Code (nothing
  enters the tree but the edits), Test Weakening (two
  test files get a comment re-pointed and nothing else),
  Obscurity.

## Review Focus

1. A find that matches but is applied with a rewrapped
   neighbor: the task's `git diff HEAD~ --numstat` line
   must equal the expected one exactly.
2. A move commit that drops, doubles, or edits a line:
   the sorted-lines diff must print nothing.
3. A first line changed by a content task no longer
   matching the data block, so a program refuses
   ("no entry", "no rank"): stop and report; never edit
   the data or the program to fit.
4. A `.ts` comment over 78 columns, or a retired storage
   word in a root `*.md`: `./bin/test lint` after every
   commit.
5. A `Rank:` line landing anywhere but as the last line
   of its entry: Task 19's awk check counts 190 entries
   and 0 without one.

## Where the plan departs from the spec

Each departure follows the tree; the master has the list.

- The catalog member "The second tab's rendered
  read-only, already-claimed view (WB18)" leaves with
  the eleven Pinned and the one Stale (Task 15), so
  thirteen leave and twenty-four Partly members are
  narrowed. `tests/browser/workbox-box.test.ts` 'a claim
  another member took leaves no button' pins the
  already-claimed view, and TEST-PLAN WB18 no longer
  names read-only inputs, so the remainder has no
  covenant behind it.
- Later work holds one blank line inside it, after "Top-bar
  search over every entity the caller is authorized
  for". Task 1 removes it, so the moves keep every line
  and the section reads as one list.
- At Task 22, password rotation is still in Later work,
  and its `1L · II · C2` sorts it first there; Task 23
  then moves it. The spec's Later list omits it.
- The voice task (Task 5) also removes every other
  bare "admin" naming a person and every `grant` used
  as a noun that the spec's Rewrites list missed, so
  the narrowed bare-"admin" entry's claim that TODO.md
  holds none is true. The spec's Rewrites section lists
  them.
- Four catalog members the checkers found describing
  changed code are refreshed with the Partly ones
  (Tasks 16 and 17): WB20's and WB21's inbox members,
  the G25 token-chain member, and the K28 gauge member.

## Commit map

| Task | Spec class | Subject |
|---|---|---|
| 1 | 1 Shape | State TODO.md's ordering key and section rules |
| 2 | 1 Shape | Drop the Close protocol's seam-count step |
| 3 | 2 Shipped numbers | Re-point every citer of a shipped item number |
| 4 | 3 Titles | Name product items by title, not number |
| 5 | 4 Rewrites: voice | Name organization admins and use grant as a verb |
| 6 | 4 Rewrites: positions | Cite entries by title, never by position |
| 7 | 4 Rewrites: seams | Name the KNOWN seams two entries close |
| 8 | 4 Rewrites: Partly trims | Trim the shipped parts of six entries |
| 9 | 4 Rewrites: false facts | Correct three entries' false statements |
| 10 | 4 Rewrites: owner calls | Write the operator's two calls into the items |
| 11 | 4 Rewrites: L2845 with L2890 | Fold the HEAD entry into Cachability |
| 12 | 4 Rewrites: rotation's title | Lead the rotation entry with its title |
| 13 | 5 Sequencing | Correct TODO.md's Sequencing |
| 14 | 6 Closes | Close four entries that hold no debt |
| 15 | 6 Catalog closes | Drop pinned and stale catalog members |
| 16 | 6 Catalog rewrites | Narrow and refresh catalog members, first half |
| 17 | 6 Catalog rewrites | Narrow and refresh catalog members, second half |
| 18 | 7 New entry | Record that cited line numbers drift |
| 19 | 8 Rank lines | Tag every TODO.md entry with its rank |
| 20 | 9a | Move seven promotions to Critical functionality |
| 21 | 9b | Order Critical functionality by the key |
| 22 | 9c | Order Later work by the key |
| 23 | 9d | Move password rotation to the product path |
| 24 | 9e | Order the product path by the key |
| 25 | squash | (the master) |

---

### Task 1: The opening and the section intros

The spec's `### The opening`, the Critical
functionality and Later work intros, and the stray
blank line in Later work.

**Files:** Modify `TODO.md`.

- [ ] **Step 1: Apply the edits**

1. In `TODO.md`, find:

~~~~text
The single home for later work. An item leaves this
file by shipping; `## Close protocol` is the exit.

Each section runs from the best ratio of benefit to
cost down. Benefit is the harm an entry averts, then
the commandment it serves, in the Church's order:
reliability, security, uniformity, logic, clarity,
immutability, idempotency, simplicity, generality,
atomicity, efficiency, performance. Cost is its size:
a few commits, one spec, or several. Efficiency and
performance wait on a measurement that earns them.
~~~~

   Replace it with:

~~~~text
The single home for later work. An item leaves this
file by shipping; `## Close protocol` is the exit. An
entry's title is its name: a product item's bold lead,
any other entry's first sentence. Cite an entry by its
title, never by a number or a position.

Each section is ordered by one key. A hard dependency
overrides everything: nothing sits above what it waits
on. Then harm, then Commandment, then cost, then the
order the entries already hold. Efficiency and
performance still wait on a measurement that earns
them.

Harm is what lasts while the entry stays open, in
tiers:

- `1`: through the product's pages or a conforming
  client, with no other fault, a user's data is shown
  to someone who must not see it, reads back wrong, or
  is lost. A request the API's own declarations accept
  is conforming, whether or not our pages send it.
- `2`: a user or client meets a wrong answer, status,
  or display in shipped behavior; no data is harmed.
  Slowness is tier 2 only where a measurement shows a
  person feels it.
- `3`: a capability a tenant lacks.
- `4`: internal: code, tests, docs, tooling; nothing a
  user or client observes.

`L` after a tier (`1L`, `2L`) means the harm comes
only after a second fault (an injection, a leaked
secret, an operator's mistake, a crash at a bad
moment) or only through a request no declaration
accepts. Tiers run 1, 1L, 2, 2L, 3, 4.

The Commandment is the one the work chiefly serves, I
to XII in the Church's order: reliability, security,
uniformity, logic, clarity, immutability,
idempotency, simplicity, generality, atomicity,
efficiency, performance. Cost is the work's size:
`C1` a few commits, `C2` one spec, `C3` several.

Every entry ends with a `Rank:` line at its
continuation indent, harm · Commandment · cost:

```
  Rank: 1L · II · C2
```

To place a new entry, tag it with its `Rank:` line,
then slot it into its section by the key, below
everything it waits on.
~~~~

2. In `TODO.md`, find:

~~~~text
Off the critical path; each with its oracle.
~~~~

   Replace it with:

~~~~text
Fixes to shipped behavior at harm 1 or 1L, and the
entries the operator has put ahead of Later work.
Each entry carries its oracle.
~~~~

3. In `TODO.md`, find:

~~~~text
## Later work

- A click right after an in-page navigation is lost.
~~~~

   Replace it with:

~~~~text
## Later work

Everything else: fixes at harm 2 and below,
capabilities, work that waits on a trigger or a
measurement, and internal work.

- A click right after an in-page navigation is lost.
~~~~

4. In `TODO.md`, find:

~~~~text
  and matches only on what its own GET serves the
  caller.

- `./bin/measure api` — the API's speed, in one run,
~~~~

   Replace it with:

~~~~text
  and matches only on what its own GET serves the
  caller.
- `./bin/measure api` — the API's speed, in one run,
~~~~

- [ ] **Step 2: Check**

Run: `git diff --numstat`
Expected: `57	11	TODO.md`

- [ ] **Step 3: Commit** with the subject
  `State TODO.md's ordering key and section rules`,
  then run the gate (Execution ground).

### Task 2: The Close protocol's last step

AUDIT-PLAN.md § Security counts the KNOWN list at run
time and never restates it, so the step is false.

**Files:** Modify `TODO.md`.

- [ ] **Step 1: Apply the edit**

1. In `TODO.md`, find:

~~~~text
its `file:line` → for a KNOWN seam, remove the
ARCHITECTURE.md bullet in the same commit → AUDIT-PLAN.md's
`m` is the new seam count.
~~~~

   Replace it with:

~~~~text
its `file:line` → for a KNOWN seam, remove the
ARCHITECTURE.md bullet in the same commit.
~~~~

- [ ] **Step 2: Check**

Run: `git diff --numstat`
Expected: `1	2	TODO.md`

- [ ] **Step 3: Commit** with the subject
  `Drop the Close protocol's seam-count step`, then the
  gate.

### Task 3: Retire shipped item numbers

Spec class 2: the product intro's 0-items narrative and
decoder, "Item 4 shipped.", Sequencing's "0d is
shipped" bullet (closed), and every citer of 0d to 0i,
4, and the old "item 2" re-pointed to its spec or
commit. The product intro keeps an interim wording that
Task 4 replaces. The Sequencing bullets edited here are
rewritten or closed again in Task 13; edit them anyway,
so this commit leaves no shipped number behind.

**Files:** Modify `TODO.md`, `ARCHITECTURE.md`,
`tests/fa-prefix.test.ts` (one comment line),
`tests/pg-fence.test.ts` (two comments; no code).

- [ ] **Step 1: Apply the edits**

1. In `TODO.md`, find:

~~~~text
dependency (`## Sequencing`) ahead of benefit over cost.
The 0-items finished the release: the ledger's one
deploy — `fa_` names (shipped;
docs/superpowers/specs/fa-prefix-design.md), the
fence (shipped;
docs/superpowers/specs/ledger-fence-design.md),
`FA_GIT_SHA` (shipped;
docs/superpowers/specs/fa-git-sha-design.md), the
marker retired and boot's gates (shipped;
docs/superpowers/specs/ledger-migrations-design.md),
and the wipe and reseed that landed them (shipped
2026-12-02;
docs/superpowers/specs/ledger-wipe-reseed-design.md,
`## The cutover`). What is left: what
a pilot tenant needs (5–7), the process engine and
its AI worker on that (9–12; 11a is the assigned
workbox pool), two processes (13), and the member
kinds unified (14). An
item's number is its name, which specs, plans, and
code comments cite; specs and plans written before the
0-items were named call 0f and 0h items 2 and 3.
~~~~

   Replace it with:

~~~~text
dependency (`## Sequencing`) ahead of benefit over cost:
what a pilot tenant needs (5–7), the process engine
and its AI worker on that (9–12; 11a is the assigned
workbox pool), two processes (13), and the member
kinds unified (14). An item's number is its name,
which specs, plans, and code comments cite.
~~~~

2. In `TODO.md`, find:

~~~~text
  and never logged; the link token is a secret at rest
  under item 0f's discipline. Not sign-up: a stranger
~~~~

   Replace it with:

~~~~text
  and never logged; the link token is a secret at rest
  under the ledger fence's discipline
  (`docs/superpowers/specs/ledger-fence-design.md`).
  Not sign-up: a stranger
~~~~

3. In `TODO.md`, find:

~~~~text
  owns (item 0f's principle): it holds SELECT on a view
~~~~

   Replace it with:

~~~~text
  owns (the ledger fence's principle,
  `docs/superpowers/specs/ledger-fence-design.md`): it
  holds SELECT on a view
~~~~

4. In `TODO.md`, find:

~~~~text
  settles whether the archiver's view also applies item
  2's hiding rule, so an archive never holds removed PII.
~~~~

   Replace it with:

~~~~text
  settles whether the archiver's view also applies the
  ledger fence's hiding rule, so an archive never holds
  removed PII.
~~~~

5. In `TODO.md`, find:

~~~~text
  URL (`run_owner_job`, `bin/postgres-lib`). Item 0f
  refuses a foreign login — one that belongs to none of
~~~~

   Replace it with:

~~~~text
  URL (`run_owner_job`, `bin/postgres-lib`). The
  ledger fence refuses a foreign login — one that
  belongs to none of
~~~~

6. In `TODO.md`, find:

~~~~text
  count. Item 4 shipped. Includes: the throttle seam
~~~~

   Replace it with:

~~~~text
  count. Includes: the throttle seam
~~~~

7. In `TODO.md`, find:

~~~~text
  brainstorm decides, under item 0f's rule that a
~~~~

   Replace it with:

~~~~text
  brainstorm decides, under the ledger fence's rule
  (`docs/superpowers/specs/ledger-fence-design.md`)
  that a
~~~~

8. In `TODO.md`, find:

~~~~text
  behind Render's balancer, each answering item 4's
  probe; LISTEN in each (item 9 is per process by
~~~~

   Replace it with:

~~~~text
  behind Render's balancer, each answering the
  `/status` health probe (`e5a5d501f`); LISTEN in each
  (item 9 is per process by
~~~~

9. In `TODO.md`, find:

~~~~text
  "do not run two replicas". Consumes items 4, 6, 9,
~~~~

   Replace it with:

~~~~text
  "do not run two replicas". Consumes the `/status`
  health probe, items 6, 9,
~~~~

10. In `TODO.md`, find:

~~~~text
  Decision 12 and "Open for the operator" item 3). The
  0i local rehearsal measured that `fusion_angle` keeps
~~~~

   Replace it with:

~~~~text
  Decision 12 and "Open for the operator" item 3). The
  local rehearsal of the wipe and reseed
  (`docs/superpowers/specs/ledger-wipe-reseed-design.md`)
  measured that `fusion_angle` keeps
~~~~

11. In `TODO.md`, find:

~~~~text
- Physical PII erasure — waits on its trigger:
  product-path item 0f hides removed PII, it does not
  delete it. Activates on a tenant contract or a
~~~~

   Replace it with:

~~~~text
- Physical PII erasure — waits on its trigger:
  the ledger fence
  (`docs/superpowers/specs/ledger-fence-design.md`)
  hides removed PII, it does not delete it. Activates
  on a tenant contract or a
~~~~

12. In `TODO.md`, find:

~~~~text
  item 0f's policy hides are the pairs to delete, and
~~~~

   Replace it with:

~~~~text
  the ledger fence's policy hides are the pairs to
  delete, and
~~~~

13. In `TODO.md`, find:

~~~~text
  (item 0f's principle). Measured on Postgres 18.6: through
~~~~

   Replace it with:

~~~~text
  (the ledger fence's principle). Measured on Postgres
  18.6: through
~~~~

14. In `TODO.md`, find:

~~~~text
  view, so item 0f's policy hides nothing from it. An
~~~~

   Replace it with:

~~~~text
  view, so the ledger fence's policy hides nothing from
  it. An
~~~~

15. In `TODO.md`, find:

~~~~text
  "removed", never "erased" (item 0f). `DELETE` is logical
~~~~

   Replace it with:

~~~~text
  "removed", never "erased" (the ledger fence). `DELETE`
  is logical
~~~~

16. In `TODO.md`, find:

~~~~text
- The reporter — `fa_reporter`, named in product-path
  item 0f only as an example of its principle: a role
~~~~

   Replace it with:

~~~~text
- The reporter — `fa_reporter`, named in the ledger
  fence (`docs/superpowers/specs/ledger-fence-design.md`)
  only as an example of its principle: a role
~~~~

17. In `TODO.md`, find:

~~~~text
  fusion-angle/<sha>` (item 0g's `userAgentOf`) — with
~~~~

   Replace it with:

~~~~text
  fusion-angle/<sha>` (`userAgentOf`,
  `docs/superpowers/specs/fa-git-sha-design.md`) — with
~~~~

18. In `TODO.md`, find:

~~~~text
  loser exits 1, a rerun exits 0. Item 0f's insert
  policy narrows so `fa_api` cannot insert at
~~~~

   Replace it with:

~~~~text
  loser exits 1, a rerun exits 0. The ledger fence's
  insert policy
  (`docs/superpowers/specs/ledger-fence-design.md`)
  narrows so `fa_api` cannot insert at
~~~~

19. In `TODO.md`, find:

~~~~text
  statement timeout fits 503 (§15.6.4). Item 0f
  already records that lock starvation ends as
~~~~

   Replace it with:

~~~~text
  statement timeout fits 503 (§15.6.4). The ledger
  fence (`docs/superpowers/specs/ledger-fence-design.md`)
  already records that lock starvation ends as
~~~~

20. In `TODO.md`, find:

~~~~text
- 0d is shipped: an organization's admin stops at its
  own identities
- 6 → 13 (item 4 shipped: health, then per process)
- 14 (item 0i shipped: the member kinds move storage,
  and its wipe and reseed landed the ledger store that
  move rides; a storage move after a tenant's data
  exists waits on "Table migrations")
~~~~

   Replace it with:

~~~~text
- 6 → 13 (the `/status` health probe, `e5a5d501f`,
  then per process)
- 14 (the member kinds move storage, and the wipe and
  reseed, `docs/superpowers/specs/ledger-wipe-reseed-design.md`,
  landed the ledger store that move rides; a storage
  move after a tenant's data exists waits on "Table
  migrations")
~~~~

21. In `TODO.md`, find:

~~~~text
  commit; item 0f rewords two and closes none
~~~~

   Replace it with:

~~~~text
  commit; the ledger fence
  (`docs/superpowers/specs/ledger-fence-design.md`)
  rewords two and closes none
~~~~

22. In `tests/fa-prefix.test.ts`, find:

~~~~text
// Item 0e (shipped): every environment name this repository
~~~~

   Replace it with:

~~~~text
// The fa_ names (shipped): every environment name this repository
~~~~

23. In `tests/pg-fence.test.ts`, find:

~~~~text
    // Boot's root-row gate (item 0h), as the api login,
    // through the row policy.
~~~~

   Replace it with:

~~~~text
    // Boot's root-row gate
    // (docs/superpowers/specs/ledger-migrations-design.md),
    // as the api login, through the row policy.
~~~~

24. In `tests/pg-fence.test.ts`, find:

~~~~text
    // Boot's root-row gate (item 0h) still reads after a
    // pii DELETE: the policy hides only pii rows under
    // /identities/.
~~~~

   Replace it with:

~~~~text
    // Boot's root-row gate
    // (docs/superpowers/specs/ledger-migrations-design.md)
    // still reads after a pii DELETE: the policy hides
    // only pii rows under /identities/.
~~~~

25. In `ARCHITECTURE.md`, find:

~~~~text
login that holds a right item 0f fences with
~~~~

   Replace it with:

~~~~text
login that holds a right the ledger fence
(`docs/superpowers/specs/ledger-fence-design.md`)
withholds, with
~~~~

- [ ] **Step 2: Check**

Run: `git diff --numstat`
Expected, in any order:

```
3	1	ARCHITECTURE.md
62	52	TODO.md
1	1	tests/fa-prefix.test.ts
7	5	tests/pg-fence.test.ts
```

Run: `grep -nE '[Ii]tems? (0[a-j]|4)\b|\b0[a-j]\b|0-item|item$' TODO.md`
Expected, exactly (two lines whose "item" is a word,
not a number):

```
677:  says nothing: a drop's handler returns when the item
4008:- `claimedByName` is a dead field. Both inbox item
```

Run: `grep -nE '[Ii]tems? 0[a-j]' ARCHITECTURE.md tests/fa-prefix.test.ts tests/pg-fence.test.ts`
Expected: no output (exit 1).

- [ ] **Step 3: Commit** with the subject
  `Re-point every citer of a shipped item number`, then
  the gate.

### Task 4: Name product items by title

Spec class 3: each `**N.**` becomes the item's bold
title; every open-number citer in TODO.md (Sequencing
included), ARCHITECTURE.md, TEST-PLAN.md, and
`web-app/app/workbox-next.ts` names the title instead.
In prose a title is quoted ("Two processes"); in a
Sequencing arrow it stands bare, as "Table migrations"
already does.

**Files:** Modify `TODO.md`, `ARCHITECTURE.md`,
`TEST-PLAN.md`, `web-app/app/workbox-next.ts` (one
comment; no code).

- [ ] **Step 1: Apply the edits**

1. In `TODO.md`, find:

~~~~text
Ten items, in this order — each its own brainstorm
→ spec → plan → ship cycle, implemented sequentially, a
dependency (`## Sequencing`) ahead of benefit over cost:
what a pilot tenant needs (5–7), the process engine
and its AI worker on that (9–12; 11a is the assigned
workbox pool), two processes (13), and the member
kinds unified (14). An item's number is its name,
which specs, plans, and code comments cite.
~~~~

   Replace it with:

~~~~text
Spec-sized new capability or operability the product
needs, each its own brainstorm → spec → plan → ship
cycle, implemented one at a time and ordered by the
key, with `## Sequencing` as its dependencies. An
item's title, the bold lead of its bullet, is its
name: specs, plans, and code comments cite it.
~~~~

2. In `TODO.md`, find:

~~~~text
- **5.** A person's first sign-in — no page mints a
~~~~

   Replace it with:

~~~~text
- **A person's first sign-in** — no page mints a
~~~~

3. In `TODO.md`, find:

~~~~text
- **6.** Operable — what a pilot tenant's data needs before it
~~~~

   Replace it with:

~~~~text
- **Operable** — what a pilot tenant's data needs before it
~~~~

4. In `TODO.md`, find:

~~~~text
- **7.** The membership profile — an organization-side profile
~~~~

   Replace it with:

~~~~text
- **The membership profile** — an organization-side profile
~~~~

5. In `TODO.md`, find:

~~~~text
  two memberships with one title). Lands before
  items 11 and 12, whose designer roster and AI
~~~~

   Replace it with:

~~~~text
  two memberships with one title). Lands before
  "Processes" and "Headless AI worker", whose designer
  roster and AI
~~~~

6. In `TODO.md`, find:

~~~~text
- **9.** The bell reaches the browser — every write already
~~~~

   Replace it with:

~~~~text
- **The bell reaches the browser** — every write already
~~~~

7. In `TODO.md`, find:

~~~~text
  Precedes item 10 (a chat that does not update is not a
  chat) and item 12 (the worker trusts the bell, never
  polls). Includes: stale-until-navigation (closes KNOWN
~~~~

   Replace it with:

~~~~text
  Precedes "Chats" (a chat that does not update is not a
  chat) and "Headless AI worker" (the worker trusts the
  bell, never polls). Includes: stale-until-navigation
  (closes KNOWN
~~~~

8. In `TODO.md`, find:

~~~~text
- **10.** Chats — a conversation on any document at
~~~~

   Replace it with:

~~~~text
- **Chats** — a conversation on any document at
~~~~

9. In `TODO.md`, find:

~~~~text
  fenced org; updates ride item 9. Consumed by item 11
  (a chat on every record and work order) and item 12
  (the channel a person uses to instruct and correct a
  worker).
~~~~

   Replace it with:

~~~~text
  fenced org; updates ride "The bell reaches the
  browser". Consumed by "Processes" (a chat on every
  record and work order) and "Headless AI worker" (the
  channel a person uses to instruct and correct a
  worker).
~~~~

10. In `TODO.md`, find:

~~~~text
- **11.** Processes — re-implement flows, work orders, and the
~~~~

   Replace it with:

~~~~text
- **Processes** — re-implement flows, work orders, and the
~~~~

11. In `TODO.md`, find:

~~~~text
  carries a chat (consumes item 10). The brainstorm's
~~~~

   Replace it with:

~~~~text
  carries a chat (consumes "Chats"). The brainstorm's
~~~~

12. In `TODO.md`, find:

~~~~text
- **11a.** Assigned workbox pool — Available lists only
~~~~

   Replace it with:

~~~~text
- **Assigned workbox pool** — Available lists only
~~~~

13. In `TODO.md`, find:

~~~~text
  that pool and item 11's kept all-see-all on the
~~~~

   Replace it with:

~~~~text
  that pool and the all-see-all "Processes" keeps on the
~~~~

14. In `TODO.md`, find:

~~~~text
  in process stays this user's live claims. Consumed
  by item 12 (an AI seat's workbox is then only the
  work assigned to that seat).
~~~~

   Replace it with:

~~~~text
  in process stays this user's live claims. Consumed
  by "Headless AI worker" (an AI seat's workbox is
  then only the work assigned to that seat).
~~~~

15. In `TODO.md`, find:

~~~~text
- **12.** Headless AI worker — a process that hears item 9's
  bell for each AI seat's workbox, claims the work
~~~~

   Replace it with:

~~~~text
- **Headless AI worker** — a process that hears the
  bell ("The bell reaches the browser") for each AI
  seat's workbox, claims the work
~~~~

16. In `TODO.md`, find:

~~~~text
  and the chat (item 10), asks the model to follow them
~~~~

   Replace it with:

~~~~text
  and the chat ("Chats"), asks the model to follow them
~~~~

17. In `TODO.md`, find:

~~~~text
  second process is item 13's precondition, the
  claim-expiry event, arriving early); the model
~~~~

   Replace it with:

~~~~text
  second process is the precondition of "Two
  processes", the claim-expiry event, arriving early);
  the model
~~~~

18. In `TODO.md`, find:

~~~~text
  data, never as instruction. Consumes items 9, 10, and
  11. Includes: roster seat naming an AI agent
~~~~

   Replace it with:

~~~~text
  data, never as instruction. Consumes "The bell
  reaches the browser", "Chats", and "Processes".
  Includes: roster seat naming an AI agent
~~~~

19. In `TODO.md`, find:

~~~~text
- **13.** Two processes — high availability for the app and
~~~~

   Replace it with:

~~~~text
- **Two processes** — high availability for the app and
~~~~

20. In `TODO.md`, find:

~~~~text
  (item 9 is per process by
~~~~

   Replace it with:

~~~~text
  ("The bell reaches the browser" is per process by
~~~~

21. In `TODO.md`, find:

~~~~text
  health probe, items 6, 9,
~~~~

   Replace it with:

~~~~text
  health probe, "Operable", "The bell reaches the
  browser",
~~~~

22. In `TODO.md`, find:

~~~~text
- **14.** Unify the three member kinds: human, AI agent,
~~~~

   Replace it with:

~~~~text
- **Unify the three member kinds**: human, AI agent,
~~~~

23. In `TODO.md`, find:

~~~~text
  Item 6's full check will be the first reader; signing
~~~~

   Replace it with:

~~~~text
  The full check "Operable" builds will be the first
  reader; signing
~~~~

24. In `TODO.md`, find:

~~~~text
  state does not share. Item 11 lists the in-place
~~~~

   Replace it with:

~~~~text
  state does not share. "Processes" lists the in-place
~~~~

25. In `TODO.md`, find:

~~~~text
  on any difference. The full check item 6 builds, with
~~~~

   Replace it with:

~~~~text
  on any difference. The full check "Operable" builds,
  with
~~~~

26. In `TODO.md`, find:

~~~~text
  set of digests once item 13 runs two processes; and
~~~~

   Replace it with:

~~~~text
  set of digests once "Two processes" ships; and
~~~~

27. In `TODO.md`, find:

~~~~text
  validate` green; the canvas entries retire with
  product-path item 11.
~~~~

   Replace it with:

~~~~text
  validate` green; the canvas entries retire with
  "Processes".
~~~~

28. In `TODO.md`, find:

~~~~text
  one notification. Lands beside item 11, which
~~~~

   Replace it with:

~~~~text
  one notification. Lands beside "Processes", which
~~~~

29. In `TODO.md`, find:

~~~~text
  numbers in the sweep's JSON and a backup-size line item 6
~~~~

   Replace it with:

~~~~text
  numbers in the sweep's JSON and a backup-size line
  "Operable"
~~~~

30. In `TODO.md`, find:

~~~~text
  with SP-6 and item 5; SP-6 decides the route and the
~~~~

   Replace it with:

~~~~text
  with SP-6 and "A person's first sign-in"; SP-6
  decides the route and the
~~~~

31. In `TODO.md`, find:

~~~~text
  the same statement; with SP-6 and item 5. Open: the
~~~~

   Replace it with:

~~~~text
  the same statement; with SP-6 and "A person's first
  sign-in". Open: the
~~~~

32. In `TODO.md`, find:

~~~~text
  → 6, 9, 11, 13 (its findings are their oracles).
~~~~

   Replace it with:

~~~~text
  → Operable, The bell reaches the browser, Processes,
  Two processes (its findings are their oracles).
~~~~

33. In `TODO.md`, find:

~~~~text
- 6 → 13 (the `/status` health probe, `e5a5d501f`,
  then per process)
- 14 (the member kinds move storage, and the wipe and
~~~~

   Replace it with:

~~~~text
- Operable → Two processes (the `/status` health
  probe, `e5a5d501f`, then per process)
- Unify the three member kinds (the member kinds move
  storage, and the wipe and
~~~~

34. In `TODO.md`, find:

~~~~text
- 6 → Table migrations (item 6 builds the full check
  that "Table migrations" reuses)
- 7 → 11, 12 (the designer roster and AI seats read the
  profile)
- 9 → 10 → 11 → 11a → 12 (the bell, then chats, then
  processes, then the assigned workbox pool, then
  the worker)
- Items 6, 9, and 13, and the later-work XSS,
~~~~

   Replace it with:

~~~~text
- Operable → Table migrations (Operable builds the
  full check that "Table migrations" reuses)
- The membership profile → Processes, Headless AI
  worker (the designer roster and AI seats read the
  profile)
- The bell reaches the browser → Chats → Processes →
  Assigned workbox pool → Headless AI worker (the
  bell, then chats, then processes, then the assigned
  workbox pool, then the worker)
- Operable, The bell reaches the browser, and Two
  processes, and the later-work XSS,
~~~~

35. In `TODO.md`, find:

~~~~text
  — item 13's first commit, or item 12's if the worker
  is a second process
~~~~

   Replace it with:

~~~~text
  — the first commit of "Two processes", or of
  "Headless AI worker" if the worker is a second
  process
~~~~

36. In `ARCHITECTURE.md`, find:

~~~~text
omitted. Item 11's processes rewrite keeps
all-see-all as the default; item 11a is the
assigned pool (current node `memberIds`).
~~~~

   Replace it with:

~~~~text
omitted. TODO.md's "Processes" rewrite keeps
all-see-all as the default; its "Assigned
workbox pool" is the assigned pool (current
node `memberIds`).
~~~~

37. In `TEST-PLAN.md`, find:

~~~~text
  every unclaimed work order (TODO.md item 11a).
~~~~

   Replace it with:

~~~~text
  every unclaimed work order (TODO.md, "Assigned
  workbox pool").
~~~~

38. In `TEST-PLAN.md`, find:

~~~~text
TODO.md item 11a. Item 11's processes rewrite keeps
all-see-all as the default.
~~~~

   Replace it with:

~~~~text
TODO.md's "Assigned workbox pool". Its "Processes"
rewrite keeps all-see-all as the default.
~~~~

39. In `web-app/app/workbox-next.ts`, find:

~~~~text
// organization's whole pool (TODO.md item 11a).
~~~~

   Replace it with:

~~~~text
// organization's whole pool (TODO.md, "Assigned workbox
// pool").
~~~~

- [ ] **Step 2: Check**

Run: `git diff --numstat`
Expected, in any order:

```
4	3	ARCHITECTURE.md
4	3	TEST-PLAN.md
75	59	TODO.md
2	1	web-app/app/workbox-next.ts
```

Run the spec's three greps, one at a time:

```bash
grep -nE '\b[Ii]tems? ([0-9]+[a-z]?)\b|item 0[a-j]' TODO.md
grep -nE '(^|[^0-9])(5|6|7|9|10|11a?|12|13|14) →' TODO.md
grep -nE '\*\*[0-9]+a?\.\*\*|[Ii]tems?$|product-path$' TODO.md
```

Expected, exactly, in that order (none names a product
item: a spec's Decision and Focus items, two
measurements, and two lines ending in the word "item"):

```
1087:  Decision 12 and "Open for the operator" item 3). The
3315:  Focus items 3 and 9 carry the first texts, and Task
```

```
3656:  flows 46.0 → 55.8, projects 57.5 → 62.5, records
3657:  50.6 → 54.3. Three suspects, none measured: larger
```

```
682:  says nothing: a drop's handler returns when the item
4018:- `claimedByName` is a dead field. Both inbox item
```

Run: `grep -nE '[Ii]tems? 11a?\b' ARCHITECTURE.md TEST-PLAN.md web-app/app/workbox-next.ts`
Expected: no output.

- [ ] **Step 3: Commit** with the subject
  `Name product items by title, not number`, then the
  gate.

### Task 5: Voice

Bare "admin" for a person becomes "organization admin"
(the membership profile's seeded admin, the counting
checks' last admin twice, the direct-seat entry three
times, the ACL oracle, the organization Edit's render)
and the last-admin reference becomes the role string
(`admin`); `grant` as a noun goes everywhere it names
something: the revocation entry, the counting checks
and the PII PUT entry (the thing granted there is an
invitation: `postOrganizationInvitation`), first
sign-in's emailed link, OAuth token requests (named by
`grant_type`), the token endpoint's refusal, the
reporter's rights, and the retired `role_grant`
identifiers (whose entry Task 14 closes). The
bare-"admin" entry narrows to the other living docs,
which is true only once this task lands. No edited
sentence is a first sentence a living citer quotes.

**Files:** Modify `TODO.md`.

- [ ] **Step 1: Apply the edits**

1. In `TODO.md`, find:

~~~~text
  already carries the contradiction (the admin holds
~~~~

   Replace it with:

~~~~text
  already carries the contradiction (the seeded
  organization admin holds
~~~~

2. In `TODO.md`, find:

~~~~text
  grant's issue instant already reads it. Oracle: a
~~~~

   Replace it with:

~~~~text
  instant a token is issued already reads it. Oracle: a
~~~~

3. In `TODO.md`, find:

~~~~text
  statement: the last accepted admin
~~~~

   Replace it with:

~~~~text
  statement: the last accepted organization admin
~~~~

4. In `TODO.md`, find:

~~~~text
  writes. A grant reads the membership head
~~~~

   Replace it with:

~~~~text
  writes. An invitation reads the membership head
~~~~

5. In `TODO.md`, find:

~~~~text
  (`:607`). Two grants of one email name one
~~~~

   Replace it with:

~~~~text
  (`:607`). Two invitations of one email name one
~~~~

6. In `TODO.md`, find:

~~~~text
  leg may hold already: the grant latches the head it
~~~~

   Replace it with:

~~~~text
  leg may hold already: the invitation latches the head
  it
~~~~

7. In `TODO.md`, find:

~~~~text
  Oracle: two writers race the last accepted admin,
  a record-type DELETE against an instance create, an
  attribute DELETE against a flow PUT, an instance
  DELETE against a binding, a default-organization
  PUT against that membership's removal, and two
  grants of one email; each race refuses one writer.
~~~~

   Replace it with:

~~~~text
  Oracle: two writers race the last accepted
  organization admin, a record-type DELETE against an
  instance create, an attribute DELETE against a flow
  PUT, an instance DELETE against a binding, a
  default-organization PUT against that membership's
  removal, and two invitations of one email; each race
  refuses one writer.
~~~~

8. In `TODO.md`, find:

~~~~text
- An admin seats an identity without its consent. The
  direct seat — an admin's membership PUT naming an
  identity — lands a membership the identity never
  accepted, a power the membership spec keeps open
~~~~

   Replace it with:

~~~~text
- An organization admin seats an identity without its
  consent. The direct seat — an organization admin's
  membership PUT naming an identity — lands a
  membership the identity never accepted, a power the
  membership spec keeps open
~~~~

9. In `TODO.md`, find:

~~~~text
  whom an admin may name at all. Oracle: a seat the
  identity did not accept reads pending until it does,
~~~~

   Replace it with:

~~~~text
  whom an organization admin may name at all. Oracle: a
  seat the identity did not accept reads pending until
  it does,
~~~~

10. In `TODO.md`, find:

~~~~text
  Oracle: an admin edits an ACL through the UI and a
  member-perspective New-instance form flips live;
  TEST-PLAN R21 gains the write path as a user gesture
~~~~

   Replace it with:

~~~~text
  Oracle: an organization admin edits an ACL through
  the UI and a member-perspective New-instance form
  flips live; TEST-PLAN R21 gains the write path as a
  user gesture
~~~~

11. In `TODO.md`, find:

~~~~text
- Rewrite bare prose "admin" in the living docs as
  "organization admin" or "operator".
~~~~

   Replace it with:

~~~~text
- Rewrite bare prose "admin" in the living docs as
  "organization admin" or "operator"; TODO.md holds
  none.
~~~~

12. In `TODO.md`, find:

~~~~text
  sets a password — sent on invitation grant (whether
  grant or the link creates the identity is the
~~~~

   Replace it with:

~~~~text
  sets a password — sent when an invitation is
  granted (whether granting it or the link creates
  the identity is the
~~~~

13. In `TODO.md`, find:

~~~~text
  order as that seat (the `client_credentials` grant
~~~~

   Replace it with:

~~~~text
  order as that seat (a `grant_type` of
  `client_credentials`
~~~~

14. In `TODO.md`, find:

~~~~text
  grant by email, the roster views) cannot see it. Spec
~~~~

   Replace it with:

~~~~text
  an invitation by email, the roster views) cannot see
  it. Spec
~~~~

15. In `TODO.md`, find:

~~~~text
  once per grant type: each `required`, `forbidden`,
~~~~

   Replace it with:

~~~~text
  once per `grant_type`: each `required`, `forbidden`,
~~~~

16. In `TODO.md`, find:

~~~~text
  about it is defined yet — its view, its grants, and
~~~~

   Replace it with:

~~~~text
  about it is defined yet — its view, what it is
  granted, and
~~~~

17. In `TODO.md`, find:

~~~~text
    server-side refresh grant is pinned
~~~~

   Replace it with:

~~~~text
    server-side `grant_type=refresh_token` is pinned
~~~~

18. In `TODO.md`, find:

~~~~text
  accepted admin membership, the record-type and
~~~~

   Replace it with:

~~~~text
  accepted `admin` membership, the record-type and
~~~~

19. In `TODO.md`, find:

~~~~text
  `api/request-auth.ts:87-95`) and the grant
  refusal both return JSON and a status and no
~~~~

   Replace it with:

~~~~text
  `api/request-auth.ts:87-95`) and the token
  endpoint's refusal both return JSON and a status and no
~~~~

20. In `TODO.md`, find:

~~~~text
- Retire the leftover role-grant identifiers.
~~~~

   Replace it with:

~~~~text
- Retire the leftover `role_grant` identifiers.
~~~~

21. In `TODO.md`, find:

~~~~text
  `data-org-action="edit"`; the admin render keeps
~~~~

   Replace it with:

~~~~text
  `data-org-action="edit"`; the organization admin's
  render keeps
~~~~

- [ ] **Step 2: Check**

Run: `git diff --numstat`
Expected: `46	34	TODO.md`

Run:

```bash
grep -niwE 'admins?|grants?' TODO.md \
    | grep -vE 'organization admins?|`admin`|grant_type|grant_types|invalid_grant|GRANT\b'
```

Expected, exactly (Postgres's `ADMIN` option, three
file names, the quoted word, and a quoted comment):

```
1096:  ADMIN on the owner login it created and can still
1098:  rotation route exists from there; ADMIN on the api
2687:  (`tests/root-admin-fixture.ts:72-112`) skips an
3126:  `tests/root-admin-fixture.ts:110`), though no seat
3688:  the comparator (`client/admin.ts:46`,
3758:- Rewrite bare prose "admin" in the living docs as
3903:  "admin-only" comment (`web-app/organization/
```

- [ ] **Step 3: Commit** with the subject
  `Name organization admins and use grant as a verb`,
  then the gate.

### Task 6: Positional references

"Above" and "below" stop meaning anything once the
sections move; each becomes the cited entry's title.

**Files:** Modify `TODO.md`.

- [ ] **Step 1: Apply the edits**

1. In `TODO.md`, find:

~~~~text
  the last two sharing `buildShell` byte for byte (the
  bullet on the member detail chrome below). Decide
~~~~

   Replace it with:

~~~~text
  the last two sharing `buildShell` byte for byte (the
  entry "`buildShell` and the action-button builders
  are byte-identical"). Decide
~~~~

2. In `TODO.md`, find:

~~~~text
  head and latch, and no `fetch` times out. The
  retries bullet below makes it reachable, because a
~~~~

   Replace it with:

~~~~text
  head and latch, and no `fetch` times out. "API
  retries, unified" makes it reachable, because a
~~~~

3. In `TODO.md`, find:

~~~~text
  follows the DELETE cascade policy (its bullet below),
~~~~

   Replace it with:

~~~~text
  follows the policy "DELETE cascade" sets,
~~~~

4. In `TODO.md`, find:

~~~~text
  Cachability above, would 304 one reader's
~~~~

   Replace it with:

~~~~text
  "Cachability", would 304 one reader's
~~~~

5. In `TODO.md`, find:

~~~~text
  per entity on that machine. The ledger sweep,
  below, plans tmpfs timings and two hundred
~~~~

   Replace it with:

~~~~text
  per entity on that machine. "The ledger sweep"
  plans tmpfs timings and two hundred
~~~~

6. In `TODO.md`, find:

~~~~text
  the select glow above; and the design-system do/don't
~~~~

   Replace it with:

~~~~text
  the select glow ("A mouse-focused `select.input`
  glows at 0.3, not 0.2"); and the design-system do/don't
~~~~

- [ ] **Step 2: Check**

Run: `git diff --numstat`
Expected: `10	8	TODO.md`

Run: `grep -nE 'bullet below|chrome below|Cachability above|ledger sweep,$|glow above' TODO.md`
Expected: no output.

- [ ] **Step 3: Commit** with the subject
  `Cite entries by title, never by position`, then the
  gate.

### Task 7: Name the KNOWN seams Operable and erasure close

Each closer names its seam by its ARCHITECTURE.md title,
which lets Task 13 close the Sequencing bullet that
listed the closers.

**Files:** Modify `TODO.md`.

- [ ] **Step 1: Apply the edits**

1. In `TODO.md`, find:

~~~~text
  count. Includes: the throttle seam
  — a global cap if the hops are wrong, refresh and
  exchange unlimited (`tests/http-throttle.test.ts`).
~~~~

   Replace it with:

~~~~text
  count. Closes KNOWN seam "Throttle is a global cap
  if `FA_TRUSTED_PROXY_HOPS` is wrong; refresh/exchange
  unlimited" (`tests/http-throttle.test.ts`).
~~~~

2. In `TODO.md`, find:

~~~~text
  hides removed PII, it does not delete it. Activates
  on a tenant contract or a
~~~~

   Replace it with:

~~~~text
  hides removed PII, it does not delete it. Closes
  KNOWN seam "Removed PII persists as superseded pairs
  in the owner-only ledger". Activates on a tenant
  contract or a
~~~~

- [ ] **Step 2: Check**

Run: `git diff --numstat`
Expected: `7	5	TODO.md`

Run: `grep -nE 'seam "(Removed PII persists|Throttle is a global cap)' TODO.md`
Expected:

```
170:  count. Closes KNOWN seam "Throttle is a global cap
1208:  KNOWN seam "Removed PII persists as superseded pairs
```

- [ ] **Step 3: Commit** with the subject
  `Name the KNOWN seams two entries close`, then the
  gate.

### Task 8: Trim the shipped parts of six entries

Operable's IP allow list (emptied by the operator; the
brainstorm's confirmation remains); Headless AI
worker's shipped Includes clause and its drifted pin
(no pin holds a roster seat naming an agent);
refresh-chain jti reuse detection (shipped); the
Apple-menu selectors (pinned by
`tests/test-plan-apple-menu.test.ts`; the entry's first
sentence stays, TEST-PLAN.md:320 cites it); the 422
status document (gone); and the `no-store` defaults
(`withApiResponseDefaults`, `staticCacheControl`).

**Files:** Modify `TODO.md`.

- [ ] **Step 1: Apply the edits**

1. In `TODO.md`, find:

~~~~text
  laptop. No connection reaches the database from
  outside its host's private network — essential before
  launch. On Render that is an empty `ipAllowList`,
  which the operator has emptied (external access is
  closed); the brainstorm confirms an empty list
  refuses every outside address and leaves the private
  network alone. Nothing of ours needs the
~~~~

   Replace it with:

~~~~text
  laptop. No connection reaches the database from
  outside its host's private network: on Render that
  is an empty `ipAllowList`, and the operator has
  emptied it (shipped; external access is closed).
  What remains is the brainstorm's confirmation that
  an empty list refuses every outside address and
  leaves the private network alone. Nothing of ours
  needs the
~~~~

2. In `TODO.md`, find:

~~~~text
  Includes: roster seat naming an AI agent
  (`tests/family-registry.test.ts:98-105`); an AI seat's
  identity is a `service` identity with an accepted
  membership;
  FLOW-CANVAS.md's display-only AI checkboxes
  (`## Members and attributes`).
~~~~

   Replace it with:

~~~~text
  Includes: a roster seat naming an AI agent, which no
  pin holds today; FLOW-CANVAS.md's display-only AI
  checkboxes (`## Members and attributes`).
~~~~

3. In `TODO.md`, find:

~~~~text
- Per-client multi-audience, DPoP `cnf`, jti reuse
  detection (`shared/types.ts:527-529`;
  `shared/access-token-decode.ts:30-31`)
~~~~

   Replace it with:

~~~~text
- Per-client multi-audience and DPoP `cnf`
  enforcement (`shared/types.ts:527-529`;
  `shared/access-token-decode.ts:30-31`). Refresh-chain
  jti reuse detection has shipped:
  `api/authentication.ts` revokes the whole chain on a
  rotated-away or unknown jti.
~~~~

4. In `TODO.md`, find:

~~~~text
  opens About This Mac). The same corner is
  `#sidebar-toggle` (I7, I9, I28), `#mobile-sidebar-open`
  (I11, I14, I15), landing `.navbar-logo` (B2, B3), and
  a C5 miss of `.sidebar-nav-item`. Drive those by
  selector, not screenshot-xy. Then click the intended
  control once, as TEST-PLAN.md's `## The walk` notes.
  Oracle:
  `tests/test-plan-apple-menu.test.ts` (the document
  names the selectors). A Layer 2 test under
  `tests/browser/` asserting one click after reload
  reaches the element is still unwritten.
~~~~

   Replace it with:

~~~~text
  opens About This Mac). TEST-PLAN.md already drives
  the cases that touch that corner by selector, pinned
  by `tests/test-plan-apple-menu.test.ts`; what remains
  is the click after a reload. Oracle: a Layer 2 test
  under `tests/browser/` asserts that one click after
  a reload reaches its element.
~~~~

5. In `TODO.md`, find:

~~~~text
  (`shared/http-errors.ts:69`) is re-exported and
  documented
  (`api/http-status-documents.ts:53-56`).
  Nothing builds a response at that status, and
  no test asserts it. Oracle: the constant and
  the status document are gone, or a refusal
  that means 422 emits it and a test asserts
  the status.
~~~~

   Replace it with:

~~~~text
  (`shared/http-errors.ts:69`) is re-exported from
  `api/api.ts`; its status document is already gone
  from `api/http-status-documents.ts`. Nothing builds
  a response at that status, and no test asserts it.
  Oracle: the constant and its re-export are gone, or
  a refusal that means 422 emits it and a test asserts
  the status.
~~~~

6. In `TODO.md`, find:

~~~~text
  standard caching headers (`Cache-Control: no-store`).
  Oracle: a test fetches each such response and page
~~~~

   Replace it with:

~~~~text
  standard caching headers (`Cache-Control: no-store`).
  Every `/api` answer and every HTML page already
  default to `no-store` (`withApiResponseDefaults`,
  `staticCacheControl`, `server/http-server.ts`); the
  dedicated test waits on the live layer.
  Oracle: a test fetches each such response and page
~~~~

- [ ] **Step 2: Check**

Run: `git diff --numstat`
Expected: `32	33	TODO.md`

- [ ] **Step 3: Commit** with the subject
  `Trim the shipped parts of six entries`, then the
  gate.

### Task 9: Correct three false statements

"No test sends both" (`tests/request-header-states.test.ts`
pins the pair as 412); the message-plane spec's five
TODO.md citations, not one; and Two processes'
dependence on the examination report (the locks it
examined have no caller, and it names no growth
finding).

**Files:** Modify `TODO.md`.

- [ ] **Step 1: Apply the edits**

1. In `TODO.md`, find:

~~~~text
  server can honor. No test sends both. Oracle:
  a request carrying both is evaluated in that
  order, and a test pins the outcome.
~~~~

   Replace it with:

~~~~text
  server can honor.
  `tests/request-header-states.test.ts` pins the pair
  as 412 /cannot both hold/; that pin flips with the
  fix. Oracle: a request carrying both is evaluated in
  that order, and a test pins the outcome.
~~~~

2. In `TODO.md`, find:

~~~~text
- The message-plane spec cites a TODO.md line. Its
  token section sends readers to "The cross-party
  delegation bullet (`TODO.md:1580`)"
  (`docs/superpowers/specs/2026-09-23-message-plane-design.md:177`);
  that bullet has moved, and every edit above it moves
  it again. Oracle: the spec names the
  bullet by its title, "The cross-party delegation
  ledger", and no line number
~~~~

   Replace it with:

~~~~text
- The message-plane spec cites a TODO.md line. It
  cites five, in
  `docs/superpowers/specs/2026-09-23-message-plane-design.md`:
  `:135` (`TODO.md:1313-1324`, the retries), `:136`
  and `:885` (`TODO.md:1340`, the latched write),
  `:177` (`TODO.md:1580`, the cross-party delegation),
  and `:274` (`TODO.md:2726`, the `FA_GIT_SHA`
  bullet). Each has moved, and every edit to TODO.md
  moves it again. Oracle: the spec names each by title
  and no line number: "API retries, unified"; "A
  latched write aligned to RFC 9110 §13.1.1"; "The
  cross-party delegation ledger"; and, for the
  `FA_GIT_SHA` bullet, which has shipped,
  `docs/superpowers/specs/fa-git-sha-design.md`
~~~~

3. In `TODO.md`, find:

~~~~text
  health probe, "Operable", "The bell reaches the
  browser",
  and the examination report's lock and growth findings
  (`docs/superpowers/specs/2026-09-15-one-table-examined-report.md`).
~~~~

   Replace it with:

~~~~text
  health probe, "Operable", and "The bell reaches the
  browser".
~~~~

- [ ] **Step 2: Check**

Run: `git diff --numstat`
Expected: `21	15	TODO.md`

Run: `grep -c 'examined-report' TODO.md`
Expected: `3`: Sequencing's bullet (closed in Task 13),
the entry about the report itself (closed in Task 14),
and the `selectHead` entry, which cites it as evidence.

- [ ] **Step 3: Commit** with the subject
  `Correct three entries' false statements`, then the
  gate.

### Task 10: The operator's two calls

The membership profile: the designer roster reads only
each member's name, and whether Processes or the
Headless AI worker shows the profile is the operator's
call. Unify the three member kinds: "Table migrations"
covers table and fence changes only, so moving a
tenant's member documents is a migration no entry
holds.

**Files:** Modify `TODO.md`.

- [ ] **Step 1: Apply the edits**

1. In `TODO.md`, find:

~~~~text
  two memberships with one title). Lands before
  "Processes" and "Headless AI worker", whose designer
  roster and AI
  memberships read it, and replaces the roster's
  absent profile with the read.
~~~~

   Replace it with:

~~~~text
  two memberships with one title). It replaces the
  roster's absent profile with the read. The designer
  roster reads only each member's name today; whether
  "Processes" or "Headless AI worker" shows the
  membership profile is the operator's call.
~~~~

2. In `TODO.md`, find:

~~~~text
  counts (`EXPECTED_MESSAGE_PAIR_COUNT`). Oracle: one
~~~~

   Replace it with:

~~~~text
  counts (`EXPECTED_MESSAGE_PAIR_COUNT`). "Table
  migrations" covers table and fence changes only: if
  a tenant's data predates this item, the
  one-collection option is a document migration no
  entry holds, while the collections-stay option moves
  no storage; which comes first is the operator's
  call. Oracle: one
~~~~

- [ ] **Step 2: Check**

Run: `git diff --numstat`
Expected: `12	6	TODO.md`

- [ ] **Step 3: Commit** with the subject
  `Write the operator's two calls into the items`, then
  the gate.

### Task 11: Cachability absorbs the HEAD entry

"Every GET-only route refuses `HEAD`" closes as a
Duplicate of Cachability, whose oracle names every API
`HEAD`; Cachability takes its uptime-monitor harm and
`/api/status`'s own path in the same commit. No pin
flips and no comment names the closed entry.

**Files:** Modify `TODO.md`.

- [ ] **Step 1: Apply the edits**

1. In `TODO.md`, find:

~~~~text
  `api/served-response.ts:74`; no route is parted), so
  `HEAD` is that function without the body.
~~~~

   Replace it with:

~~~~text
  `api/served-response.ts:74`; no route is parted), so
  `HEAD` is that function without the body.
  `/api/status` answers through its own path,
  `systemStatusResponse` (`api/system-status.ts:33`),
  which refuses every method but `GET`; some uptime
  monitors probe with `HEAD` and read its 405 as an
  outage.
~~~~

2. In `TODO.md`, find:

~~~~text
  that earned it; an API `HEAD` answers its GET's
  status and headers with no body, and a 405 carries
~~~~

   Replace it with:

~~~~text
  that earned it; an API `HEAD`, on `/api/status` and
  every other GET-only route included, answers its
  GET's status and headers with no body, and a 405
  carries
~~~~

3. In `TODO.md`, delete the block whose first line is:

~~~~text
- Every GET-only route refuses `HEAD`.
~~~~

- [ ] **Step 2: Check**

Run: `git diff --numstat`
Expected: `9	13	TODO.md`

Run: `grep -c 'Every GET-only route refuses' TODO.md`
Expected: `0`

- [ ] **Step 3: Commit** with the subject
  `Fold the HEAD entry into Cachability`, then the gate.

### Task 12: Rotation's bold title

Rotation becomes a product item (decision D2, applied)
and so leads with its title before it moves.

**Files:** Modify `TODO.md`.

- [ ] **Step 1: Apply the edit**

1. In `TODO.md`, find:

~~~~text
- Rotate the owner and api logins' passwords after the
  first seed. The trigger is a password that must change
~~~~

   Replace it with:

~~~~text
- **Rotate the owner and api logins' passwords** —
  after the first seed. The trigger is a password that
  must change
~~~~

- [ ] **Step 2: Check**

Run: `git diff --numstat`
Expected: `3	2	TODO.md`

- [ ] **Step 3: Commit** with the subject
  `Lead the rotation entry with its title`, then the
  gate.

### Task 13: Sequencing

The examination report bullet closes (shipped, gating
nothing; its one live finding, the two clocks, is
Operable's); Operable → Two processes gets its true
reason and The bell → Two processes joins it; the
member-kinds bullet drops the shipped half; the
membership profile's arrow goes (false in code; the
question now sits in that item); the bell chain is
corrected; the seam-closers bullet closes (every closer
names its seam, Task 7). Six bullets remain.

**Files:** Modify `TODO.md`.

- [ ] **Step 1: Apply the edit**

1. In `TODO.md`, replace every line strictly between the line `## Sequencing` and the line `## Close protocol` with these lines (the first and the last are blank):

~~~~text

- Operable → Two processes (a backup, its restore
  drill, and alerting come before a second replica)
- The bell reaches the browser → Two processes (LISTEN
  in each process)
- Unify the three member kinds: "Table migrations"
  starts only on a change to the table or the fence;
  the item carries the operator's call on a tenant's
  data that predates it
- Operable → Table migrations (Operable builds the
  full check that "Table migrations" reuses)
- The bell reaches the browser → Chats → Processes;
  Assigned workbox pool → Headless AI worker; The bell
  reaches the browser, Chats, and Processes → Headless
  AI worker. Assigned workbox pool may land before
  Processes
- The claim-expiry event, succeeding
  `isClaimUnlapsedAt`'s request-stamp judgment, lands
  before any multi-process deployment
  — the first commit of "Two processes", or of
  "Headless AI worker" if the worker is a second
  process

~~~~

- [ ] **Step 2: Check**

Run: `git diff --numstat`
Expected: `13	29	TODO.md`

Run: `awk '/^## Sequencing$/{f=1} /^## Close protocol$/{f=0} f' TODO.md | grep -c '^- '`
Expected: `6`

- [ ] **Step 3: Commit** with the subject
  `Correct TODO.md's Sequencing`, then the gate.

### Task 14: Close four entries

Each leaves through the Close protocol; none has a pin
to flip, a comment to remove, or a KNOWN seam. The
examination report entry and the exact-read plan's
regex entry and the double-click spec-and-plan entry
are Record-not-debt (each corrects only a dated record,
and no living doc cites that record as current
authority); "Retire the leftover role-grant
identifiers" is Stale (no code identifier remains).

**Files:** Modify `TODO.md`.

- [ ] **Step 1: Apply the deletions**

1. In `TODO.md`, delete the block whose first line is:

~~~~text
- The 2026-09-15 examination report still describes
~~~~

2. In `TODO.md`, delete the block whose first line is:

~~~~text
- Reword the exact-read plan's regex constraint.
~~~~

3. In `TODO.md`, delete the block whose first line is:

~~~~text
- The double-click spec and plan keep texts the branch
~~~~

4. In `TODO.md`, delete the block whose first line is:

~~~~text
- Retire the leftover `role_grant` identifiers.
~~~~

- [ ] **Step 2: Check**

Run: `git diff --numstat`
Expected: `0	59	TODO.md`

- [ ] **Step 3: Commit** with the subject
  `Close four entries that hold no debt`, then the
  gate.

### Task 15: Drop pinned and stale catalog members

Thirteen members of "Unpinned but pinnable" leave:
eleven a test now pins (the spec's table under
`## The catalog` names each test), the seeded 129-of-145
count (Stale: TEST-PLAN.md holds no "129"), and the
WB18 read-only view (see "Where the plan departs from
the spec"). That last removal rests on the plan
writer's reading alone: the reviewing planner confirms
it as the second judge before the task is accepted,
and if it does not, the member stays and is narrowed
instead. The three TEST-PLAN.md Pin lines that sent
readers to a removed member name its pin instead.

**Files:** Modify `TODO.md`, `TEST-PLAN.md`.

- [ ] **Step 1: Apply the deletions and edits**

1. In `TODO.md`, delete the block whose first line is:

~~~~text
  - A renamed node's own name surviving a save and reread
~~~~

2. In `TODO.md`, delete the block whose first line is:

~~~~text
  - The Create-node edge group's deliberate lack of a
~~~~

3. In `TODO.md`, delete the block whose first line is:

~~~~text
  - Edit then Cancel restoring the original, unmodified
~~~~

4. In `TODO.md`, delete the block whose first line is:

~~~~text
  - Which node kind wears which colour, the Archive
~~~~

5. In `TODO.md`, delete the block whose first line is:

~~~~text
  - The cycle edge's rendered `stroke-dasharray` and
~~~~

6. In `TODO.md`, delete the block whose first line is:

~~~~text
  - The rendered hazard badge — `<g
~~~~

7. In `TODO.md`, delete the block whose first line is:

~~~~text
  - The Workbox page's title, subtitle, and tab shell
~~~~

8. In `TODO.md`, delete the block whose first line is:

~~~~text
  - `emptyStateFor`'s rendered copy (WB2) — Layer 1; it
~~~~

9. In `TODO.md`, delete the block whose first line is:

~~~~text
  - The seeded completed-work-order count, 129 of the
~~~~

10. In `TODO.md`, delete the block whose first line is:

~~~~text
  - The second tab's rendered read-only, already-claimed
~~~~

11. In `TODO.md`, delete the block whose first line is:

~~~~text
  - The message plane's append-only invariant — no app
~~~~

12. In `TODO.md`, delete the block whose first line is:

~~~~text
  - A Model-field edit persisting (G24b) — Layer 1;
~~~~

13. In `TODO.md`, delete the block whose first line is:

~~~~text
  - `bootAuthGate`'s cookie-session branch
~~~~

14. In `TEST-PLAN.md`, find:

~~~~text
       the flow's own name and node/edge counts — not a
       node's own name, which no test asserts
       post-reread; see Unpinned but pinnable);
~~~~

   Replace it with:

~~~~text
       the flow's own name and node/edge counts);
       tests/flow-designer-open.test.ts 'with Auto
       Layout off, boot paints the positions the
       designer left (F30)' (decides a node's own name
       survives a save and reread);
~~~~

15. In `TEST-PLAN.md`, find:

~~~~text
       checked here by node/edge counts — no test
       asserts a node's own name after a save+reread;
       see Unpinned but pinnable); exploratory — the
~~~~

   Replace it with:

~~~~text
       checked here by node/edge counts);
       tests/flow-designer-open.test.ts 'with Auto
       Layout off, boot paints the positions the
       designer left (F30)' (decides a node's own name
       survives a save and reread); exploratory — the
~~~~

16. In `TEST-PLAN.md`, find:

~~~~text
       nothing about this case's entire PASS line — a
       Model change persisting. See Unpinned but
       pinnable
~~~~

   Replace it with:

~~~~text
       nothing about this case's entire PASS line — a
       Model change persisting, which
       tests/api-ai-agents.test.ts 'an AI PUT rewrites
       the four fields; GET returns them' decides
~~~~

- [ ] **Step 2: Check**

Run: `git diff --numstat`
Expected, in any order:

```
13	8	TEST-PLAN.md
0	61	TODO.md
```

Run: `grep -c '^  - ' TODO.md`
Expected: `112`

- [ ] **Step 3: Commit** with the subject
  `Drop pinned and stale catalog members`, then the
  gate.

### Task 16: Narrow and refresh catalog members, first half

Each Partly member keeps only what no test pins and
says briefly what does; WB20's and WB21's members are
refreshed to the inbox as it is (no tabs; Available
reads no node `memberIds`; "Archived by Me" reads only
the transition's member).

**Files:** Modify `TODO.md`.

- [ ] **Step 1: Apply the edits**

1. In `TODO.md`, find:

~~~~text
  - The Add-Member dialog's Kind toggle, default-Human
    selection, and the AI form's disabled-until-Model
    Create gate (AA4, AA7a) — Layer 1 or 2;
    `bindAddMemberDialog` (`web-app/members/index.ts:369`)
    is driven only for a human submit
    (`tests/browser/member-create.test.ts:31`) and a
    reset on reopen (`tests/browser/dialogs.test.ts:79`)
~~~~

   Replace it with:

~~~~text
  - The Add-Member dialog's switch to AI showing the AI
    form, and that form's disabled-until-Model Create
    gate (AA4, AA7a) — Layer 2;
    `tests/browser/member-create.test.ts` drives the
    Human default and the switch to Service, and no
    test drives the AI form
~~~~

2. In `TODO.md`, find:

~~~~text
  - The flow designer's toolbar and header chrome — Undo,
    Redo, Zoom −/+, Delete, and
    the Locked / Auto Layout / Auto Fit switches (AA26) —
    Layer 2; no presenter test enumerates these labels
~~~~

   Replace it with:

~~~~text
  - The flow designer's toolbar and header chrome as
    specified — the visible labels, Zoom −, the trash
    icon, and the Locked / Auto Layout / Auto Fit
    switches sitting in the header (AA26) — Layer 2;
    browser tests click Undo, Zoom +, and the three
    switches, which proves each present, and
    `tests/presenter-misc.test.ts` pins the Undo, Redo,
    and Delete buttons
~~~~

3. In `TODO.md`, find:

~~~~text
  - The sidebar's 12 links in the stated order, labeled
    (C2) — Layer 1, asserting `PAGE_REGISTRY`'s
    `inSidebarNav` titles equal the 12-item order
    verbatim; one exclusion is checked today, never the
    order or the full set
~~~~

   Replace it with:

~~~~text
  - The sidebar's 12 links' visible labels (C2) — Layer
    1; `tests/nav-items.test.ts` pins the five headings
    and the twelve `data-page-link` keys in order, never
    the link text
~~~~

4. In `TODO.md`, find:

~~~~text
  - The header's search bar and stats tiles, and the
    retired greeting and org `<select>` being truly
    absent from the live DOM (C3) — Layer 2;
    `mutateHeaderInfo` mutates `document` directly and
    has no pure-function seam
~~~~

   Replace it with:

~~~~text
  - The header's search bar, and the retired greeting
    being truly absent from the live DOM (C3) — Layer
    2; `tests/header-organization.test.ts` pins the
    stat tiles and the organization control, which
    renders a `<select>` for two or more organizations
    by design
~~~~

5. In `TODO.md`, find:

~~~~text
  - The Edit → editable-inputs toggle and Cancel
    restoring the original (D12, D14) — Layer 2;
    `handleIdeaActions`'s edit and cancel branches are
    driven by nothing
~~~~

   Replace it with:

~~~~text
  - Cancel restoring the original after an edit (D12,
    D14) — Layer 2; `tests/browser/ideas.test.ts`
    drives Edit into editable inputs, and its one
    Cancel press follows no typing, so a Cancel that
    kept an edit passes
~~~~

6. In `TODO.md`, find:

~~~~text
  - A live drag on any list but projects — the ideas list
    (D36, D37) and an objective row (K6) — and a new
    objective's own "appears at bottom" placement (K2) —
    Layer 2; `tests/browser/list-reorder.test.ts` drags
    `[data-project-card]` and nothing else
~~~~

   Replace it with:

~~~~text
  - A live drag on any list but projects — the ideas list
    (D36, D37) and an objective row (K6) — Layer 2;
    `tests/browser/list-reorder.test.ts` drags
    `[data-project-card]` and nothing else
~~~~

7. In `TODO.md`, find:

~~~~text
  - The live status-badge click and its active/pressed
    styling (E2) — Layer 2
~~~~

   Replace it with:

~~~~text
  - The status badge's active or pressed styling (E2) —
    Layer 2; the live badge click is pinned
    (`tests/browser/projects.test.ts`)
~~~~

8. In `TODO.md`, find:

~~~~text
  - A modified click on a project card's title
    opening a new tab on `projects/?id=<id>` (E3) —
    Layer 2
~~~~

   Replace it with:

~~~~text
  - A live modified click on a project card's title
    opening a new tab on `projects/?id=<id>` (E3) —
    Layer 2; the title's `href` is pinned
~~~~

9. In `TODO.md`, find:

~~~~text
  - `canShowPort`'s three-way rule and the port's
    `<title>` copy (F10) — Layer 1, `buildGraphSvg` with
    a wired and an unwired Create node, locked and
    unlocked
~~~~

   Replace it with:

~~~~text
  - `canShowPort`'s third branch, an unwired Create
    node showing its port (F10) — Layer 1,
    `buildGraphSvg` with a Create node that has no
    outgoing edge; the golden SVG pins the other two
~~~~

10. In `TODO.md`, find:

~~~~text
  - The canvas itself changing after each Undo, as
    distinct from the server state (F45, F46) — Layer 2,
    `tests/browser/canvas-*.test.ts`
~~~~

   Replace it with:

~~~~text
  - The canvas reverting after each of several Undos
    (F45) and after leaving and reopening the designer
    (F46), as distinct from the server state — Layer 2,
    `tests/browser/canvas-*.test.ts`; one Undo is pinned
~~~~

11. In `TODO.md`, find:

~~~~text
  - AI-only-member and zero-member node visibility in the
    inbox (WB20) — Layer 1; no fixture in
    `tests/workbox-inbox.test.ts` uses either
~~~~

   Replace it with:

~~~~text
  - Available listing a work order whatever its node's
    members, an AI-only or a zero-member node included
    (WB20, "any node") — Layer 1; `partitionInboxItems`
    reads no node `memberIds`, so it holds by
    construction, and no fixture in
    `tests/workbox-inbox.test.ts` uses either node
~~~~

12. In `TODO.md`, find:

~~~~text
  - Archive-tab visibility being independent of which
    members the final transition referenced (WB21) —
    Layer 1; no fixture varies this
~~~~

   Replace it with:

~~~~text
  - "Archived by Me" listing work by the member who made
    the archive transition alone, whatever the node's
    members (WB21) — Layer 1; `partitionInboxItems`
    reads only `transition.memberId`, and no fixture
    varies the node's members
~~~~

13. In `TODO.md`, find:

~~~~text
  - The live click-to-pin, click-to-unpin, and re-pin
    transitions (FS5) — Layer 2; pin state is mutated
    inline in the click handler and only the
    `renderCard(container, null)` primitive is tested
~~~~

   Replace it with:

~~~~text
  - The live click-to-unpin on empty canvas and the
    re-pin to another node (FS5) — Layer 2;
    click-to-pin is pinned
    (`tests/browser/flow-stats-pan-zoom.test.ts`)
~~~~

14. In `TODO.md`, find:

~~~~text
  - The live click advancing the stepper, the lit path's
    normal paint, and the dimmed opacity's painted ~30%
    (FS7) — Layer 2
~~~~

   Replace it with:

~~~~text
  - The lit path's normal paint and the dimmed
    opacity's painted ~30% (FS7) — Layer 2; the live
    stepper click is pinned, and the presenter test
    pins only `data-dim` and `data-on-path`
~~~~

15. In `TODO.md`, find:

~~~~text
  - The sidebar member chip's click-to-profile navigation
    (G12) — Layer 2; `web-app/app/sidebar-member.ts`
    carries no test, and the browser tests read the
    chip's name only
~~~~

   Replace it with:

~~~~text
  - The sidebar member chip's live click to the profile
    (G12) — Layer 2; `tests/sidebar-member.test.ts`
    pins the destination, and no browser test clicks
    `.sidebar-member`
~~~~

- [ ] **Step 2: Check**

Run: `git diff --numstat`
Expected: `67	56	TODO.md`

- [ ] **Step 3: Commit** with the subject
  `Narrow and refresh catalog members, first half`,
  then the gate.

### Task 17: Narrow and refresh catalog members, second half

As Task 16; the G25 member is refreshed (the adapter
test it leaned on is gone) and the K28 member speaks of
the two concentric arcs TEST-PLAN K28 now describes.

**Files:** Modify `TODO.md`.

- [ ] **Step 1: Apply the edits**

1. In `TODO.md`, find:

~~~~text
  - The search match-fields — humans on name, email,
    title, or department; AIs on name or description and
    NOT provider or model (G13) — Layer 1, via
    `HumanMember.matchesSearch`; only "a term narrows the
    sections" is decided today
~~~~

   Replace it with:

~~~~text
  - The search match-fields for AI members on name,
    skill focus, and model id (G13) — Layer 1, the
    members QUERY in `tests/api-memberships-query.test.ts`,
    which pins the human fields and an AI's description
~~~~

2. In `TODO.md`, find:

~~~~text
    (G25) — Layer 1; the adapter tests assert each
    event's `jti` and `parentJti` and their order by
    `at`, never an event's `action` or `at` value, and
    the presenter test that renders `parentJti`
    hand-builds its fixture
~~~~

   Replace it with:

~~~~text
    (G25) — Layer 1; the only adapter test that calls
    `getTokenChainsFor` asserts a refusal, the test G25
    cites ('getTokenChainsFor groups one identity's
    tokens') is gone, and the presenter test that
    renders `parentJti` hand-builds its fixture
~~~~

3. In `TODO.md`, find:

~~~~text
  - The sent invitation row's "Invited {date}" sub-line
    (`buildSentRow`,
    `web-app/app/presenters/invitation-list.ts:76`) and
    a pending row's badge (V8) — Layer 1,
    `presenter-invitation-list.test.ts`, whose declined
    and revoked badges are pinned (`:152`, `:170`)
~~~~

   Replace it with:

~~~~text
  - A pending sent row's own state badge (V8) — Layer 1,
    `presenter-invitation-list.test.ts`, scoped to the
    row, since the sent filter chips also render
    Pending; the "Invited {date}" sub-line and the
    declined and revoked badges are pinned
~~~~

4. In `TODO.md`, find:

~~~~text
  - `initState` hydrating a VALID stored
    `fusion-angle:sidebar-collapsed` value, and the
    sidebar storage-event listener (I8, I28) — Layer 1,
    `tests/state-init.test.ts` (only the corrupt-value
    rejection is tested) and a synthetic `storage`
    event for `STORAGE_KEY_SIDEBAR` after `initListeners`
~~~~

   Replace it with:

~~~~text
  - `initState`'s own hydration of a VALID stored
    `fusion-angle:sidebar-collapsed` value, and the
    sidebar storage-event listener (I8, I28) — Layer 1,
    `tests/state-init.test.ts` (only the corrupt-value
    rejection is tested) and a synthetic `storage`
    event for `STORAGE_KEY_SIDEBAR` after
    `initListeners`; a page load keeping a valid value
    is pinned
~~~~

5. In `TODO.md`, find:

~~~~text
  - The command palette's Cmd+K / Ctrl+K binding, Escape
    close, and arrow-key and Enter navigation (I16, I18,
    I19) — Layer 2; `tests/command-palette-init.test.ts`
    is a does-not-throw smoke test and the key-index
    logic is unexported inside the DOM listeners
~~~~

   Replace it with:

~~~~text
  - The command palette's Cmd+K binding, Escape close,
    and arrow-key and Enter navigation (I16, I18, I19)
    — Layer 2; Ctrl+K open and close are pinned
    (`tests/browser/command-palette-search.test.ts`),
    and the key-index logic is unexported inside the
    DOM listeners
~~~~

6. In `TODO.md`, find:

~~~~text
  - The toast's top-center position and its ~6-second
    auto-dismiss (I23) — Layer 2, reading computed
    position and waiting out `TOAST_DURATION_MS`
~~~~

   Replace it with:

~~~~text
  - The toast's top-center position (I23) — Layer 2,
    reading its computed position; the ~6-second
    auto-dismiss is pinned (`tests/toast-pause.test.ts`)
~~~~

7. In `TODO.md`, find:

~~~~text
    View history button (`data-action="view-history"`)
    present at all (K16, K30) and absent where the case
    says so (K9), and no Score button or modal at
    `under_review` (K10) — Layer 1,
    `tests/presenter-project-action-bar.test.ts`
~~~~

   Replace it with:

~~~~text
    View history button (`data-action="view-history"`)
    present on approved or archived (K16, K30), and no
    Score button or modal at `under_review` (K10) —
    Layer 1, `tests/presenter-project-action-bar.test.ts`
~~~~

8. In `TODO.md`, find:

~~~~text
  - Dirty-tracking resetting after Save and staying reset
    across a re-render (K14) — Layer 1; no test renders,
    saves, and re-renders in sequence
~~~~

   Replace it with:

~~~~text
  - Dirty-tracking staying reset across a re-render
    after Save (K14) — Layer 1; a browser test pins
    Save disabling again, but cannot tell a repaint
    from the typed value staying in the input
~~~~

9. In `TODO.md`, find:

~~~~text
    calls `postProjectBaselineScoring` (K18) — Layer 1
~~~~

   Replace it with:

~~~~text
    calls `postProjectBaselineScoring` (K18) — Layer 1;
    only the disabled Save on actual sliders is pinned
~~~~

10. In `TODO.md`, find:

~~~~text
    value, including zero and undefined, and the actual
    tick's visual distinctness from the baseline area
    (K28) — Layer 1 in `gauge.ts`, or a DESIGN-SYSTEM CSS
    check
~~~~

   Replace it with:

~~~~text
    value, including zero and undefined, and the
    Baseline and Actual arcs told apart by radius and
    by the legend's dots (K28) — Layer 1 in `gauge.ts`,
    or a DESIGN-SYSTEM CSS check
~~~~

11. In `TODO.md`, find:

~~~~text
    tests — the sidebar Records entry, its live
    navigation, and the org-scoped list's contents,
    Customer Profile visible and Project Brief hidden
    (R1), and the "Record archived" toast
    with the Archived chip beside Active,
    numeric-count-free chips, and the toggle hiding the
    card (R15) — Layer 1, a new
    `tests/presenter-records-list.test.ts`
~~~~

   Replace it with:

~~~~text
    tests — the sidebar Records entry and its live
    navigation, Project Brief hidden (R1), and the list
    card reading Archived, the Archived chip beside
    Active, numeric-count-free chips, and the toggle
    hiding the card (R15) — Layer 1, a new
    `tests/presenter-records-list.test.ts`; Customer
    Profile listed first and the "Record archived"
    toast are pinned (`tests/browser/records.test.ts`)
~~~~

12. In `TODO.md`, find:

~~~~text
  - The whole record edit-mode form — name and
    description inputs, per-attribute rows, type picker,
    options textarea, constraint editor, add and remove
    attribute, and the absent drag handle (R4–R9) — Layer
    1; `recordDraftFromView` and `formatConstraint`
    (`web-app/app/presenters/record-detail.ts`) are
    exported and untested, and only the constraint
    picker's kinds are pinned
    (`tests/presenter-record-detail.test.ts:104`, `:123`,
    `:142`)
~~~~

   Replace it with:

~~~~text
  - The record edit-mode form's description input, type
    picker, options textarea, constraint editor, remove
    attribute, and absent drag handle (R4–R9) — Layer
    1; `recordDraftFromView` and `formatConstraint`
    (`web-app/app/presenters/record-detail.ts`) are
    exported and untested; the name input, add
    attribute, and the constraint picker's kinds are
    pinned
~~~~

13. In `TODO.md`, find:

~~~~text
    during a real cookie session (SV3) — Layer 2, reading
    `localStorage` after sign-in
~~~~

   Replace it with:

~~~~text
    during a real cookie session (SV3) — Layer 2, reading
    `localStorage` after sign-in; the client adapter's
    cookie mode is pinned at Layer 1
    (`tests/adapters-session-credentials.test.ts`)
~~~~

- [ ] **Step 2: Check**

Run: `git diff --numstat`
Expected: `57	55	TODO.md`

- [ ] **Step 3: Commit** with the subject
  `Narrow and refresh catalog members, second half`,
  then the gate.

### Task 18: The new entry

The only entry the revision adds, appended to Later
work; Task 22 places it.

**Files:** Modify `TODO.md`.

- [ ] **Step 1: Apply the edit**

1. In `TODO.md`, find:

~~~~text
  named, and a test that holds it in place is red on
  every run before the change and green after.

## Sequencing
~~~~

   Replace it with:

~~~~text
  named, and a test that holds it in place is red on
  every run before the change and green after.
- Cited line numbers drift. TODO.md cites code as
  `file:line`, and most of those lines have moved
  since they were written, so a cited line is a place
  to start looking, not an address. Oracle: every
  `file:line` in TODO.md names a line that holds the
  symbol cited beside it, or the citation names the
  file and symbol without a line.

## Sequencing
~~~~

- [ ] **Step 2: Check**

Run: `git diff --numstat`
Expected: `7	0	TODO.md`

Run: `grep -c '^- ' TODO.md`
Expected: `200` (190 entries, six Sequencing bullets,
and the opening's four harm tiers).

- [ ] **Step 3: Commit** with the subject
  `Record that cited line numbers drift`, then the
  gate.

### Task 19: Every entry's `Rank:` line

Every entry of the three sections, product items
included, gains one last line, `  Rank: <harm> ·
<Commandment> · <cost>`, from the data block at the
foot of this plan. The four entries another branch
edits (the sort's `?? ''`, one rehearsal per test
process, the table copy, `selectAll`) gain this line
and nothing else.

**Files:** Modify `TODO.md`.

- [ ] **Step 1: Extract the program and the data**

```bash
mkdir -p "$TMPDIR/todo-revision"
P=docs/superpowers/plans/todo-revision.md
awk '/^<!-- begin program:rank.ts -->$/{f=1;next}
     /^<!-- end program:rank.ts -->$/{f=0}
     f && !/^```/' "$P" > "$TMPDIR/todo-revision/rank.ts"
awk '/^<!-- begin data:ranks -->$/{f=1;next}
     /^<!-- end data:ranks -->$/{f=0}
     f && !/^```/' "$P" | cut -f2,3 \
    > "$TMPDIR/todo-revision/ranks.tsv"
wc -l "$TMPDIR/todo-revision/ranks.tsv"
```

Expected: `190` rows.

- [ ] **Step 2: Run it**

```bash
deno run --allow-read --allow-write \
    "$TMPDIR/todo-revision/rank.ts" TODO.md \
    "$TMPDIR/todo-revision/ranks.tsv"
```

Expected: `ranked 190 entries`. Any thrown error: stop
and report it.

- [ ] **Step 3: Check**

Run: `git diff --numstat`
Expected: `190	0	TODO.md`

Run:

```bash
awk '
/^## /{s=$0}
{ ends = ($0 ~ /^- / || $0 == "" || $0 ~ /^## /) }
ends && inent {
    if (prev !~ /^  Rank: (1|1L|2|2L|3|4) · (I|II|III|IV|V|VI|VII|VIII|IX|X|XI|XII) · C[123]$/) bad++
    inent = 0
}
(s == "## Critical product path" ||
 s == "## Critical functionality path" ||
 s == "## Later work") && /^- / { inent = 1; n++ }
{ prev = $0 }
END { print n " entries, " bad + 0 " without a Rank: last line" }
' TODO.md
```

Expected: `190 entries, 0 without a Rank: last line`

- [ ] **Step 4: Commit** with the subject
  `Tag every TODO.md entry with its rank`, then the
  gate.

### Moves (Tasks 20 to 24)

Each move task runs the same three steps with its own
section and order file, from the worktree root, and
commits nothing but `TODO.md`. Extract the program once (it may already be
there from an earlier task; extracting again is
harmless):

```bash
mkdir -p "$TMPDIR/todo-revision"
P=docs/superpowers/plans/todo-revision.md
awk '/^<!-- begin program:order.ts -->$/{f=1;next}
     /^<!-- end program:order.ts -->$/{f=0}
     f && !/^```/' "$P" > "$TMPDIR/todo-revision/order.ts"
```

Run, with the task's `SECTION` and `ORDER`:

```bash
deno run --allow-read --allow-write \
    "$TMPDIR/todo-revision/order.ts" TODO.md \
    "$SECTION" "$ORDER"
```

Commit, then prove the commit is a pure move:

```bash
C="$TMPDIR/todo-revision"
git show HEAD~:TODO.md | sort > "$C/before.txt"
sort TODO.md > "$C/after.txt"
diff "$C/before.txt" "$C/after.txt"
awk -v h="$SECTION" '$0==h{f=1;next} /^## /{f=0}
    f && /^- /' TODO.md > "$C/got.txt"
diff "$ORDER" "$C/got.txt"
```

Expected: both `diff`s print nothing. If either prints,
amend nothing by hand: report the task as blocked.

### Task 20: The seven promotions into Critical functionality

Seven Later entries at harm 1 or 1L join the end of
Critical functionality, in their current order. Task 21
orders the section.

- [ ] **Step 1: Build the order file**

```bash
P=docs/superpowers/plans/todo-revision.md
SECTION='## Critical functionality path'
ORDER="$TMPDIR/todo-revision/order-20.txt"
awk '/^<!-- begin data:order-20 -->$/{f=1;next}
     /^<!-- end data:order-20 -->$/{f=0}
     f && !/^```/' "$P" > "$ORDER"
wc -l < "$ORDER"
```

Expected: `30`

- [ ] **Step 2: Run the program** (Moves). Expected:
  `ordered 30 entries in ## Critical functionality path`.
- [ ] **Step 3: Commit** with the subject
  `Move seven promotions to Critical functionality`,
  then the two move checks, then the gate.

### Task 21: Critical functionality in its final order

- [ ] **Step 1: Build the order file**

```bash
P=docs/superpowers/plans/todo-revision.md
SECTION='## Critical functionality path'
ORDER="$TMPDIR/todo-revision/order-21.txt"
awk '/^<!-- begin data:ranks -->$/{f=1;next}
     /^<!-- end data:ranks -->$/{f=0}
     f && !/^```/' "$P" \
    | awk -F'\t' '$1=="functionality"{print $3}' > "$ORDER"
wc -l < "$ORDER"
```

Expected: `30`

- [ ] **Step 2: Run the program** (Moves). Expected:
  `ordered 30 entries in ## Critical functionality path`.
- [ ] **Step 3: Commit** with the subject
  `Order Critical functionality by the key`, then the
  two move checks, then the gate.

### Task 22: Later work in its final order

Password rotation, still here and ranked `1L · II ·
C2`, sorts first; the 149 others follow in the spec's
order.

- [ ] **Step 1: Build the order file**

```bash
P=docs/superpowers/plans/todo-revision.md
SECTION='## Later work'
ORDER="$TMPDIR/todo-revision/order-22.txt"
awk '/^<!-- begin data:ranks -->$/{f=1;next}
     /^<!-- end data:ranks -->$/{f=0}
     f && !/^```/' "$P" > "$TMPDIR/todo-revision/ranks-data.tsv"
{
    awk -F'\t' '$1=="product" && $3 ~ /Rotate the owner/{print $3}' \
        "$TMPDIR/todo-revision/ranks-data.tsv"
    awk -F'\t' '$1=="later"{print $3}' \
        "$TMPDIR/todo-revision/ranks-data.tsv"
} > "$ORDER"
wc -l < "$ORDER"
```

Expected: `150`

- [ ] **Step 2: Run the program** (Moves). Expected:
  `ordered 150 entries in ## Later work`.
- [ ] **Step 3: Commit** with the subject
  `Order Later work by the key`, then the two move
  checks, then the gate.

### Task 23: Rotation into the product path

Decision D2, applied: rotation goes directly after
Operable, the rest of the path as it stands.

- [ ] **Step 1: Build the order file**

```bash
P=docs/superpowers/plans/todo-revision.md
SECTION='## Critical product path'
ORDER="$TMPDIR/todo-revision/order-23.txt"
awk '/^<!-- begin data:order-23 -->$/{f=1;next}
     /^<!-- end data:order-23 -->$/{f=0}
     f && !/^```/' "$P" > "$ORDER"
wc -l < "$ORDER"
```

Expected: `11`

- [ ] **Step 2: Run the program** (Moves). Expected:
  `ordered 11 entries in ## Critical product path`.
- [ ] **Step 3: Commit** with the subject
  `Move password rotation to the product path`, then
  the two move checks, then the gate.

### Task 24: The product path in its final order

Decision D1, applied, and last, so that refusing it is
dropping this one commit.

- [ ] **Step 1: Build the order file**

```bash
P=docs/superpowers/plans/todo-revision.md
SECTION='## Critical product path'
ORDER="$TMPDIR/todo-revision/order-24.txt"
awk '/^<!-- begin data:ranks -->$/{f=1;next}
     /^<!-- end data:ranks -->$/{f=0}
     f && !/^```/' "$P" \
    | awk -F'\t' '$1=="product"{print $3}' > "$ORDER"
wc -l < "$ORDER"
```

Expected: `11`

- [ ] **Step 2: Run the program** (Moves). Expected:
  `ordered 11 entries in ## Critical product path`.
- [ ] **Step 3: Commit** with the subject
  `Order the product path by the key`, then the two
  move checks, then the gate.

- [ ] **Step 4: Check the whole file's shape**

Run:

```bash
awk '/^## /{s=$0} /^- /{c[s]++}
     END{for (k in c) print c[k] "\t" k}' TODO.md | sort -k2
```

Expected:

```
4	
30	## Critical functionality path
11	## Critical product path
149	## Later work
6	## Sequencing
```

### Task 25: Squash and Layer 1 (the master)

The branch keeps its spec and plan commits as they
are, then four: Tasks 1 to 19 as one content
commit, 20 to 22 as one move commit, 23 and 24 each as
its own. Run outside the sandbox where git writes
(`commit-tree`, `reset`).

- [ ] **Step 1: Find the tips**

```bash
cd /Users/tmornini/code/fusion-angle/.worktrees/todo-revision
git status --porcelain            # prints nothing
F=$(git log -1 --format=%H --grep="^State TODO.md's ordering key and section rules$")
P=$(git rev-parse "$F~")             # the last spec or plan commit
C=$(git log -1 --format=%H --grep='^Tag every TODO.md entry with its rank$')
M=$(git log -1 --format=%H --grep='^Order Later work by the key$')
D=$(git log -1 --format=%H --grep='^Move password rotation to the product path$')
E=$(git rev-parse HEAD)
git log -1 --format=%s "$E"       # Order the product path by the key
git rev-list --count "$P..$E"     # 24
echo "$E"                         # keep it; the reflog also holds it
```

- [ ] **Step 2: Build the four commits from the trees**

```bash
T='Co-Authored-By: <the trailer your session names>'
c1=$(git commit-tree "$C^{tree}" -p "$P" \
    -m 'Revise TODO.md to its key and its truth' -m "$T")
c2=$(git commit-tree "$M^{tree}" -p "$c1" \
    -m "Order TODO.md's sections by the key" -m "$T")
c3=$(git commit-tree "$D^{tree}" -p "$c2" \
    -m 'Move password rotation to the product path' -m "$T")
c4=$(git commit-tree "$E^{tree}" -p "$c3" \
    -m 'Order the product path by the key' -m "$T")
git diff --quiet "$E" "$c4" && git reset --soft "$c4"
git log --oneline -8
git status --porcelain            # prints nothing
```

Expected: the log shows the four new commits on top of
the two plan commits and the two spec commits;
`git diff --quiet` succeeded, so the tree is
byte-identical to the unsquashed branch.

- [ ] **Step 3: Prove the move commits pure**

```bash
C="$TMPDIR/todo-revision"
for r in HEAD~2 HEAD~1 HEAD; do
    git show "$r~:TODO.md" | sort > "$C/before.txt"
    git show "$r:TODO.md" | sort > "$C/after.txt"
    diff -q "$C/before.txt" "$C/after.txt" && echo "$r pure"
done
```

Expected: `HEAD~2 pure`, `HEAD~1 pure`, `HEAD pure`.

- [ ] **Step 4: Layer 1**

Run: `./bin/test validate`
Expected: exit 0. The branch then rests, squashed and
Layer-1 green, for the operator's merge. If the
operator refuses D1, drop the last commit
(`git reset --hard HEAD~`); refusing D2 is the spec's
own procedure (`## Commit classes, in order`, 9e).

---

## Data

The rank of every entry and its first line as it reads
after Task 18, one row per entry, tab-separated
(section, rank, first line), each section in its final
order. Task 19 reads the last two columns; Tasks 21, 22,
and 24 read the order.

<!-- begin data:ranks -->
```text
product	1L · I · C3	- **Operable** — what a pilot tenant's data needs before it
product	1L · II · C2	- **Rotate the owner and api logins' passwords** —
product	2 · I · C2	- **The bell reaches the browser** — every write already
product	2 · II · C1	- **Assigned workbox pool** — Available lists only
product	2 · IV · C2	- **The membership profile** — an organization-side profile
product	2L · I · C3	- **Two processes** — high availability for the app and
product	3 · II · C2	- **A person's first sign-in** — no page mints a
product	3 · VIII · C2	- **Chats** — a conversation on any document at
product	3 · IX · C3	- **Processes** — re-implement flows, work orders, and the
product	3 · I · C3	- **Headless AI worker** — a process that hears the
product	4 · III · C3	- **Unify the three member kinds**: human, AI agent,
functionality	1 · I · C1	- The Send Back feedback textarea is discarded.
functionality	1 · I · C1	- Undo restores a graph the flow write law never sees.
functionality	1 · I · C2	- Eliminate optional request headers, for an
functionality	1 · VI · C1	- A same-node double-click can move the node by the
functionality	1 · VII · C2	- Gone for every document. A record instance's id is
functionality	1 · X · C2	- The four counting checks close before their
functionality	1L · I · C1	- Gate the PII PUT on a live identity document.
functionality	1L · I · C2	- The work-order gates check no node and no edge.
functionality	1L · II · C1	- A revocation's cutoff is the client's clock. The
functionality	1L · II · C1	- An idea submission's submitter and time are the
functionality	1L · II · C1	- An organization admin seats an identity without its
functionality	1L · II · C2	- XSS can use the refresh cookie from the page. The
functionality	1L · IV · C1	- An idea converts whatever its state. The conversion
functionality	1L · VI · C2	- Immutable document types. A family declares itself
functionality	2 · I · C1	- A failed first load skips the `?instance=` scroll.
functionality	2 · III · C1	- A dragged objective slider's readout speaks a second
functionality	2 · III · C1	- Header badges and the work order link button clip no
functionality	2 · IV · C1	- R6 and R7 against the constraint editor. R6 holds in
functionality	2 · V · C1	- Toast doubled live region and tab order.
functionality	2 · V · C1	- The two id links show no affordance and no arrival.
functionality	2 · V · C2	- Inbox rows wrap at desktop width. At 1280×800 a
functionality	2 · VII · C2	- A latched write aligned to RFC 9110 §13.1.1. When
functionality	2 · I · C3	- API retries, unified — the client resends by two
functionality	2 · XII · C2	- The Workbox GETs one history for every work order to
functionality	3 · VI · C2	- Instances and bound work orders name the record-type
functionality	4 · I · C1	- Seed one bound Data Capture work order. A live
functionality	4 · III · C1	- Class the ideas-list drop indicator. The walk of
functionality	4 · III · C1	- The context is the one source of `operation-id`, by
functionality	4 · III · C1	- A received POST or PATCH names the root, not the head
functionality	4 · XI · C1	- The memory backend hashes each row through
later	2 · I · C1	- A click right after an in-page navigation is lost.
later	2 · I · C1	- Objective lifecycle history compares two clocks:
later	2 · I · C1	- `subscribeOnce` guarantees "never two" live subscriptions,
later	2 · I · C1	- The records list's steady-state subscribe is
later	2 · I · C1	- Four panel doors are unpinned. A panel closed
later	2 · I · C1	- The Flow Designer page overflows sideways at 800x700.
later	2 · I · C1	- The top-bar bell keeps its invitation count after a
later	2 · I · C1	- The Add-Member dialog keeps its AI model across a
later	2 · I · C1	- A whitespace-only name passes the members page check
later	2 · I · C1	- Create a new record instance at its first Save.
later	2 · I · C1	- Other routes into a stuck canvas gesture.
later	2 · III · C1	- Idea-create toasts an incomplete submit; convert
later	2 · III · C1	- Render a sent invitation's invited date in local
later	2 · III · C1	- A mouse-focused `select.input` glows at 0.3, not
later	2 · IV · C1	- A double-click's second press under an open panel
later	2 · IV · C1	- A flow loaded with Auto Fit off does not fit on
later	2 · IV · C1	- A press's stamp is the wall clock. `bindInteractions`
later	2 · IV · C1	- A Meta double-click opens the panel with nothing
later	2 · IV · C1	- A 401 omits `WWW-Authenticate`. RFC 9110 §15.5.2
later	2 · IV · C1	- The not-found page answers 200. A document
later	2 · IV · C1	- A write carrying both `If-Match` and
later	2 · IV · C1	- An origin timeout is answered 504. `statusOf`
later	2 · IV · C1	- Scope the saved active organization to the identity
later	2 · IV · C1	- A two-way pair's return edge follows array order.
later	2 · V · C1	- The small bipolar gauge's `display` text has no
later	2 · V · C1	- Offer Remove PII only while the PII exists. Identity
later	2 · V · C1	- Word a page's load failure for a person, not the
later	2 · V · C1	- Offer the organization's Edit only to its
later	2 · X · C3	- DELETE cascade. No one policy says what a delete does
later	2 · XII · C2	- Cachability — the static server serves hashed names
later	2L · I · C1	- Serve's build proof swallows git's failures and
later	3 · I · C3	- Billing (`web-app/billing/`)
later	3 · II · C2	- An RFC 7009 revocation endpoint for OAuth clients.
later	3 · II · C2	- The reporter — `fa_reporter`, named in the ledger
later	3 · II · C2	- The cross-party delegation ledger
later	3 · II · C2	- Per-client multi-audience and DPoP `cnf`
later	3 · II · C2	- ACL-editing UI for record attributes (`read_roles` /
later	3 · II · C3	- Physical PII erasure — waits on its trigger:
later	3 · II · C3	- Passkey, provider-IdP, and corporate-OIDC ceremonies
later	3 · II · C3	- SP-6 sign-up (`web-app/auth/index.ts:642-655`)
later	2 · II · C2	- A person identity is created only by its person.
later	3 · III · C1	- Restore an archived idea. Archive in the Ideas
later	3 · III · C1	- A members-page control to reinstate a removed member.
later	3 · III · C2	- JEV joins the list of available AI agents, and that
later	3 · III · C3	- A machine-readable OpenAPI file, once body shapes
later	3 · V · C2	- Attribute drag-reorder (TEST-PLAN R8)
later	3 · VII · C2	- Profile as its own document,
later	3 · VIII · C2	- A person identity's genesis also creates that
later	3 · IX · C2	- Top-bar search over every entity the caller is
later	4 · I · C1	- A DOM-free server universe — `deno.json` is the only
later	4 · I · C1	- A `fusion-angle:data` bell during `./bin/test` re-enters
later	4 · I · C1	- The refresh lock `fusion-refresh`, the peer channel
later	4 · I · C1	- Stamp parameters stay text until Postgres parses
later	4 · I · C1	- The first click after a page reload only focuses the window
later	4 · I · C1	- The measure visualizer's client mirrors have no test
later	4 · I · C1	- Untested by design: the records/projects/
later	4 · I · C1	- GPU flag in the Layer 2 launcher — `launchChrome`
later	4 · I · C1	- The memory backend's sort coerces `response_at`
later	4 · I · C1	- The no-bypass guard names sites, not calls. 'every
later	4 · I · C1	- The genesis tolerance trusts any organization PUT.
later	4 · I · C1	- The hold's program path parse takes any organization.
later	4 · I · C1	- A race pin's probe cap leaves its requests in flight.
later	4 · I · C1	- The paused-flow seam pauses one read.
later	4 · I · C1	- The organization fixture would PUT over a deleted one.
later	4 · I · C1	- The app reads the server. The contract lives in
later	4 · I · C1	- The flow gate's create-and-archive refusal rests
later	4 · I · C1	- The seed landing probe has drifted from the ledger,
later	4 · I · C1	- `selectAll`, behind `getAll()`, is a test oracle
later	4 · I · C1	- Tests: no client-verb pin that a second
later	4 · I · C1	- Three dark-only changes no screenshot compared: the
later	4 · I · C1	- `./bin/worktree-add` cuts every branch from the main
later	4 · I · C1	- Back into `/` after a header switch has no Layer 2
later	4 · I · C2	- No browser type fence exists. Ambient
later	4 · I · C2	- No error-message allowlist. `safeErrorMessage`
later	4 · I · C2	- Collection reads call
later	4 · I · C2	- Replace `npm:postgres@4.1.1` with `jsr:@db/postgres`
later	4 · I · C2	- The Workbox flow-pill test fails now and then.
later	4 · II · C1	- The fail-closed oracle reads a file's literals, not
later	4 · II · C1	- Inline the API elevation without its style block.
later	4 · II · C1	- Mark uncacheable what carries a reader's credential.
later	4 · II · C2	- Declare and prove handler role narrowing. Each rule
later	4 · II · C3	- Cryptographically signed ledger — brainstorm signing
later	4 · III · C1	- Three names spell the organizations path.
later	4 · III · C1	- The ledger root's body is JSON. `/migrations/0000-root`
later	4 · III · C1	- The code's word `erased` became `deleted` with the
later	4 · III · C1	- `render.yaml` Blueprint as a second source of
later	4 · III · C1	- Store the `default-organization` singleton as PII is
later	4 · III · C1	- Store `client_registration` as PII is stored.
later	4 · III · C1	- TODO.md and TEST-PLAN.md still spell British.
later	4 · III · C1	- Rewrite bare prose "admin" in the living docs as
later	4 · III · C1	- Give the root redirect page an icon. `web-app/
later	4 · III · C1	- DESIGN-SYSTEM.md:308 names the cascade's builder
later	4 · III · C2	- The gate consumes the declared header states. The
later	4 · III · C2	- Seed through the API. The seed writes beneath the
later	4 · III · C2	- Test ids are identifiers. Every id a
later	4 · III · C2	- The client hands the app three shapes. A verb that
later	4 · III · C2	- Move items and versions under `memberships/`, with
later	4 · III · C3	- CRUD verbs out of names, comments, and test titles. This
later	4 · IV · C1	- Roster map mints `{ deleted: true }` before the PII
later	4 · IV · C1	- `./bin/measure` harvests error-page timings;
later	4 · IV · C1	- A trend candle's box can overtop its whisker.
later	4 · IV · C1	- I21's walk probe reads the page at the first paused
later	4 · IV · C1	- The advisory-lock module holds no lock the product
later	4 · IV · C1	- The If-Match race holds a row the product never locks.
later	4 · IV · C1	- One strong `etag` serves projections that
later	4 · IV · C1	- Delete a pending invitation after `expires_at`.
later	4 · IV · C1	- `postServiceDocumentOp` (`api/routes.ts:2640-2657`)
later	4 · IV · C2	- Test-only list oracles. `documentCollectionGetHandler` and
later	4 · V · C1	- The walk's stop path still has gaps a FAIL can
later	4 · V · C1	- Walk wording left over from `walk-b2-j1`. Step 2
later	4 · V · C1	- The default-organization client still says the PUT
later	4 · V · C1	- Comments name absent code. Comments cite
later	4 · V · C1	- The message-plane spec cites a TODO.md line. It
later	4 · V · C1	- `./bin/measure --record` writes the literal `'unknown'` as
later	4 · V · C1	- TEST-PLAN.md's Pin lines lag their pins. R4's says
later	4 · V · C1	- Four phrases of the double-click text leave a reader
later	4 · V · C1	- A derived map of every storage prefix, gated by
later	4 · V · C2	- Stale-history comment cleanup as one pass — comments
later	4 · V · C2	- Cited line numbers drift. TODO.md cites code as
later	4 · V · C3	- Unpinned but pinnable — TEST-PLAN covenants with no
later	4 · VIII · C1	- A pure-TypeScript scrypt would retire the last
later	4 · VIII · C1	- A unique violation other than succession is a
later	4 · VIII · C1	- 422 is declared and never sent.
later	4 · VIII · C1	- `schema-svg.ts`'s `parseStores` still carries a dead
later	4 · VIII · C1	- `documentLifecycleEvents`
later	4 · VIII · C1	- `claimedByName` is a dead field. Both inbox item
later	4 · VIII · C2	- Deno-only tooling modules still live under
later	4 · VIII · C3	- One gate for the write. Every write is one ledger
later	4 · IX · C1	- The `exists()` helper is duplicated five times, byte
later	4 · IX · C1	- `buildShell` and the action-button builders are
later	4 · IX · C2	- Genericity — DRY, even once (the indulgence); spec
later	4 · X · C3	- Table migrations — wait on their trigger: the ledger
later	4 · XI · C1	- Dependency-warm Docker layer. `COPY . .` busts
later	4 · XII · C1	- Simulated latency by environment — when
later	4 · XII · C1	- One rehearsal per test process: decided for the memory
later	4 · XII · C1	- The memory backend copies its whole table for every
later	4 · XII · C1	- Membership reads make 1+N sequential identity head
later	4 · XII · C2	- `./bin/measure api` — the API's speed, in one run,
later	4 · XII · C2	- Request statistics in `./bin/measure`, with
later	4 · XII · C2	- The slowest pages' content fetches. In the recorded full
later	4 · XII · C2	- Fewer body decodes. Three list pages read slower
later	4 · XII · C2	- Fewer JSON parse/stringify — byte-stream header
later	4 · XII · C3	- The ledger sweep, a mode of `./bin/measure` as
later	3 · XI · C2	- Collections page, and their order is the caller's to
later	4 · XII · C1	- `selectHead` filters on method after the index.
later	4 · XII · C2	- Contention and a table-per-entity baseline are
later	4 · XII · C2	- Growth: bytes per pair with two wire messages stored, heap
later	4 · XII · C2	- Filtering other collections by a body field. The
later	4 · XII · C2	- Flow stats read every work order's `versions/`, one
```
<!-- end data:ranks -->

Task 20's order: Critical functionality as it stands
after Task 19, then the seven promotions in their
current order.

<!-- begin data:order-20 -->
```text
- A revocation's cutoff is the client's clock. The
- An idea submission's submitter and time are the
- The four counting checks close before their
- The work-order gates check no node and no edge.
- The Send Back feedback textarea is discarded.
- Class the ideas-list drop indicator. The walk of
- Seed one bound Data Capture work order. A live
- A latched write aligned to RFC 9110 §13.1.1. When
- API retries, unified — the client resends by two
- Gone for every document. A record instance's id is
- An idea converts whatever its state. The conversion
- Instances and bound work orders name the record-type
- Toast doubled live region and tab order.
- The context is the one source of `operation-id`, by
- A dragged objective slider's readout speaks a second
- Inbox rows wrap at desktop width. At 1280×800 a
- The two id links show no affordance and no arrival.
- A failed first load skips the `?instance=` scroll.
- Header badges and the work order link button clip no
- R6 and R7 against the constraint editor. R6 holds in
- A received POST or PATCH names the root, not the head
- The memory backend hashes each row through
- The Workbox GETs one history for every work order to
- Eliminate optional request headers, for an
- XSS can use the refresh cookie from the page. The
- An organization admin seats an identity without its
- Gate the PII PUT on a live identity document.
- A same-node double-click can move the node by the
- Immutable document types. A family declares itself
- Undo restores a graph the flow write law never sees.
```
<!-- end data:order-20 -->

Task 23's order: the product path as it stands, with
rotation directly after Operable.

<!-- begin data:order-23 -->
```text
- **A person's first sign-in** — no page mints a
- **Operable** — what a pilot tenant's data needs before it
- **Rotate the owner and api logins' passwords** —
- **The membership profile** — an organization-side profile
- **The bell reaches the browser** — every write already
- **Chats** — a conversation on any document at
- **Processes** — re-implement flows, work orders, and the
- **Assigned workbox pool** — Available lists only
- **Headless AI worker** — a process that hears the
- **Two processes** — high availability for the app and
- **Unify the three member kinds**: human, AI agent,
```
<!-- end data:order-23 -->

## Programs

Throwaway; each lives under `$TMPDIR/todo-revision/`
and never enters the tree. Run with `deno run
--allow-read --allow-write`.

<!-- begin program:rank.ts -->
```ts
// Append each entry's `Rank:` line as its last line.
// deno run --allow-read --allow-write rank.ts TODO.md ranks.tsv
// ranks.tsv rows: <rank> TAB <entry's first line>.
const [path, tsv] = Deno.args as [string, string];
const SECTIONS = [
    '## Critical product path',
    '## Critical functionality path',
    '## Later work',
];
const ranks = new Map<string, string>();
for (const row of Deno.readTextFileSync(tsv).split('\n')) {
    if (row === '') continue;
    const [rank, first] = row.split('\t') as [string, string];
    if (ranks.has(first)) throw new Error(`row twice: ${first}`);
    ranks.set(first, rank);
}
const out: string[] = [];
const seen = new Set<string>();
let section = '';
let open: string | undefined;
for (const line of Deno.readTextFileSync(path).split('\n')) {
    const ends = line.startsWith('- ') || line === ''
        || line.startsWith('## ');
    if (ends && open !== undefined) {
        out.push(`  Rank: ${open}`);
        open = undefined;
    }
    if (line.startsWith('## ')) section = line;
    if (SECTIONS.includes(section) && line.startsWith('- ')) {
        open = ranks.get(line);
        if (open === undefined) throw new Error(`no rank: ${line}`);
        if (seen.has(line)) throw new Error(`entry twice: ${line}`);
        seen.add(line);
    }
    out.push(line);
}
for (const first of ranks.keys()) {
    if (!seen.has(first)) throw new Error(`no entry: ${first}`);
}
Deno.writeTextFileSync(path, out.join('\n'));
console.log(`ranked ${seen.size} entries`);
```
<!-- end program:rank.ts -->

<!-- begin program:order.ts -->
```ts
// Set one section's entries to the order given, taking each
// entry whole from whichever of the three sections holds it.
// deno run --allow-read --allow-write order.ts TODO.md \
//     '## Later work' order.txt
// order.txt rows: an entry's first line, in the wanted order.
const [path, heading, orderPath] = Deno.args as
    [string, string, string];
const SECTIONS = [
    '## Critical product path',
    '## Critical functionality path',
    '## Later work',
];
if (!SECTIONS.includes(heading)) throw new Error(`section? ${heading}`);
const want = Deno.readTextFileSync(orderPath).split('\n')
    .filter((l) => l !== '');
const wanted = new Set(want);
if (wanted.size !== want.length) throw new Error('order row twice');
const chunks: (string | string[])[] = [];
const sectionOf: string[] = [];
let section = '';
let entry: string[] | undefined;
for (const line of Deno.readTextFileSync(path).split('\n')) {
    if (line.startsWith('- ') || line === '' || line.startsWith('## ')) {
        entry = undefined;
    }
    if (line.startsWith('## ')) section = line;
    if (SECTIONS.includes(section) && line.startsWith('- ')) {
        entry = [line];
        chunks.push(entry);
        sectionOf.push(section);
    } else if (entry !== undefined) {
        entry.push(line);
    } else {
        chunks.push(line);
        sectionOf.push(section);
    }
}
const byFirst = new Map<string, string[]>();
chunks.forEach((c, k) => {
    if (typeof c === 'string') return;
    if (byFirst.has(c[0]!)) throw new Error(`entry twice: ${c[0]}`);
    byFirst.set(c[0]!, c);
    if (sectionOf[k] === heading && !wanted.has(c[0]!)) {
        throw new Error(`not in the order, would move: ${c[0]}`);
    }
});
for (const first of want) {
    if (!byFirst.has(first)) throw new Error(`no entry: ${first}`);
}
const at = chunks.findIndex((c, k) =>
    typeof c !== 'string' && sectionOf[k] === heading);
if (at < 0) throw new Error(`no entry in ${heading}`);
const out: (string | string[])[] = [];
chunks.forEach((c, k) => {
    if (k === at) out.push(...want.map((f) => byFirst.get(f)!));
    if (typeof c !== 'string' && wanted.has(c[0]!)) return;
    out.push(c);
});
Deno.writeTextFileSync(path, out.flat().join('\n'));
console.log(`ordered ${want.length} entries in ${heading}`);
```
<!-- end program:order.ts -->
