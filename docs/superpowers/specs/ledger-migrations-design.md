# Retire the marker; boot proves the ledger and its role

Branch and worktree `ledger-migrations`. TODO.md item
**0h**, rescoped by the operator's ruling of 2026-11-21:
wipe and reseed stays the only way a database is upgraded
for now, and the migration machinery moves to TODO.md's
`## Later work` "Table migrations" bullet. Designed on
master's `7257da0eb`; reconciled and executed after
rebasing onto item 0g's last commit, "Name every build
with FA_GIT_SHA", where items 0e, 0f, and 0g have
landed. Line numbers are as of the rebased head, the
commit "Replan 0h to the marker and boot's two gates";
trust the quoted text over the number.

The first design of this item — migrations held as
ledger documents, a full check with three callers, boot's
`/migrations/` comparison — is not lost: the
"Moved to Table migrations" section below carries it as
the text the plan lands in that bullet. Earlier commits
of this file hold the long form (last: "Settle migrate's
one transaction and owner jobs").

## Intent

`schema_marker` proves only that a seed once finished,
and it cannot tell an unwiped database from a correct
one. A master-era database — `message_pairs` and its
marker row — passes every boot gate today, because the
legacy check names `pairs`, `requests`, and `responses`
alone (`assertNoLegacyMessageTables`,
`server/postgres-gate.ts:80-97`), and the binary then
serves with no `fa_message_pairs` behind it. The seed
calls that database empty, and its marker INSERT meets
the old row's key and rolls back
(`api/backend-postgres.ts:236-239`).

With wipe and reseed the only upgrade, a database is
correct exactly when this build's seed made it. This item
makes boot and the seed say so from the ledger itself,
and makes boot refuse a login that would void item 0f's
fence. Three parts stay; each earns its place below.

Commandments most touched: I Reliability, II Security,
III Uniformity. Article: *We derive from the ledger* —
the marker is a cache of a truth the ledger's root row
already holds.

## Goals

1. **The legacy gate names the master era** (kept, part
   a). Boot and the seed refuse a database holding
   `message_pairs` or `schema_marker`, saying to wipe.
2. **Boot's privilege self-check** (kept, part b). Boot,
   as the serving login, refuses to serve if it can read
   a column item 0f fences, update, delete, or make
   temporary objects, naming each right.
3. **`schema_marker` retires** (kept, part c). Boot gates
   on the ledger's root row instead; the seed, the DDL,
   the fence, the backends, the probes, and the docs stop
   naming the marker.
4. **The TODO carries the moved design.** Item 0h's bullet
   is rewritten to this scope, "Table migrations" gains
   what moved, and `## Sequencing` and every bullet that
   cites 0h's machinery are corrected.

## Non-goals (moved to Table migrations)

- Migration documents beyond the existing
  `/migrations/0000-root`; no `0001-bootstrap`.
- `migrate` applying migrations.
- Boot's `/migrations/` head and digest comparison.
- The full check, the `check` verb, and its three
  callers (`seed`, `migrate`, `check`).
- The literal-digest test.
- Narrowing item 0f's insert policy to keep `/migrations/`
  the owner's (my call: it guards documents boot would
  trust; nothing reads `/migrations/` but the root gate,
  and the root's nil slot refuses any second genesis at
  `0000-root`, `api/ledger-root.ts`).
- The seed's `user-agent` (no migration document carries
  one now).

## Approaches

**A. Keep the marker, add the master-era names (rejected).**
The marker would stay a second, derived proof beside the
root, written by the same transaction — a cache of the
ledger's own truth, which the Article forbids, and one
more object item 0f must fence (it grants on it today).

**B. Gate on table existence (`to_regclass`) (rejected
for boot).** Sufficient, but it reads the catalog, not
the ledger; the root row is the ledger's own first fact
and is read the way every head is.

**C. Gate on the root row (chosen).** The seed lands the
root in its one transaction (`postSeedLanding`,
`api/ledger-seed.ts:330-361`), so the root exists exactly
when a seed committed. `fa_api` reads it with the columns
item 0f leaves it.

## Design

### Part (c) — is table existence a sufficient "seeded" proof?

Yes, for every production path, and so is the root row,
which this item reads:

