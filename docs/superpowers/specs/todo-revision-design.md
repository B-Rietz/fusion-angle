# Revise TODO.md: relevance, faith, and order

- Date: 2026-12-02
- Status: settled by the master session and a worker
  analyst, with the operator's rulings of 2026-12-02 on
  the ordering key, the `Rank:` line, and the removal of
  item numbers; ready for the plan
- Worktree: `.worktrees/todo-revision`, branch
  `todo-revision` (AGENTS.md § Worktrees)
- Base: `master` at `13baae05b`. Every `L<line>` below is
  the line an entry's first line held in TODO.md there
- Companion: `todo-revision-ledger.md` beside this file,
  one block per entry with its verdict, evidence, rank,
  and destination; generated from the analysts' rows
- Ships: a revised TODO.md, the cross-references the
  revision forces in ARCHITECTURE.md, TEST-PLAN.md, two
  test comments, and one product comment, and nothing
  else
- Plan: `docs/superpowers/plans/todo-revision.md`, written
  by a different planner from this spec alone

## Problem

TODO.md is 4,019 lines in four parts: an opening, a
`## Critical product path` of ten numbered items, a
`## Critical functionality path` of 23 entries, a
`## Later work` of 161, then `## Sequencing` (nine
bullets) and `## Close protocol`. Its opening states an
ordering rule, best ratio of benefit to cost first, that
nothing enforces and the file no longer obeys:

- A ratio of two ordinal scales is undefined (Logic, IV).
- Live security and data faults sit in Later work while
  Critical functionality holds test-speed and walk-seed
  work.
- The product path's intro and `## Sequencing` narrate
  shipped items in a file whose first line says an item
  leaves by shipping.
- Product items are named by numbers that a reorder
  shuffles; shipped numbers (0e to 0i, 4) are still cited
  as if a reader could look them up.
- Three Sequencing bullets are false and three are half
  true; two entries correct only dated records; one is
  stale; one duplicates another; twelve members of the
  "Unpinned but pinnable" catalog are already pinned or
  gone.

A backlog that misdescribes itself is read less, and
read less it grows.

## Intent

Make every line of TODO.md true today, order each
section by a key a reader can check, and write that key
into the file so the next entry lands in its place
without a meeting.

## Goals

- Judge every top-level entry, every Sequencing bullet,
  and every catalog member for relevance, church
  adherence, and placement (done; the companion holds
  the verdicts).
- Write the agreed key and the `Rank:` line into the
  opening, tag every entry, and order every section by
  the key.
- Name product items by title; re-point every living
  citer of an item number.
- Close what has shipped, gone stale, or duplicates
  another entry, each with named evidence; rewrite what
  is half true; move the eight promotions.
- Put every judgment the analysis could not settle on
  the operator-decisions list, with a recommendation.

## Non-goals

- Shipping any entry's work. No product code changes but
  one comment's wording.
- Editing a dated record under `docs/superpowers/` or
  `measurements/probes/README.md`.
- Refreshing cited line numbers. One new entry records
  the drift; a rewrite corrects a citation only where
  the Rewrites list names it.
- Applying the American-spelling sweep to TODO.md: the
  rule is stated nowhere but the entry that asks for it
  (decision D9).
- Any tool, script, generator, or test for TODO.md.

## Anti-goals

- Dropping an unshipped entry on our own authority. An
  entry leaves only as Shipped, Duplicate, Stale, or
  Record-not-debt, each with its evidence.
- Inventing an oracle. An entry with none gets one only
  where a living doc or the code supplies it; otherwise
  it goes to the decisions list as it stands.
- Deleting an entry whose proposed work offends the
  church. It is flagged and decided (D3).
- Moving and changing an entry in one commit.
- Mentioning the Article-and-Abomination score in
  TODO.md (see Approaches).

## Constraints

1. **The lint.** `./bin/test lint` (`bin/test`
   `run_lint`) does not wrap `.md` files, but it
   requires exactly one `^## Critical product path` in
   TODO.md, exactly zero `^## Later work` and one
   `^## KNOWN seams` in ARCHITECTURE.md, and no deferral
   phrase (`later work`, `(later)`, `not built`, `coming
   soon`, `later session`, `will be added when`) in any
   other root `*.md` but TEST-PLAN.md unless that line
   names TODO.md. It also refuses the retired storage
   vocabulary in every root `*.md` (`object store`,
   `auto-commit`, `Phase B`, `IDB`, and the rest of its
   `PATTERN`). TEST-PLAN.md:726-729 restates the rule;
   `tests/validate-lint.test.ts` pins the lint block. It
   lints `.ts` files at 78 characters, so the comment
   edits below must fit. Nothing pins the `**N.**`
   shape of a product item.
2. **Number citers.** Living citers of an open item's
   number: about forty lines inside TODO.md itself,
   `## Sequencing` included; find them with the command
   below and read each, since a match can wrap a line;
   ARCHITECTURE.md:856-857 ("Item 11's processes
   rewrite … item 11a"); TEST-PLAN.md:5339 and :5628
   ("TODO.md item 11a", "Item 11's processes rewrite");
   `web-app/app/workbox-next.ts:8` ("TODO.md item 11a").
   SCHEMA.md:35's "(item 13)" names SCHEMA.md's own
   list entry 13, `fa_message_body_json`, and is not a
   citer. Living citers of a shipped number:
   `tests/fa-prefix.test.ts:5` (0e),
   `tests/pg-fence.test.ts:1486` and `:1936` (0h),
   ARCHITECTURE.md:68 (0f), and about twenty lines in
   TODO.md (0d, 0f, 0g, 0i, 4, and the intro's "item 2",
   the old name of 0f).

   ```bash
   grep -nE '\b[Ii]tems? ([0-9]+[a-z]?)\b|item 0[a-j]' \
       TODO.md
   grep -nE '(^|[^0-9])(5|6|7|9|10|11a?|12|13|14) →' \
       TODO.md
   grep -nE '[Ii]tems?$|product-path$' TODO.md
   ```
3. **Title citers.** A reword of an entry's first
   sentence breaks: `tests/browser/workbox-box.test.ts:79`
   (L446, "The work-order gates check no node and no
   edge"); `tests/browser-fence.test.ts:8` and
   AGENTS.md:814 (L1531, "No browser type fence
   exists"); AGENTS.md:508 (L2724, "three-shapes
   bullet"); FLOW-CANVAS.md:159-161 (L1391's title);
   TEST-PLAN.md:320 (L1486); TEST-PLAN.md:7181
   (L2264, Billing); TEST-PLAN.md's seven "see Unpinned
   but pinnable" references (:1220, :1436, :1653,
   :6037, :6152, :6529, :6768); ARCHITECTURE.md
   § KNOWN seams, whose titles TODO.md entries quote;
   and the message-plane spec's citation of "The
   cross-party delegation ledger". No rewrite below
   changes a cited first sentence.
4. **The sqlite-backend branch.** Another worker's
   branch, cut from `7257da0eb`, edits four Later
   entries: L2420 (the sort's `?? ''`), L3365 (one
   rehearsal per test process), L3395 (the table copy),
   and L3423 (`selectAll`). Their existing lines stay
   byte-identical; each gains only its `Rank:` line and
   moves with its section. That branch already diverges
   from master's text and will rebase regardless.
   L3365's Partly rewrite (below) is therefore withheld:
   it goes on the decisions list (D12) instead.
5. **Dated records.** 133 files under
   `docs/superpowers/` cite TODO.md; none is edited. Of
   182 edits to existing files there, three came more
   than fourteen days after the file landed (a
   vocabulary sweep, `ffe4384e6`, and two measurement-doc
   amendments, `ffc9ce7ae`): the house does not amend a
   shipped record. `measurements/probes/README.md` keeps
   its own decoder of old item numbers and is a record
   too.
6. **Commits.** One concern per commit; never move and
   change content in one commit; each commit runs
   `./bin/test validate --syntax`; the squashed branch
   runs `./bin/test validate` (AGENTS.md § Commit,
   § Worktrees).

## Approaches

**A. Fan-out, then reconcile (chosen).** The worker
analyst read every line and judged each entry against
the tree; eight further analysts judged every entry
blind from a shared brief; two more checked all 123
catalog members; the worker reconciled every
disagreement by re-reading the entry and the code. Two
judges stand behind every close. Cost: ten sessions.
Gain: each verdict names its evidence, and the
disagreements surfaced four errors on each side.

**B. The master rewrites the whole file.** Cheap, but
no reviewer can check 4,000 lines of mixed move and
change, and it collides with every open branch.

**C. Relevance now, order later.** Smaller diffs, but
placement is judged twice and the file is left ordered
by a rule it does not keep.

**The operator's score, set aside.** The operator first
proposed scoring each entry as its Article of Faith
number minus its Abomination number, lowest first. The
analysts tagged both (21 Articles, 25 Abominations, in
scroll order). Of 193 entries, 29 carry both numbers, 82
an Article only, 22 an Abomination only, and 60 neither;
under the score the top twelve of Later work were all
Obscurity cleanups at −20, and the two security seams
ranked 109 and 110 of 160. The operator ruled the score
not what was intended; it waits until the church ranks
both lists. The companion keeps both numbers per entry.

## Criteria

### Verdicts

- **Open**: its oracle would fail today and the code it
  names still exists (named by symbol, never by line).
- **Shipped**: its oracle passes today (named test or
  commit).
- **Partly**: some of it has shipped (say which).
- **Stale**: its premise is gone (name what removed it).
- **Duplicate**: one change satisfies it and another,
  and the survivor keeps everything it said.
- **No-oracle**: nothing says how to tell it is done.
  Numbered (now: titled) product items are exempt: a
  spec-sized item's oracle is its spec's to write.
- **Record-not-debt**: its only action corrects a dated
  record, and no living doc or code cites that record as
  current authority. A citer is judged first: a false
  citer keeps nothing open.
- Sequencing bullets: **True**, **False**, **Partly**.

### Harm tiers

The harm that lasts while the entry stays open:

- `1`: through the product's pages or a conforming
  client, with no other fault, a user's data is shown
  to someone who must not see it, reads back wrong, or
  is lost. A request the API's own declarations accept
  is conforming, whether or not our pages send it.
- `1L`: harm of that kind, but only after a second fault
  (an injection, a leaked secret, an operator's
  mistake, a crash at a bad moment) or only through a
  request no declaration accepts.
- `2`: a user or client meets a wrong answer, status, or
  display in shipped behavior; no data is harmed.
  Slowness is tier 2 only where a measurement shows a
  person feels it.
- `2L`: a wrong answer, or no answer at all, that needs
  a second fault first.
- `3`: a capability a tenant lacks.
- `4`: internal: code, tests, docs, tooling; nothing a
  user or client observes.

Tier order: 1, 1L, 2, 2L, 3, 4. `L` is a general suffix:
"only after a second fault or through a request no
declaration accepts".

### Cost and Commandment

Cost: `C1` a few commits, `C2` one spec, `C3` several.
Commandment: the one the work chiefly serves, I to XII.

### Church checks

- **D, the document.** No narrative of shipped work;
  every reference resolves in living docs (no shipped
  item numbers, no "above" or "below" pointing at
  another entry); every entry states its harm and, but
  for product items, its oracle; voice: "organization
  admin" or "operator", never bare "admin" for a person;
  `grant` a verb; no restated count of TODO.md's own
  contents; each section intro true of its section.
- **W, the work.** Whether the work an entry proposes is
  itself faithful: an optimization waits on its
  measurement; a generalization waits on its third
  instance. A W fault whose remedy is a precondition the
  church requires is rewritten to carry it; one whose
  premise contradicts doctrine is flagged and decided.
- **P, placement.** Each entry sits in the section its
  membership rule names, at the place the key gives it.

## The key and the `Rank:` line

**The key.** A hard dependency overrides everything:
nothing sits above what it waits on. Then harm tier
(1, 1L, 2, 2L, 3, 4), then Commandment (I to XII), then
cost (C1, C2, C3), then current order. Efficiency and
performance still wait on a measurement that earns
them. Operationally: sort the section by (tier,
Commandment, cost, current position); then take entries
in that order, each the first whose predecessors in the
section are all placed. The hard dependencies are the
corrected `## Sequencing` for the product path, and
within the other two sections only these: L572 after
L508; L1147 after L2402; L3305 after L3295; L2927 after
L2845; L3407, L3438, L3451, L3559, L3571, and L3581
after L3463; L3485 after L949; L3664 after L2263; L3671
after L2263 and L3664; L3872 after L3859.

**The `Rank:` line.** Every entry, product items
included, ends with one added last line at the entry's
continuation indent (two spaces):

```
  Rank: 1L · II · C2
```

harm, Commandment, cost, joined by ` · ` (U+00B7 with a
space each side). The opening explains the three values
once, in plain words, and says how to place a new
entry: tag it, then slot it in by the key, below
everything it waits on. The opening never mentions
Articles or Abominations.

## Sections

### The opening

Keeps "An item leaves this file by shipping;
`## Close protocol` is the exit." It replaces the
ratio paragraph with the key, the tiers as defined
above (with the `L` suffix and the slowness sentence),
the cost and Commandment scales, the measurement
sentence, the `Rank:` line, and how to place a new
entry. It says that an item's title is its name.

### Critical product path

**Membership.** Spec-sized new capability or
operability the product needs, each its own
brainstorm → spec → plan → ship cycle, ordered by the
key with `## Sequencing` as its dependencies.

**Intro.** Says the membership rule and that an item's
title is its name. It loses the count ("Ten items"),
the 0-items narrative, the "item 2 and 3" decoder, and
"An item's number is its name …".

**Names.** Each item is named by its title, set as the
bold lead of its bullet (`- **Operable** — …`) in place
of `**6.**`:

| Old | Name |
|---|---|
| 5 | A person's first sign-in |
| 6 | Operable |
| 7 | The membership profile |
| 9 | The bell reaches the browser |
| 10 | Chats |
| 11 | Processes |
| 11a | Assigned workbox pool |
| 12 | Headless AI worker |
| 13 | Two processes |
| 14 | Unify the three member kinds |
| (L1029) | Rotate the owner and api logins' passwords |

No existing title is shortened: every citer can carry
the full title. "Assigned workbox pool" was 11a's own
title. Rotation's bold lead is the opening words of its
first sentence; the rest of that sentence follows the
dash the product path uses:
`- **Rotate the owner and api logins' passwords** —
after the first seed. …`.

**Decoder of old numbers, for dated records only.**
TODO.md carries none. Numbering since `d765d6633`
(2026-10-06): 0a walk recipes
(`2026-10-06-walk-recipes-design.md`, closed
`68ec25601`); 0b and 0c moored pins (closed
`619a9e3e1`); 0d organization admins act within their
organization (`2026-10-08-admin-scope-design.md`,
closed `d4ef5913b`); 0e `fa_` names
(`fa-prefix-design.md`); 0f the ledger fence
(`ledger-fence-design.md`), called item 2 before
`4fff80c58`; 0g `FA_GIT_SHA` (`fa-git-sha-design.md`);
0h the marker retired and boot's gates
(`ledger-migrations-design.md`), called item 3 before
`4fff80c58`; 0i the wipe and reseed
(`ledger-wipe-reseed-design.md`); 0j the double-click
under an open panel
(`2026-10-07-double-click-under-panel-design.md`);
4 `/status` health (commit `e5a5d501f`); 5 to 14 as in
the table. Item 8 was never assigned. Items 0 and 1
predate that numbering; `measurements/probes/README.md`
decodes them, and the examination report's "item 1" is
an older numbering still.

**Order, before and after** (applied in a pure-move
commit of its own; decision D1):

Before: first sign-in, Operable, membership profile,
bell, Chats, Processes, Assigned workbox pool, Headless
AI worker, Two processes, Unify the three member kinds.

After, with each move's reason:

1. Operable (1L · I · C3): up past first sign-in; it
   averts data loss after an operator's mistake (a
   `--postgres mock-data` wipe from a laptop, no
   rehearsed restore), and first sign-in is a missing
   capability.
2. Rotate the owner and api logins' passwords
   (1L · II · C2): new here (D2).
3. The bell reaches the browser (2 · I · C2): tier 2,
   Reliability, above the profile's Logic.
4. Assigned workbox pool (2 · II · C1): tier 2 (any
   member claims any work order) above the tier-3 items;
   the corrected Sequencing lets it land before
   Processes.
5. The membership profile (2 · IV · C2).
6. Two processes (2L · I · C3): up past the tier-3
   items; it waits on Operable and the bell.
7. A person's first sign-in (3 · II · C2): down below
   every tier-2 item.
8. Chats (3 · VIII · C2): waits on the bell.
9. Processes (3 · IX · C3): waits on Chats.
10. Headless AI worker (3 · I · C3): its Reliability
    would rank it above first sign-in, but it waits on
    the bell, Chats, Processes, and the assigned pool.
11. Unify the three member kinds (4 · III · C3).

The consequence the operator should see: a pilot
tenant's first sign-in now waits behind high
availability. The key puts it there; D1 is the place to
say no.

### Critical functionality path

**Membership.** Fixes to shipped behavior at harm 1 or
1L, plus those the operator has put ahead of Later
work. The 23 entries already there stay; the five at
tier 4 are on the decisions list (D4).

**Intro.** "Off the critical path; each with its
oracle" contradicts the heading; it becomes a true
sentence saying the membership rule and that each entry
carries its oracle.

### Later work

**Membership.** Everything else: fixes at tier 2 and
below, capabilities, work that waits on a trigger or a
measurement, and internal work. It gains a one-sentence
intro saying so.

## Final order

One list per section, by the key. `L<line>` is the
entry's line at `13baae05b`; the text after it is a
handle, not new wording; the leading tag is the
`Rank:` line the entry gains. "(from …)" marks a promotion.

### Critical product path, final order

1. `Rank: 1L · I · C3` L62 — Operable
2. `Rank: 1L · II · C2` L1029 — Rotate the owner and api logins' passwords
    (from Later work)
3. `Rank: 2 · I · C2` L169 — The bell reaches the browser
4. `Rank: 2 · II · C1` L259 — Assigned workbox pool
5. `Rank: 2 · IV · C2` L142 — The membership profile
6. `Rank: 2L · I · C3` L309 — Two processes
7. `Rank: 3 · II · C2` L41 — A person's first sign-in
8. `Rank: 3 · VIII · C2` L189 — Chats
9. `Rank: 3 · IX · C3` L203 — Processes
10. `Rank: 3 · I · C3` L281 — Headless AI worker
11. `Rank: 4 · III · C3` L330 — Unify the three member kinds

### Critical functionality path, final order

1. `Rank: 1 · I · C1` L470 — The Send Back feedback textarea is discarded
2. `Rank: 1 · I · C1` L2499 — Undo restores a graph the flow write law never
    sees (from Later work)
3. `Rank: 1 · I · C2` L996 — Eliminate optional request headers, for an
    unconditioned PUT or DELETE … (from Later work)
4. `Rank: 1 · VI · C1` L1320 — A same-node double-click can move the node by
    the camera's pan (from Later work)
5. `Rank: 1 · VII · C2` L657 — Gone for every document
6. `Rank: 1 · X · C2` L415 — The four counting checks close before their
    statement
7. `Rank: 1L · I · C1` L1065 — Gate the PII PUT on a live identity document
    (from Later work)
8. `Rank: 1L · I · C2` L446 — The work-order gates check no node and no edge
9. `Rank: 1L · II · C1` L373 — A revocation's cutoff is the client's clock
10. `Rank: 1L · II · C1` L393 — An idea submission's submitter and time are
    the client's word
11. `Rank: 1L · II · C1` L1052 — An admin seats an identity without its
    consent (from Later work)
12. `Rank: 1L · II · C2` L1014 — XSS can use the refresh cookie from the page
    (from Later work)
13. `Rank: 1L · IV · C1` L696 — An idea converts whatever its state
14. `Rank: 1L · VI · C2` L2389 — Immutable document types (from Later work)
15. `Rank: 2 · I · C1` L789 — A failed first load skips the `?instance=`
    scroll
16. `Rank: 2 · III · C1` L760 — A dragged objective slider's readout speaks a
    second voice
17. `Rank: 2 · III · C1` L796 — Header badges and the work order link button
    clip no id
18. `Rank: 2 · IV · C1` L805 — R6 and R7 against the constraint editor
19. `Rank: 2 · V · C1` L735 — Toast doubled live region and tab order
20. `Rank: 2 · V · C1` L776 — The two id links show no affordance and no
    arrival
21. `Rank: 2 · V · C2` L768 — Inbox rows wrap at desktop width
22. `Rank: 2 · VII · C2` L508 — A latched write aligned to RFC 9110 §13.1.1
23. `Rank: 2 · I · C3` L572 — API retries, unified
24. `Rank: 2 · XII · C2` L866 — The Workbox GETs one history for every work
    order to color its rows
25. `Rank: 3 · VI · C2` L719 — Instances and bound work orders name the
    record-type version they were …
26. `Rank: 4 · I · C1` L499 — Seed one bound Data Capture work order
27. `Rank: 4 · III · C1` L483 — Class the ideas-list drop indicator
28. `Rank: 4 · III · C1` L743 — The context is the one source of
    `operation-id`, by the message-plane …
29. `Rank: 4 · III · C1` L816 — A received POST or PATCH names the root, not
    the head it acted on
30. `Rank: 4 · XI · C1` L837 — The memory backend hashes each row through
    asynchronous digests, and a …

### Later work, final order

1. `Rank: 2 · I · C1` L897 — A click right after an in-page navigation is lost
2. `Rank: 2 · I · C1` L1244 — Objective lifecycle history compares two clocks
3. `Rank: 2 · I · C1` L1254 — `subscribeOnce` guarantees "never two" live
    subscriptions, not "always …
4. `Rank: 2 · I · C1` L1261 — The records list's steady-state subscribe is
    fire-and-forget
5. `Rank: 2 · I · C1` L1361 — Four panel doors are unpinned
6. `Rank: 2 · I · C1` L1440 — The Flow Designer page overflows sideways at
    800x700
7. `Rank: 2 · I · C1` L1630 — The top-bar bell keeps its invitation count
    after a refused accept …
8. `Rank: 2 · I · C1` L1636 — The Add-Member dialog keeps its AI model across
    a reopen
9. `Rank: 2 · I · C1` L3693 — A whitespace-only name passes the members page
    check …
10. `Rank: 2 · I · C1` L3724 — Create a new record instance at its first Save
11. `Rank: 2 · I · C1` L3925 — Other routes into a stuck canvas gesture
12. `Rank: 2 · III · C1` L2712 — Idea-create toasts an incomplete submit
13. `Rank: 2 · III · C1` L3762 — Render a sent invitation's invited date in
    local time
14. `Rank: 2 · III · C1` L3859 — A mouse-focused `select.input` glows at 0.3,
    not 0.2
15. `Rank: 2 · IV · C1` L1391 — A double-click's second press under an open
    panel re-fits the camera …
16. `Rank: 2 · IV · C1` L1427 — A flow loaded with Auto Fit off does not fit
    on first paint
17. `Rank: 2 · IV · C1` L1452 — A press's stamp is the wall clock
18. `Rank: 2 · IV · C1` L1467 — A Meta double-click opens the panel with
    nothing selected
19. `Rank: 2 · IV · C1` L2901 — A 401 omits `WWW-Authenticate`
20. `Rank: 2 · IV · C1` L2911 — The not-found page answers 200
21. `Rank: 2 · IV · C1` L2953 — A write carrying both `If-Match` and
    `If-None-Match` is refused 412 …
22. `Rank: 2 · IV · C1` L2962 — An origin timeout is answered 504
23. `Rank: 2 · IV · C1` L3839 — Scope the saved active organization to the
    identity that chose it
24. `Rank: 2 · IV · C1` L3878 — A two-way pair's return edge follows array
    order
25. `Rank: 2 · V · C1` L3259 — The small bipolar gauge's `display` text has no
    legend or caption
26. `Rank: 2 · V · C1` L3737 — Offer Remove PII only while the PII exists
27. `Rank: 2 · V · C1` L3796 — Word a page's load failure for a person, not
    the wire
28. `Rank: 2 · V · C1` L3817 — Offer the organization's Edit only to its
    organization admins
29. `Rank: 2 · X · C3` L2402 — DELETE cascade
30. `Rank: 2 · XII · C2` L2845 — Cachability — the static server serves hashed
    names under …
31. `Rank: 2L · I · C1` L1615 — Serve's build proof swallows git's failures
    and waits on git forever
32. `Rank: 3 · I · C3` L2264 — Billing (`web-app/billing/`)
33. `Rank: 3 · II · C2` L1125 — An RFC 7009 revocation endpoint for OAuth
    clients
34. `Rank: 3 · II · C2` L1193 — The reporter
35. `Rank: 3 · II · C2` L1199 — The cross-party delegation ledger
    (`api/authentication.ts:1199-1204`
36. `Rank: 3 · II · C2` L1210 — Per-client multi-audience, DPoP `cnf`, jti
    reuse detection …
37. `Rank: 3 · II · C2` L3041 — ACL-editing UI for record attributes
    (`read_roles` / `write_roles`)
38. `Rank: 3 · II · C3` L1147 — Physical PII erasure
39. `Rank: 3 · II · C3` L1207 — Passkey, provider-IdP, and corporate-OIDC
    ceremonies …
40. `Rank: 3 · II · C3` L2263 — SP-6 sign-up (`web-app/auth/index.ts:642-655`)
41. `Rank: 2 · II · C2` L3664 — A person identity is created only by its
    person
42. `Rank: 3 · III · C1` L931 — Restore an archived idea
43. `Rank: 3 · III · C1` L3678 — A members-page control to reinstate a removed
    member
44. `Rank: 3 · III · C2` L2816 — JEV joins the list of available AI agents,
    and that list becomes one
45. `Rank: 3 · III · C3` L3896 — A machine-readable OpenAPI file, once body
    shapes exist as schemas
46. `Rank: 3 · V · C2` L3048 — Attribute drag-reorder (TEST-PLAN R8)
47. `Rank: 3 · VII · C2` L2751 — Profile as its own document,
    `identities/:id/profile`, 404 = no profile
48. `Rank: 3 · VIII · C2` L3671 — A person identity's genesis also creates
    that person's personal …
49. `Rank: 3 · IX · C2` L939 — Top-bar search over every entity the caller is
    authorized for
50. `Rank: 4 · I · C1` L1079 — A DOM-free server universe
51. `Rank: 4 · I · C1` L1270 — A `fusion-angle:data` bell during `./bin/test`
    re-enters the ideas list …
52. `Rank: 4 · I · C1` L1289 — The refresh lock `fusion-refresh`, the peer
    channel …
53. `Rank: 4 · I · C1` L1306 — Stamp parameters stay text until Postgres
    parses them
54. `Rank: 4 · I · C1` L1486 — The first click after a page reload only
    focuses the window
55. `Rank: 4 · I · C1` L1561 — The measure visualizer's client mirrors have no
    test binding them to …
56. `Rank: 4 · I · C1` L1577 — Untested by design
57. `Rank: 4 · I · C1` L1582 — GPU flag in the Layer 2 launcher
58. `Rank: 4 · I · C1` L2420 — The memory backend's sort coerces `response_at`
    with `?? ''` on a NOT …
59. `Rank: 4 · I · C1` L2516 — The no-bypass guard names sites, not calls
60. `Rank: 4 · I · C1` L2559 — The genesis tolerance trusts any organization
    PUT
61. `Rank: 4 · I · C1` L2587 — The hold's program path parse takes any
    organization
62. `Rank: 4 · I · C1` L2596 — A race pin's probe cap leaves its requests in
    flight
63. `Rank: 4 · I · C1` L2607 — The paused-flow seam pauses one read
64. `Rank: 4 · I · C1` L2616 — The organization fixture would PUT over a
    deleted one
65. `Rank: 4 · I · C1` L2693 — The app reads the server
66. `Rank: 4 · I · C1` L3016 — The flow gate's create-and-archive refusal
    rests on two orderings no …
67. `Rank: 4 · I · C1` L3188 — The seed landing probe has drifted from the
    ledger, and no gate sees it
68. `Rank: 4 · I · C1` L3423 — `selectAll`, behind `getAll()`, is a test
    oracle the product backend …
69. `Rank: 4 · I · C1` L3712 — Tests: no client-verb pin that a second
    `postAIMemberCreation` of one …
70. `Rank: 4 · I · C1` L3872 — Three dark-only changes no screenshot compared
71. `Rank: 4 · I · C1` L3909 — `./bin/worktree-add` cuts every branch from the
    main checkout's HEAD
72. `Rank: 4 · I · C1` L3942 — Back into `/` after a header switch has no
    Layer 2 pin
73. `Rank: 4 · I · C2` L1531 — No browser type fence exists
74. `Rank: 4 · I · C2` L1589 — No error-message allowlist
75. `Rank: 4 · I · C2` L2676 — Collection reads call
    `db.messagePairs.getCollectionHeadPairs` directly
76. `Rank: 4 · I · C2` L3653 — Replace `npm:postgres@4.1.1` with
    `jsr:@db/postgres` behind …
77. `Rank: 4 · I · C2` L3961 — The Workbox flow-pill test fails now and then
78. `Rank: 4 · II · C1` L2533 — The fail-closed oracle reads a file's
    literals, not what its spawns are …
79. `Rank: 4 · II · C1` L3749 — Inline the API elevation without its style
    block
80. `Rank: 4 · II · C1` L3901 — Mark uncacheable what carries a reader's
    credential
81. `Rank: 4 · II · C2` L3887 — Declare and prove handler role narrowing
82. `Rank: 4 · II · C3` L1213 — Cryptographically signed ledger
83. `Rank: 4 · III · C1` L2576 — Three names spell the organizations path
84. `Rank: 4 · III · C1` L2625 — The ledger root's body is JSON
85. `Rank: 4 · III · C1` L2658 — The code's word `erased` became `deleted`
    with the ledger fence (the …
86. `Rank: 4 · III · C1` L2720 — `render.yaml` Blueprint as a second source of
    truth for the dashboard …
87. `Rank: 4 · III · C1` L2754 — Store the `default-organization` singleton as
    PII is stored
88. `Rank: 4 · III · C1` L2765 — Store `client_registration` as PII is stored
89. `Rank: 4 · III · C1` L3275 — TODO.md and TEST-PLAN.md still spell British
90. `Rank: 4 · III · C1` L3684 — Rewrite bare prose "admin" in the living docs
    as "organization admin" …
91. `Rank: 4 · III · C1` L3782 — Give the root redirect page an icon
92. `Rank: 4 · III · C1` L3869 — DESIGN-SYSTEM.md:308 names the cascade's
    builder `./build`
93. `Rank: 4 · III · C2` L1088 — The gate consumes the declared header states
94. `Rank: 4 · III · C2` L2336 — Seed through the API
95. `Rank: 4 · III · C2` L2639 — Test ids are identifiers
96. `Rank: 4 · III · C2` L2724 — The client hands the app three shapes
97. `Rank: 4 · III · C2` L3686 — Move items and versions under `memberships/`,
    with …
98. `Rank: 4 · III · C3` L2777 — CRUD verbs out of names, comments, and test
    titles
99. `Rank: 4 · IV · C1` L2426 — Roster map mints `{ deleted: true }` before
    the PII fill
100. `Rank: 4 · IV · C1` L2433 — `./bin/measure` harvests error-page timings
101. `Rank: 4 · IV · C1` L2437 — A trend candle's box can overtop its whisker
102. `Rank: 4 · IV · C1` L2454 — I21's walk probe reads the page at the first
    paused …
103. `Rank: 4 · IV · C1` L2474 — The advisory-lock module holds no lock the
    product takes
104. `Rank: 4 · IV · C1` L2485 — The If-Match race holds a row the product
    never locks
105. `Rank: 4 · IV · C1` L2927 — One strong `etag` serves projections that
    differ by reader
106. `Rank: 4 · IV · C1` L3692 — Delete a pending invitation after
    `expires_at`
107. `Rank: 4 · IV · C1` L3718 — `postServiceDocumentOp`
    (`api/routes.ts:2640-2657`) and the AI op …
108. `Rank: 4 · IV · C2` L3287 — Test-only list oracles
109. `Rank: 4 · V · C1` L1501 — The walk's stop path still has gaps a FAIL can
    slip through
110. `Rank: 4 · V · C1` L1519 — Walk wording left over from `walk-b2-j1`
111. `Rank: 4 · V · C1` L3049 — The default-organization client still says the
    PUT must name a live …
112. `Rank: 4 · V · C1` L3061 — Comments name absent code
113. `Rank: 4 · V · C1` L3168 — The message-plane spec cites a TODO.md line
114. `Rank: 4 · V · C1` L3176 — `./bin/measure --record` writes the literal
    `'unknown'` as `cpuModel` …
115. `Rank: 4 · V · C1` L3202 — TEST-PLAN.md's Pin lines lag their pins
116. `Rank: 4 · V · C1` L3215 — Four phrases of the double-click text leave a
    reader to guess
117. `Rank: 4 · V · C1` L3689 — A derived map of every storage prefix, gated
    by `--check`
118. `Rank: 4 · V · C2` L3139 — Stale-history comment cleanup as one pass
119. `Rank: 4 · V · C2` new — Cited line numbers drift (new entry)
120. `Rank: 4 · V · C3` L1642 — Unpinned but pinnable
121. `Rank: 4 · VIII · C1` L1226 — A pure-TypeScript scrypt would retire the
    last product-process `node:` …
122. `Rank: 4 · VIII · C1` L2975 — A unique violation other than succession is
    a 500, and the buffer's 412 …
123. `Rank: 4 · VIII · C1` L3006 — 422 is declared and never sent
124. `Rank: 4 · VIII · C1` L3262 — `schema-svg.ts`'s `parseStores` still
    carries a dead …
125. `Rank: 4 · VIII · C1` L3268 — `documentLifecycleEvents`
    (`api/derive-documents.ts:190`) keeps an `if …
126. `Rank: 4 · VIII · C1` L3954 — `claimedByName` is a dead field
127. `Rank: 4 · VIII · C2` L3295 — Deno-only tooling modules still live under
    `web-app/app/`
128. `Rank: 4 · VIII · C3` L3338 — One gate for the write
129. `Rank: 4 · IX · C1` L3305 — The `exists()` helper is duplicated five
    times, byte for byte, all …
130. `Rank: 4 · IX · C1` L3705 — `buildShell` and the action-button builders
    are byte-identical in …
131. `Rank: 4 · IX · C2` L3311 — Genericity — DRY, even once (the indulgence)
132. `Rank: 4 · X · C3` L2265 — Table migrations
133. `Rank: 4 · XI · C1` L3456 — Dependency-warm Docker layer
134. `Rank: 4 · XII · C1` L3351 — Simulated latency by environment
135. `Rank: 4 · XII · C1` L3365 — One rehearsal per test process
136. `Rank: 4 · XII · C1` L3395 — The memory backend copies its whole table
    for every bare statement …
137. `Rank: 4 · XII · C1` L3700 — Membership reads make 1+N sequential
    identity head reads …
138. `Rank: 4 · XII · C2` L949 — `./bin/measure api`
139. `Rank: 4 · XII · C2` L3485 — Request statistics in `./bin/measure`, with
    visualizations
140. `Rank: 4 · XII · C2` L3510 — The slowest pages' content fetches
141. `Rank: 4 · XII · C2` L3590 — Fewer body decodes
142. `Rank: 4 · XII · C2` L3642 — Fewer JSON parse/stringify
143. `Rank: 4 · XII · C3` L3463 — The ledger sweep, a mode of `./bin/measure`
    as `./bin/deploy` has modes
144. `Rank: 3 · XI · C2` L3571 — Collections page, and their order is the
    caller's to ask
145. `Rank: 4 · XII · C1` L3407 — `selectHead` filters on method after the
    index
146. `Rank: 4 · XII · C2` L3438 — Contention and a table-per-entity baseline
    are unmeasured
147. `Rank: 4 · XII · C2` L3451 — Growth: bytes per pair with two wire
    messages stored, heap against …
148. `Rank: 4 · XII · C2` L3559 — Filtering other collections by a body field
149. `Rank: 4 · XII · C2` L3581 — Flow stats read every work order's
    `versions/`, one collection read per …

## Verdicts, by the section each entry starts in

| Section | Entries | Open | Partly | No-oracle | Closed |
|---|---|---|---|---|---|
| Critical product path | 10 | 8 | 2 | 0 | 0 |
| Critical functionality path | 23 | 22 | 0 | 1 | 0 |
| Later work | 161 | 132 | 6 | 18 | 5 |

Later's five closes are one Duplicate, three
Record-not-debt, and one Stale. The No-oracle column
counts verdicts; D5 lists those entries and three more
that lack an oracle under another verdict: L1210
(Partly), and L3664 and L3671 (Open; their oracle waits
on SP-6). Of the nine Sequencing
bullets, three are True, three Partly, and three False;
four leave (L3982, L3985, L3994, L3999). Every row, with
its evidence, is in the companion.

## Promotions

Eight entries leave Later work. Each is tier 1 or 1L.

| Entry | Rank | To | Evidence |
|---|---|---|---|
| L2499 Undo restores a graph the flow write law never sees | 1 · I · C1 | Critical functionality | `postFlowUndoOp` lands through `runStateWrite` with neither `tx.holdOrganization` nor `assertLiveFlowGraphWriteLaw`; an undo through the page can store a graph naming a removed seat, which the law exists to refuse |
| L996 Eliminate optional request headers | 1 · I · C2 | Critical functionality | `PRECONDITION_STATES.optional` (`api/request-headers.ts`) admits a PUT or DELETE with neither precondition; a conforming client silently reverts another user's write |
| L1320 A same-node double-click can move the node | 1 · VI · C1 | Critical functionality | `withPanelOpen` writes the shared `viewBox` in place; the release stores the node moved by the camera's pan. Processes lists the in-place writes among its debts and would also close it |
| L1065 Gate the PII PUT on a live identity document | 1L · I · C1 | Critical functionality | `postIdentityPiiDocumentOp` writes without reading the identity's head; a hand-made PUT mints an orphan slot |
| L1052 An organization admin seats an identity without its consent | 1L · II · C1 | Critical functionality | `validateMembershipBody` accepts `accepted` with no prior pending; the owner's ruling comes first (D6) and may close it by a TEST-PLAN statement |
| L1014 XSS can use the refresh cookie from the page | 1L · II · C2 | Critical functionality | the cookie is HttpOnly and SameSite=Strict, yet a same-origin script mints an access token with it; KNOWN seam; harm needs an injection |
| L2389 Immutable document types | 1L · VI · C2 | Critical functionality | `postFlowWorkOrderDocumentOp` and `postFlowRecordDocumentOp` land a join's PUT unlatched, so a second PUT replaces what it joins |
| L1029 Rotate the owner and api logins' passwords | 1L · II · C2 | Critical product path (D2) | `bin/render-host-step.ts` is refused after the first seed; KNOWN seam; harm needs a leaked secret; an operator capability, not a fix |

Not promoted: L2402 DELETE cascade. Its 1L harm, a
delete racing a write that names it, is Critical
functionality L415's oracle already; what remains is a
C3 policy design, re-tiered 2 (a dangling reference
answers 404 or 410), and L1147 waits on it. The rule for
a C3 entry: send its live harm to the fix that covers
it, or split that harm out as a fix of its own; the
design stays in Later work unless a product item needs
it.

## Closes

Each leaves TODO.md through the Close protocol (none
closes a KNOWN seam).

- **L2890** "Every GET-only route refuses `HEAD`":
  Duplicate of L2845 (Cachability), whose oracle names
  every API `HEAD`. L2845 absorbs L2890's uptime-monitor
  harm and `/api/status`'s own path
  (`systemStatusResponse`) in the same commit.
- **L3114** the examination report entry:
  Record-not-debt. Its living citers were Sequencing
  L3982 (false, closed below) and Two processes' citation
  of the report (dropped below); L3407 cites the report
  as evidence, not authority.
- **L3155** "Reword the exact-read plan's regex
  constraint": Record-not-debt; only TODO.md cites the
  plan.
- **L3239** "The double-click spec and plan keep texts
  the branch replaced": Record-not-debt; only TODO.md
  cites them, and the living half is L3215.
- **L3691** "Retire the leftover role-grant
  identifiers": Stale. No code identifier remains; the
  hits are comments marking role grants retired and the
  `role_grants` pin under ARCHITECTURE.md § Do not
  resurrect, which stay.
- **Sequencing L3982, L3985, L3999** (below).
- **Twelve catalog members** (below).

## Rewrites

No rewrite changes a first sentence that a living doc,
test, or comment cites (Constraints 3). Six change a
first sentence nothing living cites: L415, L1052, L1147,
L1193, L3872, and rotation's, whose opening words become
its bold lead. No line number is refreshed, but where an
item below names a citation to correct; the new entry
records the drift for the rest. Number re-points and
shipped-number re-points are listed under their own
commit classes, not here.

Product path:

- **A person's first sign-in** (L41): "item 0f's
  discipline" → the ledger fence spec.
- **A person's first sign-in** (L41): "sent on
  invitation grant (whether grant or the link …" uses
  `grant` as a noun twice → "sent when an invitation
  is granted (whether granting it or the link …".
- **Operable** (L62): drop "Item 4 shipped."; "item
  0f's principle" and "item 2's hiding rule" → the
  ledger fence spec; say the IP allow list is emptied
  (shipped, by the operator) and only the brainstorm's
  confirmation remains; name the throttle seam as the
  KNOWN seam it closes ("Throttle is a global cap if
  `FA_TRUSTED_PROXY_HOPS` is wrong; refresh/exchange
  unlimited"), so Sequencing L3999 can go.
- **The membership profile** (L142): "the admin holds"
  → "the seeded organization admin holds"; replace
  "Lands before items 11 and 12, whose designer roster
  and AI memberships read it" with the truth and the
  owner's call: the designer roster reads only each
  member's name today; whether Processes or the Headless
  AI worker shows the membership profile is the
  operator's (D8).
- **Headless AI worker** (L281): drop the shipped
  Includes clause ("an AI seat's identity is a
  `service` identity with an accepted membership");
  the pin `tests/family-registry.test.ts:98-105` now
  names an unrelated test: cite the pin by symbol if one
  exists, else say no pin holds it.
- **Headless AI worker** (L281): "the
  `client_credentials` grant" → "a `grant_type` of
  `client_credentials`".
- **Two processes** (L309): "item 4's probe" and
  "Consumes items 4" → the `/status` health probe
  (`e5a5d501f`); drop "the examination report's lock and
  growth findings" (the locks it examined have no
  caller; it names no growth finding).
- **Unify the three member kinds** (L330): write the
  owner's call (D7): "Table migrations" covers table
  and fence changes only; if a tenant's data predates
  this item, the one-collection option is a document
  migration no entry holds, while the collections-stay
  option moves no storage. "(the bullet on the member
  detail chrome below)" → that entry's title.
- **Rotate the owner and api logins' passwords**
  (L1029): the opening words of its first sentence
  become the bold lead the product path uses (Names,
  above), before it moves; "The 0i local rehearsal" →
  the wipe-and-reseed spec.

Critical functionality and promoted entries:

- **L373**: "the grant's issue instant" uses `grant`
  as a noun; say the instant the token was issued.
- **L415**: "the last accepted admin" → "the last
  accepted organization admin" (both places, the first
  sentence included); "A grant reads", "Two grants of
  one email", "two grants of one email", and "the grant
  latches" (TODO.md:432) use `grant` as a noun; name
  what each one is.
- **L508**: "The retries bullet below" → "API retries,
  unified".
- **L1052**: bare "admin" three times → "organization
  admin", the first sentence included: "An organization
  admin seats an identity without its consent."
- **L1320**: "Item 11 lists" → "Processes lists" (in the
  numbers commit).
- **L1065**: "grant by email" uses `grant` as a noun →
  "an invitation by email".

Later work:

- **L1147** Physical PII erasure: name its KNOWN seam
  ("Removed PII persists as superseded pairs in the
  owner-only ledger"); "item 0f" (five places) → the
  ledger fence spec; "(its bullet below)" → "DELETE
  cascade".
- **L1193** The reporter: "product-path item 0f" → the
  ledger fence spec.
- **L1210** (Partly): refresh-chain jti reuse detection
  has shipped (`api/authentication.ts` revokes the whole
  chain on a rotated-away or unknown jti). The entry
  says so and keeps `cnf` enforcement and
  multi-audience; its first sentence changes with it.
  Its oracle stays the operator's (D5). The companion's
  action for it reads "decide"; the trim is this spec's
  ruling.
- **L1486** (Partly): `tests/test-plan-apple-menu.test.ts`
  pins the selectors. The entry says so and keeps only
  the click after a reload. Its first sentence stays:
  TEST-PLAN.md:320 cites it. Whether Layer 2 can show
  the fault stays the operator's (D6). The companion's
  action reads "decide"; the trim is this spec's ruling.
- **L2265** Table migrations: "item 0g's `userAgentOf`"
  and "Item 0f's insert policy" → their specs.
- **L2845** Cachability: absorbs L2890 (above).
- **L2927**: "Cachability above" → "Cachability".
- **L2953**: "No test sends both" is false:
  `tests/request-header-states.test.ts` pins both as 412
  /cannot both hold/; say so, and that the pin flips with
  the fix.
- **L2962**: "Item 0f already records" → the ledger
  fence spec.
- **L3006** (Partly): the 422 status document is gone
  from `api/http-status-documents.ts`; the constant and
  its re-export remain. The oracle names only those.
- **L3041**: "an admin edits" → "an organization admin
  edits".
- **L3168**: the message-plane spec cites TODO.md lines
  at :135, :136, :177, :274, and :885; the oracle covers
  all five, each by title.
- **L3438**: "The ledger sweep, below" → "The ledger
  sweep".
- **L3684**: TODO.md's own bare "admin" is fixed by this
  revision; the entry narrows to the other living docs.
- **L3872**: "the select glow above" → that entry's
  title.
- **L3901** (Partly): `/api` answers and HTML already
  default to `no-store` (`withApiResponseDefaults`,
  `staticCacheControl`); the entry waits on the live
  layer for its dedicated test.
- **L1642** the catalog (below).
- **Voice, the rest** (`grant` a noun or bare "admin"
  naming a person, missed above): L1088 "once per grant
  type" → "once per `grant_type`"; L1193 "its grants"
  → "what it is granted"; the catalog's SV4 member
  "refresh grant" → "`grant_type=refresh_token`";
  L2402 "accepted admin membership" → "accepted
  `admin` membership"; L2901 "the grant refusal" →
  "the token endpoint's refusal"; L3691 "role-grant
  identifiers" → "`role_grant` identifiers"; L3817
  "the admin render" → "the organization admin's
  render". None is a first sentence a living citer
  quotes; L3691 and the SV4 member close later anyway.

## Sequencing fixes

Bullets are written with item names.

- **L3982** (Partly) → close: the examination report
  shipped and gates nothing; its one live finding, the
  two clocks, is already Operable's.
- **L3985** (False) → close: a shipped record.
- **L3987** (True, wrong reason) → rewrite: Operable →
  Two processes (backup, restore drill, alerting); add
  The bell → Two processes (LISTEN in each process).
- **L3988** (Partly) → rewrite: drop the 0i half; say
  that "Table migrations" starts only on a change to the
  table or the fence, and that Unify the three member
  kinds carries the owner's call.
- **L3992** (True) → keep, with names.
- **L3994** (False in code) → remove the arrow; the
  question goes into The membership profile (D8).
- **L3996** (Partly) → rewrite: The bell → Chats →
  Processes; Assigned workbox pool → Headless AI worker;
  The bell, Chats, and Processes → Headless AI worker;
  Assigned workbox pool may land before Processes.
- **L3999** (False) → close, after Operable and L1147
  name their seams: it is a closing rule, every closer
  now names its seam, and "item 0f rewords two and
  closes none" is a shipped record.
- **L4006** (True) → keep, with names.

## Close protocol

Its last step, "AUDIT-PLAN.md's `m` is the new seam
count", is false: AUDIT-PLAN.md § Security says the
KNOWN list is "counted at run time, never restated
here". The step is removed.

## The catalog

Two checkers judged all 123 members of "Unpinned but
pinnable": 11 Pinned, 25 Partly, 87 Unpinned. The
worker confirmed each Pinned verdict by reading its
assertion:

| Member | Case | Pinned by |
|---|---|---|
| C1717 | AA29, AA40, F30 | `tests/flow-designer-open.test.ts` 'with Auto Layout off, boot paints the positions the designer left (F30)': renames a node, drains the save, reboots, and asserts each node's name |
| C1722 | AA30 | `tests/flow-graph-golden.test.ts`: the Create edge renders `<g data-edge-ref="ca" aria-hidden="true">`, no `data-edge-id`, byte for byte |
| C1858 | E10 | `tests/browser/projects.test.ts` 'Cancel shows what another tab saved meanwhile': a Cancel that kept the edit fails it |
| C1871 | F8, F40, AA26 | the golden SVG: per-kind strokes, Archive's 3-px error border, centered labels, subtitles |
| C1881 | F9, F21 | the golden SVG: `stroke-dasharray="6 3"` and `url(#flow-arrow-warn)` on the cycle edge |
| C1952 | F73 | the golden SVG: `flow-node-danger` and `flow-node-warning` with their titles |
| C1956 | WB1 | `tests/presenter-workbox-inbox.test.ts` '… the box, no subtitle': the page today has no subtitle or tabs, and the test pins their absence |
| C1959 | WB2 | `tests/presenter-workbox-inbox.test.ts`: the three empty copies and 'each list keeps its heading when empty' |
| C1976 | WB16, WB19 | `tests/pg-fence.test.ts` 'oracle: api reads the twelve, nothing more': UPDATE, DELETE, TRUNCATE, and FOR UPDATE refused to `fa_api` with 42501 |
| C2070 | G24b | `tests/api-ai-agents.test.ts` 'an AI PUT rewrites the four fields; GET returns them': seats a different model, asserts `written.model === body.model` |
| C2254 | SV4 | `tests/browser/two-jars.test.ts` 'two contexts hold two identities on one origin': every boot in a cookie session runs `cookieRefreshAndInstall` (`scopeBootIfCredentialed`), and the navigation back to the dashboard asserts no bounce |

A twelfth leaves as Stale: **C1961** (WB3's seeded
129-of-145 count). TEST-PLAN.md holds no "129", and WB3
is now the "Archived by Me" pill case; the member has no
covenant behind it (checker and worker agree).

The 25 Partly members are rewritten to name only what
is still unpinned; members whose wording the checkers
flag as describing changed code are refreshed in the
same commit, since the catalog entry is being
rewritten. The companion's `C<line>` blocks hold each
member's evidence.

TEST-PLAN.md references to removed members are updated
in the same commit, each naming its pin: :1433-1436 and
:1650-1653 (a node's own name after a save and reread →
the F30 test above) and :6765-6768 (a Model change
persisting → the G24b test above). The references at
:1220, :6037, :6152, and :6529 point at members that
stay and are left as they are.

## The new entry

The only entry this revision adds, in Later work:
**Cited line numbers drift.** TODO.md cites code as
`file:line`, and most citations the analysts resolved
had moved; this revision refreshed none, so a cited line
is a place to start looking, not an address.
Oracle: every `file:line` in TODO.md names a line
that holds the symbol cited beside it, or the citation
names the file and symbol without a line.
`Rank: 4 · V · C2`. Its place is in the order above.

## Decisions for the operator

"Applied" means the revision does it in a commit of its
own; say no and that commit is dropped.

- **D1. The product path's reorder** (applied; say no
  to undo). Before and after are under Sections; a
  pilot's first sign-in now waits behind high
  availability. Recommendation: keep the key's order.
- **D2. Password rotation as a product item**
  (applied). It adds to the roadmap. It is tier 1L
  either way, so it cannot return to Later work: say no
  and it goes to Critical functionality instead,
  directly after L1014, its first sentence restored.
  Recommendation: keep; it closes a KNOWN seam.
- **D3. "Genericity — DRY, even once (the
  indulgence)"** (L3311) contradicts Commandment IX
  (below three, duplicate without shame), and
  `api/flow-graph-diff.ts` sanctions its own two-copy
  port on that ground. Recommendation: retitle to
  collapse each named site that has reached three,
  and drop the rest.
- **D4. Tier-4 entries in Critical functionality**:
  L483 (the drop indicator's class), L499 (a seeded
  bound work order), L743 (`operation-id` from the
  context), L816 (a received pair's `supersedes`;
  also an owner call), L837 (synchronous SHA-256; the
  operator held `node:crypto` on 2026-11-23). They fail
  the section's membership rule. Recommendation: move
  them to Later work.
- **D5. Entries with no oracle**: L805, L939, L1193,
  L1199, L1207, L1210 (also Partly: refresh-chain reuse
  detection has shipped), L1213, L1244, L1254, L1577
  ("Untested by design" records a decision, not debt),
  L2263 (SP-6), L2264 (Billing), L2433, L2712, L3048,
  L3139, L3642, L3664, L3671, L3686, L3689, L3692 (expiry
  is already derived from `expires_at`).
  Recommendation: for each, give an oracle or rule it a
  placeholder to drop; L1577 and L3692 to drop.
- **D6. Owner calls already written into entries**:
  L897 (keep, shorten, or let input through the view
  transition), L1052 (direct seat: deliberate power, or
  pending until accepted), L816 (`supersedes` of a
  received pair), L805 (R6 and R7), L2454 (the I21
  probe), L3859 (the select glow at 0.3), L2499 (what a
  refused undo answers), L2816 (JEV's `api_name`),
  L1486 (its Layer 2 half may never be able to fail
  under CDP).
- **D7. Unify the three member kinds after a tenant's
  data exists**: a document migration no entry holds.
  Recommendation: decide before the first pilot
  sign-in whether this item, or its collections-stay
  option, comes first.
- **D8. The membership profile before Processes and
  the Headless AI worker**: false in code today; say
  whether either should show the profile.
- **D9. American spelling.** No rule states it; the
  product's code spells American, and `eba5eb85e`
  spelled a legend "as the product spells color".
  Recommendation: state the rule, then apply L3275 to
  TODO.md and TEST-PLAN.md.
- **D10. Assigned workbox pool before Processes**:
  Processes says "Kept: … all-see-all", which the pool
  replaces; if the pool lands first, that clause is
  Processes' brainstorm to revise. No text changes now.
- **D11. KNOWN seams with no closing entry**: "A raw
  dump still has verbatim auth messages", the host
  login's ADMIN on `fa_owner`, PUBLIC's four superuser
  rights on Render, the verifier in Render's log, and
  Chrome's user-agent. Recommendation: an entry each,
  or a line in ARCHITECTURE.md that each is accepted.
- **D12. L3365's Partly rewrite** (per-file seeding has
  shipped; the 41-rehearsal remainder is the debt) is
  withheld, because the sqlite-backend branch edits
  that entry. Recommendation: apply it after that
  branch lands.

## Commit classes, in order

Each commit is one concern, with a one-line imperative
subject, and passes `./bin/test validate --syntax` on a
clean tree.

1. **Shape.** The opening (key, tiers, scales, `Rank:`
   line, placing a new entry, titles as names); the
   Critical functionality and Later work intros; the
   Close protocol's last step. The product path's intro
   changes in classes 2 and 3.
2. **Retire shipped numbers.** Remove the product
   intro's 0-items narrative and "Item 4 shipped"; close
   Sequencing L3985; re-point every shipped-number citer
   to its spec path or commit: TODO.md's own lines,
   `tests/fa-prefix.test.ts:5`,
   `tests/pg-fence.test.ts:1486` and `:1936`, and
   ARCHITECTURE.md:68. Edited `.ts` comments stay within
   78 characters.
3. **Name items by title.** Replace each `**N.**` with
   its bold title; re-point every open-number citer in
   TODO.md (Sequencing included),
   ARCHITECTURE.md:856-857, TEST-PLAN.md:5339 and
   :5628, and `web-app/app/workbox-next.ts:8`.
4. **Rewrites**, one commit per concern, as listed
   (voice; positional references; Partly trims; owner
   calls; L2845 with L2890's close; rotation's bold
   title).
5. **Sequencing fixes**, as listed, with L3982 and
   L3999 closed.
6. **Closes**: L3114, L3155, L3239, L3691; the twelve
   catalog members with their TEST-PLAN.md lines; the
   Partly and drifted members rewritten.
7. **The new entry**, appended to Later work.
8. **`Rank:` lines**, added to every entry with the
   values in the order lists and the companion. The four
   sqlite-backend entries gain only this line.
9. **Moves**, each pure (check:
   `diff <(git show HEAD~:TODO.md | sort) <(sort
   TODO.md)` prints nothing):
   a. the seven promotions into Critical functionality;
   b. Critical functionality into its final order;
   c. Later work into its final order;
   d. rotation into the product path, directly after
      Operable (D2);
   e. the product path into its final order (D1), last,
      so dropping it is dropping the branch's last
      commit. Refusing D2 is not a dropped commit:
      rotation then moves to Critical functionality,
      directly after L1014, in a pure move, and a
      content commit restores its first sentence.

At the squash, the branch keeps classes 1 to 8 as one
content commit, 9a to 9c as one move commit, and 9d and
9e each as its own, after the spec and plan; then
`./bin/test validate`.

## Left to the plan

- The exact replacement text of the opening, the
  intros, every rewrite, every Sequencing bullet, and
  every Partly or drifted catalog member, checked
  against the tree as it stands.
- The exact list of number citers, from the grep in
  Constraints 2, each read.
- The exact commit sequence and subjects, and each
  commit's own check.
- Nothing here is left for a coder to judge.

## The ledger

`todo-revision-ledger.md`, beside this spec, holds one
block per entry and Sequencing bullet (`L<line>`) with
its rank, verdict, action, destination and position,
Article and Abomination numbers, evidence, dependencies,
and the reconciled notes, then one block per catalog
member (`C<line>`). It was generated from the analysts'
rows, not typed, and records the analysis at
`13baae05b`.