- `serve` does no DDL (`server/boot.ts:1-3`); only the
  seed creates `fa_message_pairs` in production, and it
  does so in one transaction with the root and every data
  pair (`PostgresBackend.seedTransaction`,
  `api/backend-postgres.ts:224-241`). A throw rolls all
  of it back, so a failed seed leaves no table
  (`tests/pg-ledger-seed.test.ts` 'a landing whose last
  batch fails leaves neither table').
- The other creator is `ensureTable`
  (`api/backend-postgres.ts:243-265`), which runs the DDL
  and lands the root outside any seed. Its callers are
  the seed's scratch rehearsal on memory
  (`api/ledger-seed.ts:311`) and the Postgres tests — no
  product process calls it on Postgres. A database it
  builds is the harness's. It may also be unreadable to
  `fa_api` (42501 where 0f's grants have not run), which
  boot reports as a failure, never as "absent", so the
  root gate's tests seed first.
- The marker's one extra claim — "written last, so the
  whole seed landed" — is the transaction's claim, which
  the root and the table already inherit.

So the marker retires:

- `POSTGRES_SCHEMA_MARKER_TABLE` leaves the DDL
  (`api/schema-postgres.ts:48-51`, `:281`, `:293`).
- `seedTransaction` stops inserting it
  (`api/backend-postgres.ts:236-239`).
- Item 0f's fence statements that name `schema_marker`
  leave in the same commit as the table: the revoke in
  `POSTGRES_FENCE`, `REVOKE ALL ON fa_message_pairs,
  fa_pii_deletes, schema_marker FROM PUBLIC, fa_api;`
  (`api/schema-postgres.ts:435`), loses the name, and
  `GRANT SELECT ON schema_marker TO fa_api;` (`:444`) goes.
- Boot's gate: `hasSchemaMarker`, `assertSchemaMarker`,
  `MISSING_MARKER` (`server/postgres-gate.ts:19-20`,
  `:52-78`, `:101`; boot's imports and re-exports
  `server/boot.ts:16-53`, its gate calls `:128-130`)
  give way to `assertLedgerRoot`: one read, as the serving
  login, of the root at `('/migrations/', '0000-root')`
  with the nil id; 42P01 (undefined table) reads as
  absent, the one error caught. Absent refuses with
  `LEDGER_ROOT_ABSENT = 'ledger root absent; seed with
  ./bin/postgres-seed'`, allowlisted in
  `bootErrorMessage`.
- `StorageBackend`'s lifecycle: Postgres's `hasSchema`
  answers by table existence, as memory's does
  (`api/backend-memory.ts:264-266`), and its
  `postSchemaCreation` runs `ensureTable`, as memory's does
  (`api/backend-memory.ts:282-284`). Postgres's today are
  `api/backend-postgres.ts:306-332`. One way, two backends
  (III).
- `tests/fa-prefix.test.ts` (item 0e) drops its
  `schema_marker` exception in the commit that removes
  the table: `// Item 0h retires schema_marker; public is
  Postgres's.` and `const CREATED_NOT_OURS =
  ['schema_marker', 'public'];` (`:721-722`).
- The probes drop it
  (`measurements/probes/seed/landing.ts:152`,
  `measurements/probes/membership-gin/seed.sql:47`).
- Pins flip or go (Close protocol): `tests/pg-boot.test.ts`
  (:113, :189, :204, :216, :238), `tests/pg-seed.test.ts`
  (:11, :390), `tests/backend-postgres.test.ts` (:250,
  :452, and its seed-order count), `tests/pg-fence.test.ts`
  (:1542, :1578), and `tests/pg-ledger-seed.test.ts` (the
  `tablesPresent` helper :100-120, :175, :251, and the lone
  marker pin :433). `tests/schema-lifecycle.test.ts` pins
  no marker.
- Comments and docs: `server/boot.ts:1-3`,
  `api/ledger-seed.ts:326-329`, `api/db.ts:264-266` and
  `:277-279`; SCHEMA.md decision 7 (:67-70), `:218`, and
  the seed account (`:248`); ARCHITECTURE.md `:48-50`,
  `:122`, `:131`, and `:158`; AGENTS.md `:500`.

Order matters: the marker leaves the DDL before part (a)
names it legacy, or the seed's own database would be
refused.

### Part (a) — the legacy gate names the master era

It earns its place: with the root gate alone, a
master-era database is refused at boot as "seed", and the
seed then lands `fa_message_pairs` beside the stale
`message_pairs` and succeeds — a database that serves
with dead tables beside it, the opposite of item 0i's
wipe. `assertNoLegacyMessageTables` adds `message_pairs`
and `schema_marker` to `pairs`, `requests`, `responses`.
Boot and the seed already call it (`server/boot.ts:129`,
`server/postgres-seed.ts:119`), so both refuse with
`legacy message tables present; wipe with
./bin/postgres-wipe`. A database a pre-0h ledger binary
seeded (root and marker both) is refused the same way,
which is item 0i's instruction for it.

Boot's order: `assertUtf8`, the legacy gate, the root
gate, the privilege self-check, listen. The legacy gate
runs first so a master-era database hears "wipe", never
"seed".

This is the oracle's first red: today a master-era
database passes boot.

### Part (b) — boot's privilege self-check

It earns its place (II): item 0f's fence binds the role
that queries, and a table's owner is exempt from its
policies, so a deployment that hands `serve` an owner
login voids the whole fence silently — the server reads
every request and secret and nothing says so. One
statement at boot finds it.

Through the privilege functions, which answer with
catalog reads revoked (measured, TODO 0f), boot asks what
the serving login holds and refuses if it can:

- `SELECT` any column item 0f fences — seven:
  `request`, `request_salt`, `request_secrets`,
  `request_secrets_hash`, `response_secrets`,
  `response_secrets_hash`, `pair_hash`, held as one
  constant, `FENCED_PAIR_COLUMNS`, beside
  `VISIBLE_PAIR_COLUMNS` in `api/db.ts` and in table order
  (`has_column_privilege`); 0f holds no such constant, and
  the bullet named four, but the self-check mirrors the
  fence (III);
- `UPDATE` any column (`has_any_column_privilege`);
- `DELETE` (`has_table_privilege`);
- create temporary objects
  (`has_database_privilege(current_database(),
  'TEMPORARY')`).

It names each right held, in one refusal allowlisted by
prefix in `bootErrorMessage` (`serving login holds `),
as `missing required env ` is: the text names rights and
columns, never a URL or a secret. It never checks the
four superuser revokes, which the owner cannot make.

## Oracle

Red first, in this order:

1. A Postgres test builds a master-era schema —
   `message_pairs` and a `schema_marker` row — and boot
   serves it today. After the root gate it is refused;
   after part (a) the refusal says to wipe, and the seed
   refuses it the same way.
2. A seed leaves no `schema_marker` table, and boot
   serves it as a member of `fa_api`.
3. Boot as a member of `fa_owner` is refused, naming
   its rights; as a member of `fa_api` it serves.

## Depends on

Reconciled at the commit "Replan 0h to the marker and
boot's two gates" (Task 0): each item below holds, with
the names and locations written here.

**Item 0e (`fa-prefix`, committed)** — its bullet's
"`schema_marker`, which item 0h retires" stays true.

- E1. Boot reads `FA_POSTGRES_API_URL` and the seed
  `FA_POSTGRES_OWNER_URL` (`server/boot.ts:68`,
  `server/postgres-seed.ts:107`).
- E2. 0e leaves `schema_marker` for this item; its oracle
  `tests/fa-prefix.test.ts` excepts it until this item
  removes the table (the text quoted above).
- E3. Test schemas are `fa_test_…`; compose's superuser
  is `fa_root`, its database `fa_ledger`
  (`compose-host-init.sql`).

**Item 0f (`ledger-fence`)**

- F1. `serve` runs as a member of `fa_api`; owner verbs
  as a member of `fa_owner`. The Postgres harness logs in
  as either: `OWNER_URL` and `API_URL`
  (`tests/fixtures/postgres-logins.ts`), read from
  `FA_POSTGRES_OWNER_URL` and `FA_POSTGRES_API_URL`. Each
  test's schema already grants `fa_api` USAGE
  (`createOwnerSchema`), so no new harness grant.
- F2. 0f's fence names `schema_marker` in two statements
  of `POSTGRES_FENCE` (`api/schema-postgres.ts:435`,
  `:444`, quoted above); this item removes them with the
  table.
- F3. `fa_api` may `SELECT` `id`, `path`, and `name`, so
  the root gate's read passes its column fence; its
  select policy leaves `/migrations/0000-root` visible.
  Holds, and 0f's pin already exists: 'oracle: api reads
  the root row' and 'pii: api reads the root row after a
  pii DELETE' (`tests/pg-fence.test.ts:1363`, `:1814`).
- F4. 0f fences seven columns from `fa_api` (above), and
  `fa_api` holds no `UPDATE`, `DELETE`, or `TEMPORARY`.
  Its only constant is the readable twelve,
  `VISIBLE_PAIR_COLUMNS` (`api/db.ts:115`); the fenced
  seven are a test-local list in `tests/pg-fence.test.ts`.
- F5. The privilege functions answer `fa_api` with
  catalog reads revoked, under `fetch_types: false`
  (`api/postgres-client.ts:117`).

**Item 0g (`fa-git-sha`)**

- G1. Nothing. With no migration document, this item
  stamps no `user-agent`. After 0g, `resolveBuild(read,
  argv, commit?)` returns the `RunningCommit` that
  `boot(read, staticRoot, build)` takes, and every
  `serve` refusal, this item's included, is written with
  the build's `gitSha`. `bootErrorMessage` allowlists
  `missing required env ` and `FA_PORT ` by prefix; this
  item adds `serving login holds `.

## What 0f, 0g, and 0i must change

- **0i** (`ledger-wipe-reseed`): drop the `check` job;
  expect `/migrations/0000-root` alone (no
  `0001-bootstrap`); a database a pre-0h ledger binary
  seeded is refused by boot and seed as legacy, so it
  takes the wipe like every other.
- **0f** (`ledger-fence`), landed: it built no `migrate`
  verb and folded role creation into the seed (AGENTS.md
  `:492`: "there is no `migrate`"), so nothing there to
  drop. Its fence still names `schema_marker` until this
  item removes those two lines. The insert-policy
  narrowing and the root's verification, which the fence
  spec leaves to "item 0h", move to "Table migrations"
  and to item 6, which builds the full check (Open
  item 1).
- **0g** (`fa-git-sha`), landed: `userAgentOf`
  (`shared/user-agent.ts:5`) exists and the client's
  `user-agent` is unchanged; no text of 0h's survives in
  code. The `user-agent` that "item 0h sends" moves to
  "Table migrations".

## Moved to Table migrations

The plan's TODO task lands this, condensed to the
bullet's voice, in `## Later work`'s "Table migrations"
bullet (TODO.md:2368-2372), replacing its "Item 0h builds the
pieces" sentence:

> Activates with the first change after a tenant's data
> exists. Each migration is a document in `/migrations/`
> like any other — canonical form, hash tree, succession
> index, head read — named for what it does behind a
> four-digit order after `0000-root`
> (`api/ledger-root.ts`), starting with
> `0001-bootstrap`, the whole definition. A migration is
> a name and an ordered list of steps, and one runner
> both executes the steps and forms the receipt (the
> steps' texts joined as `POSTGRES_SCHEMA` joins), so the
> receipt cannot drift from what ran; seed and
> `ensureTable` run every step through it. The request
> is a genesis PUT `fa_owner` writes — the nil latch,
> `if-none-match: *`, `content-type: application/sql`
> (RFC 6922), `user-agent: fusion-angle/<sha>` (item 0g's
> `userAgentOf`) — with the receipt as body; the
> response is the root's 201 shape with `sha256` hex of
> the receipt (the root's is the digest of zero bytes).
> Nothing executes SQL read from the ledger. The seed
> runs every migration's steps, its data, the full
> check, then each genesis, in one transaction;
> `migrate` applies the missing suffix of the binary's
> list in one owner transaction checked against the
> binary's final definition (identical to
> per-migration transactions when one behind;
> per-migration expected definitions are the later
> option), refuses a gap, an unknown head, a changed
> digest, or a missing bootstrap, and treats any
> outcome but `land` — 23505 or `stale` — as a refusal:
> the loser exits 1, a rerun exits 0. Item 0f's insert
> policy narrows so `fa_api` cannot insert at
> `/migrations/`. Boot compares the `/migrations/`
> heads' names and digests with the binary's, refusing
> on any difference. The full check — one owner read,
> three callers (`seed`, `migrate`, and a `check` verb
> that exits nonzero on drift) — compares the live
> catalog (columns, constraint, index, function, and
> view definitions, row policies, `fa_` product roles
> that cannot log in, ACLs entry by entry through
> `aclexplode` minus owner entries and grantors, with
> the schema name normalized and `search_path` pinned
> per owner transaction) with an expected literal beside
> the DDL; walks every successor for a missing
> predecessor or a stamp not later than it; and
> recomputes every leaf and `pair_hash`. Drift rides one
> error, `ledger drift: …`. A memory test pins each
> landed migration's digest as a literal. The expected
> text is Postgres's normalized output, version
> sensitive: compose runs 18.7, Render 18.4. The
> long-form design is in the history of
> `docs/superpowers/specs/ledger-migrations-design.md`,
> at the commit "Settle migrate's one transaction and
> owner jobs".

Item 6's restore drill verifies with that full check
today (TODO.md:258, "item 0h's full check passing
afterward"; also :1296). It moves with the check; see
"Open for the operator".

## Open for the operator

1. **Item 6's drill loses its verifier (settled).** Item 6 says its
   restore drill passes "item 0h's full check"; the
   ruling moves the check to "Table migrations", which
   waits on a trigger after item 6. Settled by the
   operator's ruling: no `check` verb in this release, and
   item 6 builds the full check itself (definition,
   succession, digests — no migration documents), which
   "Table migrations" reuses as one of its callers. The
   plan's TODO task writes item 6 and `## Sequencing` that
   way.
