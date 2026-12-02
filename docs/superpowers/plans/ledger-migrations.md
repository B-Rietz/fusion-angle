# Retire the Marker; Boot Proves the Ledger Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use
> superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan
> task-by-task. Steps use checkbox (`- [ ]`) syntax for
> tracking.

**Goal:** `schema_marker` retires. Boot gates on the
ledger's root row instead, and the legacy gate names
`message_pairs` and `schema_marker`. Boot also refuses a
serving login that holds a right item 0f fences. TODO.md
carries the migration machinery under "Table migrations".

**Architecture:** Boot's gates become one exported
function, `assertBootable(sql)` in
`server/postgres-gate.ts`. It runs UTF-8, then legacy,
then root, then privileges, and `boot` calls it before
listening. The root gate reads
`('/migrations/', '0000-root')` with the nil id. 42P01 is
the one error it catches, and it reads as absent. The
marker leaves the DDL, the seed, 0f's fence, the
backends, and the probes in the same commit. Only after
that does the legacy gate name it, so the seed's own
database is never refused. Postgres's `hasSchema` answers
by table existence, as memory's does.

**Tech Stack:** Deno 2.9.8, TypeScript (strict,
noUncheckedIndexedAccess, erasableSyntaxOnly),
npm:postgres 4.1.1 against `postgres:18.7` (compose).

**Spec:** `docs/superpowers/specs/ledger-migrations-design.md`.
Read it fully before any task. Line numbers below are as
of `67bf886be`; trust the quoted text over the number. The
plan executes after this branch is rebased onto item 0g's
branch, which carries 0e and 0f, so code and TODO.md
lines will have moved. A sibling symbol marked "(per F2)"
and the like is the spec's `## Depends on` assumption.
Task 0 verifies each one before any code.

## Questions

1. **Rewrite or remove the 0h bullet?** The close
   protocol (TODO.md `## Close protocol`) removes a
   shipped item's bullet. The brief asks Task 6 to
   rewrite 0h's bullet to this scope. **Proposed:**
   rewrite it, as the brief asks, because the chain
   0e–0i ships in one deploy at 0i. **Settled:** rewrite,
   per the operator's ruling; the master removes the
   bullet under the close protocol when it closes 0h.
2. **Comments move with their code.** The brief puts
   the marker comments in Task 5. The comments at
   `api/db.ts:245-247`, `:258-260`,
   `api/ledger-seed.ts:326-329`, and `server/boot.ts:1-3`
   become false in the commit that changes the code
   they describe. **Proposed:** each changes in that
   commit (Tasks 1 and 2). Task 5 keeps SCHEMA.md and
   ARCHITECTURE.md. AGENTS.md names no marker, so it is
   unchanged. **Settled:** as proposed.

## Global Constraints

- Before every `deno`, `./test`, or `./deploy` command:
  `export DENO_DIR="$TMPDIR/deno-dir"`.
- Each commit passes `./test validate --syntax` (prints
  nothing on success; check `echo exit=$?` is `exit=0`).
  The squashed branch passes `./test validate`.
- Postgres tests are `tests/pg-*.test.ts` and
  `tests/schema-lifecycle.test.ts`, listed explicitly in
  `bin/test-postgres`. `./test postgres` runs them; it
  needs Docker and 127.0.0.1:5432 free. The memory
  suite's glob `tests/*.test.ts` loads them too, so
  every live section skips itself when its URL is unset.
  This plan adds no test file.
- One memory test file runs with `./test`'s flags and
  preloads. Set `ONE` in the same Bash call that uses it:

```bash
export DENO_DIR="$TMPDIR/deno-dir"
ONE="env TZ=UTC JWT_HMAC_SIGNING_KEY=test-hmac-signing-key
 deno test --frozen --no-check --sanitize-ops
 --sanitize-resources --allow-all
 --preload ./tests/hmac-test-key.ts
 --preload ./tests/local-storage-stub.ts
 --preload ./tests/session-storage-stub.ts
 --preload ./tests/worker-name-prefix.ts"
$ONE tests/pg-boot.test.ts
```

  Use the signing-key name `./test`'s `run_memory`
  exports after the rebase (0e renames it
  `FA_JWT_HMAC_SIGNING_KEY`).
- Code and scripts keep a 78-char max line (not `.md`),
  with 4-space indent.
- Prose says "operator", never bare "admin". `grant`
  is a verb; the noun appears only as Postgres `GRANT`.
- Validate at the gate, never downstream (Sin of
  Internal Defense). Type every `sql.query<…>` row; no
  untyped `any` from the driver.
- `noUncheckedIndexedAccess` is on.
- Never log `FA_POSTGRES_URL` or a secret. Boot refusals
  pass `bootErrorMessage`'s allowlist, either by exact
  string or by the one new prefix.
- 42P01 is the only error the root gate catches.
  Nothing else catches to continue (Sin of Swallowed
  Failures).
- Build only what the spec names (Sin of Unbidden Helper
  Code). No migration document, no full check, no
  `check` verb, and no insert-policy change: those
  moved to "Table migrations".
- Commandments most touched: I Reliability, II Security,
  III Uniformity. Article: *We derive from the ledger*.
- Commits: one concern, one present-tense imperative
  subject of about 50 chars, written
  `git commit -m "<subject>" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"`.
  No other body. Never move a file and change it in one
  commit. Never create a worktree. Never run
  `./deploy --render`.
- Close protocol: a pin that flips red is fixed to the
  new truth or deleted, never weakened.

## Review Focus

1. **A pre-0h ledger database**, with the root row and a
   `schema_marker`, is refused as legacy ("wipe"),
   never served. Task 3 pins it.
2. **A fresh seed passes the legacy gate.** This holds
   only if the marker left the DDL first. Task 3 pins
   it.
3. **A table with no root row** (dropped by hand, or a
   foreign `fa_message_pairs`) refuses as "seed". It
   must not throw a column or type error. Task 1 pins
   a seeded table whose root the owner deleted.
4. **The owner login as `serve`** is refused, and the
   refusal names every right it holds. The message
   carries no URL. Task 4 pins it.
5. **A legacy database the serving login cannot see.**
   The legacy gate's `to_regclass` needs USAGE on the
   schema. Production's `public` grants it: PUBLIC by
   default, then `fa_api` through 0f's fence. The test
   harness must grant it on its per-file schema, so the
   test is not green for the wrong reason. Task 1's
   harness does this.

## File Map

| File | Change | Task |
|---|---|---|
| `server/postgres-gate.ts` | `assertLedgerRoot`, `assertBootable`; marker gate leaves (1); legacy names (3); privilege gate, prefix (4) | 1, 3, 4 |
| `server/boot.ts` | calls `assertBootable`; re-exports; header comment | 1 |
| `api/schema-postgres.ts` | marker table leaves; 0f's fence marker lines leave | 2 |
| `api/backend-postgres.ts` | seed INSERT leaves; `hasSchema`, `postSchemaCreation` | 2 |
| `api/db.ts`, `api/ledger-seed.ts` | comments | 2 |
| `measurements/probes/seed/landing.ts`, `measurements/probes/membership-gin/seed.sql` | marker leaves | 2 |
| `tests/pg-boot.test.ts` | marker pins flip; live gate tests | 1, 3, 4 |
| `tests/pg-seed.test.ts`, `tests/pg-ledger-seed.test.ts`, `tests/backend-postgres.test.ts`, `tests/fa-prefix.test.ts` | pins flip | 1, 2 |
| SCHEMA.md, ARCHITECTURE.md | marker leaves | 5 |
| TODO.md | 0h rescoped; moved design; Sequencing | 6 |

---

### Task 0: Reconcile with the rebased base (spec amendment only)

**Files:**
- Modify: `docs/superpowers/specs/ledger-migrations-design.md`
- Modify: this plan, where a recorded name differs

No code. Each later task names sibling symbols as the
spec's `## Depends on` states them. This task makes each
name true.

- [ ] **Step 1: Confirm the base.** Run
  `git log --oneline master..HEAD`. Expected: 0e's, 0f's,
  and 0g's commits, then this branch's spec commits up
  to `67bf886be`, rebased. If any is absent, stop and
  report.
- [ ] **Step 2: Check each Depends-on item against the
  code.** Record "holds", or the real name and shape:
  - E1: `grep -rn "FA_POSTGRES_URL" server/`. Expect boot
    and the seed.
  - E2: `tests/fa-prefix.test.ts` excepts
    `schema_marker`. Record the exception's exact text.
  - E3: test schemas are `fa_test_…`; compose's
    superuser is `fa_root`, and its database
    `fa_ledger`.
  - F1: the Postgres tests' login variables (0f's spec
    names `FA_POSTGRES_OWNER_URL` and
    `FA_POSTGRES_API_URL`). Also record how a test's
    per-file schema gives `fa_api` USAGE (Review
    Focus 5).
  - F2: every statement in 0f's fence (`POSTGRES_FENCE`,
    run by `postFence`) that names `schema_marker`.
    Record each one's exact text and index.
  - F3: `fa_api` may SELECT `id`, `path`, and `name`, and
    0f's select policy leaves the root visible.
  - F4: the seven fenced columns. If 0f holds them, or
    the twelve readable columns, as a constant, record
    its name and module. Task 4 reuses it. Also confirm
    that `fa_api` holds no UPDATE, DELETE, or TEMPORARY.
  - F5: `fetch_types: false` in
    `api/postgres-client.ts`.
  - Record `boot`'s and serve `main`'s signatures after
    0g.
  - Record `safeErrorMessage`'s prefix list after 0e,
    which may have renamed `PORT ` to `FA_PORT `.
  - Record whether TODO.md still holds the 0e, 0f, and
    0g bullets after their closes, and the lines Task 6
    quotes.
  - Confirm `tests/schema-lifecycle.test.ts` pins no
    marker. At `67bf886be` it reads only memory's
    `hasSchema`, which is why the spec lists it.
- [ ] **Step 3: Amend the spec** where a name or shape
  differs: the Depends-on item, and every Design line
  that quotes it. Write the operator's answers to
  Questions 1 and 2, or the plan's proposals, into the
  spec.
- [ ] **Step 4: Commit**

```bash
git add docs/superpowers/specs/ledger-migrations-design.md \
    docs/superpowers/plans/ledger-migrations.md
git commit -m "Reconcile the marker spec with 0e to 0g" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 1: Boot gates on the ledger root

**Files:**
- Modify: `server/postgres-gate.ts`
- Modify: `server/boot.ts` (`:1-3` comment, `:16-46`
  re-exports, `:106-109` gates)
- Test: `tests/pg-boot.test.ts`; flip
  `tests/pg-seed.test.ts:11, :385` and
  `tests/pg-ledger-seed.test.ts:6, :177, :250`

**Interfaces:**
- Produces, in `server/postgres-gate.ts`:

```ts
export const LEDGER_ROOT_ABSENT =
    'ledger root absent; seed with ./bin/postgres-seed';
// The root at ('/migrations/', '0000-root') with the nil
// id; 42P01 reads as absent.
export function assertLedgerRoot(
    sql: SqlClient,
): Promise<void>;
// Boot's gates in order: UTF-8, legacy, root (Task 4
// adds privileges). Boot calls this and nothing else
// before listening.
export function assertBootable(
    sql: SqlClient,
): Promise<void>;
```

  `LEDGER_ROOT_ABSENT` replaces `MISSING_MARKER` in
  `SAFE_BOOT_MESSAGES`. `hasSchemaMarker`,
  `assertSchemaMarker`, and `MISSING_MARKER` leave, and
  so do boot's re-exports of them. Boot re-exports
  `LEDGER_ROOT_ABSENT`, `assertLedgerRoot`, and
  `assertBootable` in their place.

- [ ] **Step 1: Write the live harness and the oracle
  test.** In `tests/pg-boot.test.ts`'s live section,
  follow `tests/pg-ledger-seed.test.ts:42-132`:
  - `schemaName()` with the suffix `_boot`,
    `quoteIdent`, and `urlWithSearchPath`;
  - an `owner` and an `api` client on that search path,
    from 0f's two URLs (per F1);
  - `emptySchema()`: drop and create the schema as the
    owner, then let `fa_api` use it the way Task 0
    recorded (Review Focus 5);
  - `beforeAll` runs `SELECT 1` on both clients;
    `afterAll` drops the schema and ends both.

  Gate the section on the owner URL, as the file gates
  on its URL today. Add:

```ts
Deno.test('boot refuses a master-era database', async () => {
    await emptySchema();
    await owner.unsafe(
        'CREATE TABLE message_pairs (id integer);'
        + ' CREATE TABLE schema_marker ('
        + ' "only" boolean PRIMARY KEY CHECK ("only"));'
        + ' INSERT INTO schema_marker VALUES (true);'
        + ' GRANT SELECT ON schema_marker TO fa_api;',
    );
    const error = await assertRejects(
        () => assertBootable(api),
    ) as Error;
    assertStrictEquals(error.message, LEDGER_ROOT_ABSENT);
});

Deno.test('boot refuses a table with no root', async () => {
    await emptySchema();
    await seedPostgres(owner, ownerAdapter, 'bootstrap', {
        hashPassword: testHashPassword,
        write: () => {},
    });
    await owner.unsafe(
        "DELETE FROM fa_message_pairs"
        + " WHERE path = '/migrations/'",
    );
    const error = await assertRejects(
        () => assertBootable(api),
    ) as Error;
    assertStrictEquals(error.message, LEDGER_ROOT_ABSENT);
});

Deno.test('boot serves a fresh seed', async () => {
    await emptySchema();
    await seedPostgres(owner, ownerAdapter, 'bootstrap', {
        hashPassword: testHashPassword,
        write: () => {},
    });
    await assertBootable(api);
});
```

  The SELECT grant on the marker mirrors a database
  that 0f's fence has already run on. The no-root test
  seeds rather than calling `ensureTable`, so 0f's fence
  has given `fa_api` its SELECT and the read reaches the
  table: a refused SELECT (42501) is not "absent".
- [ ] **Step 2: Extract today's gates, and watch the
  oracle fail.** Add `assertBootable` with today's
  sequence: `assertUtf8`, `assertNoLegacyMessageTables`,
  `assertSchemaMarker`. Make `boot` call it at
  `:106-109`. Run `./test postgres`. Expected: `boot
  refuses a master-era database` fails with "Expected
  function to throw", because boot serves the master era
  today.
- [ ] **Step 3: Flip the unit pins to the root gate.**
  In `tests/pg-boot.test.ts`, change the marker pins:
  - `:90` becomes `'assertLedgerRoot reads the root
    row'`. `fakeClient([])` rejects with
    `LEDGER_ROOT_ABSENT`; `fakeClient([{ id: NIL }])`
    resolves; the text matches `/0000-root/`.
  - `:166` becomes `'assertLedgerRoot treats 42P01 as
    absent'`. It rejects with `LEDGER_ROOT_ABSENT`.
  - Fold `:181` and `:193` into one pin: the constant's
    value is `'ledger root absent; seed with
    ./bin/postgres-seed'`.
  - `'bootErrorMessage never echoes a URL'` passes
    `LEDGER_ROOT_ABSENT` where it passed
    `MISSING_MARKER`.

  Add a source-order pin: in `server/boot.ts`,
  `assertBootable(` appears before `listenHttp(`. In
  `tests/pg-seed.test.ts:385` and
  `tests/pg-ledger-seed.test.ts:177, :250`, replace
  `assertStrictEquals(await hasSchemaMarker(sql), true)`
  with `await assertLedgerRoot(sql)`, and fix their
  imports.
- [ ] **Step 4: Replace the marker gate with the root
  gate.** Implement `assertLedgerRoot`:

```sql
SELECT id FROM fa_message_pairs
WHERE path = '/migrations/'
  AND name = '0000-root'
  AND id = '00000000-0000-0000-0000-000000000000'::uuid
LIMIT 1
```

  - Catch `isUndefinedTable` only, as `hasSchemaMarker`
    did. No row, or 42P01, throws
    `Error(LEDGER_ROOT_ABSENT)`.
  - In `assertBootable`, `assertLedgerRoot` replaces
    `assertSchemaMarker`.
  - Delete the three marker symbols and update
    `SAFE_BOOT_MESSAGES`.
  - Rewrite boot's header comment (`:1-3`) as `Fail-fast
    boot. Argv → env → pool → UTF8 → legacy → ledger root
    → listen. No DDL; seed with ./bin/postgres-seed.`
    Wrap it at 78 chars.
- [ ] **Step 5: Run and watch them pass.** Run
  `./test`, `./test postgres`, and
  `./test validate --syntax; echo exit=$?`.
- [ ] **Step 6: Commit**

```bash
git add server/ tests/pg-boot.test.ts tests/pg-seed.test.ts \
    tests/pg-ledger-seed.test.ts
git commit -m "Gate boot on the ledger root, not the marker" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 2: Retire the `schema_marker` table (two commits)

**Files:**
- Modify: `api/schema-postgres.ts` (`:46-49`, `:279`,
  `:291`; 0f's fence lines per F2)
- Modify: `api/backend-postgres.ts` (`:130-133` INSERT;
  `hasSchema` `:196-209`; `postSchemaCreation`
  `:211-221`)
- Modify: `api/db.ts` (`:245-247`, `:258-260`
  comments), `api/ledger-seed.ts` (`:326-329` comment)
- Modify: `tests/fa-prefix.test.ts` (the exception, E2)
- Test: `tests/backend-postgres.test.ts:224`,
  `tests/pg-ledger-seed.test.ts`, `tests/pg-boot.test.ts`
- Commit B: `measurements/probes/seed/landing.ts:151-152`,
  `measurements/probes/membership-gin/seed.sql:47-49`

**Interfaces:**
- Produces: Postgres `hasSchema()` answers
  `SELECT to_regclass('fa_message_pairs') IS NOT NULL
  AS present`. Postgres `postSchemaCreation()` is
  `await this.ensureTable()`, wrapped in
  `mapPostgresError` as today. Both match memory
  (`api/db.ts:256-260`, `api/backend-memory.ts:282`).

The marker must leave the DDL before Task 3 names it
legacy. Otherwise the seed's own database is refused.

- [ ] **Step 1: Write the failing tests.**
  - Oracle 2, in `tests/pg-boot.test.ts`'s `'boot serves
    a fresh seed'`: after the seed, also assert
    `to_regclass('schema_marker')` is null.
  - `tests/backend-postgres.test.ts:224` becomes
    `'hasSchema is table existence'`. With fake rows
    `[{ present: false }]` it answers `false`; with
    `[{ present: true }]` it answers `true`. The call's
    text matches `/to_regclass\('fa_message_pairs'\)/`.
  - `'postSchemaCreation runs ensureTable'` (same file):
    with a fake whose `to_regclass` row is present, the
    first call's text matches `/to_regclass/`, and no
    INSERT runs.
- [ ] **Step 2: Run and watch them fail.** Run
  `$ONE tests/backend-postgres.test.ts`, then
  `./test postgres`.
- [ ] **Step 3: Remove the table everywhere it is
  written.**
  - Delete `POSTGRES_SCHEMA_MARKER_TABLE` and its two
    uses in `POSTGRES_SCHEMA_STATEMENTS` and
    `POSTGRES_SCHEMA`.
  - Delete the seed's INSERT at
    `api/backend-postgres.ts:130-133`.
  - Delete 0f's fence statements that name
    `schema_marker` (Task 0's list, per F2). If one
    statement names the marker beside other objects,
    remove only the marker from it.
  - Implement `hasSchema` and `postSchemaCreation` as
    above.
  - In `tests/fa-prefix.test.ts`, delete the
    `schema_marker` exception.
  - Rewrite the comments:
    - `api/db.ts:245-247`: "The seed's one transaction:
      the schema, then `fn`. A throw rolls back both, so
      a failed seed leaves no table."
    - `api/db.ts:258-260`: "Schema lifecycle — both
      backends signal 'schema exists' by table
      existence."
    - `api/ledger-seed.ts:326-329`: "One transaction
      beneath the adapter: the schema, then the root and
      every batch by depth. Every row must land on its
      rehearsed predecessor, or nothing exists
      afterwards, not even the table."
- [ ] **Step 4: Flip the pins the removal turns red.**
  In `tests/pg-ledger-seed.test.ts`:
  - `tablesPresent()` (`:100-120`) reads only
    `fa_message_pairs` and returns a boolean. Each
    `{ pairs, marker }` expectation (`:137`, `:162`,
    `:192`, `:246`, `:272`) becomes the `pairs` value
    alone.
  - Rename `'a seed transaction commits schema, rows,
    marker'` (`:162`) to `'a seed transaction commits
    schema and rows'`, and `'a landed seed has its root
    and its marker'` (`:241`) to `'a landed seed has its
    root'`.
  - Delete `'a lone schema_marker fails the seed,
    creating nothing'` (`:444`). The seed no longer
    creates the marker, so that behavior is gone. Task
    3's legacy gate covers a lone marker.

  Confirm `tests/schema-lifecycle.test.ts` passes
  unchanged (Task 0).
- [ ] **Step 5: Run and watch them pass.** Run
  `./test`, `./test postgres`, and
  `./test validate --syntax; echo exit=$?`. Then run
  `grep -rn "schema_marker\|SCHEMA_MARKER" api server
  tests`. Expected: only the test fixtures in
  `tests/pg-boot.test.ts` that build a master-era
  schema.
- [ ] **Step 6: Commit A**

```bash
git add api/ tests/
git commit -m "Drop the schema_marker table" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

- [ ] **Step 7: Commit B, the probes.**
  - Delete the INSERT at
    `measurements/probes/seed/landing.ts:151-152`.
    `POSTGRES_SCHEMA` no longer creates the table.
  - Delete the `CREATE TABLE IF NOT EXISTS
    schema_marker` block at
    `measurements/probes/membership-gin/seed.sql:47-49`.
  - Run
    `deno check --frozen measurements/probes/seed/landing.ts`.
    Expected: exit 0.

```bash
git add measurements/probes/
git commit -m "Drop schema_marker from the probes" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 3: The legacy gate names the master era

**Files:**
- Modify: `server/postgres-gate.ts`
  (`assertNoLegacyMessageTables` `:75-92`)
- Test: `tests/pg-boot.test.ts`

**Interfaces:**
- Produces: the legacy names become `'pairs'`,
  `'requests'`, `'responses'`, `'message_pairs'`, and
  `'schema_marker'`. `LEGACY_MESSAGE_TABLES` is
  unchanged. `assertBootable` already runs the legacy
  gate before the root gate (Task 1).

- [ ] **Step 1: Write the failing tests** in
  `tests/pg-boot.test.ts`'s live section:
  - Flip `'boot refuses a master-era database'` to the
    new truth: it rejects with `LEGACY_MESSAGE_TABLES`.
  - `'the seed refuses a master-era database'`: on the
    same schema, `assertNoLegacyMessageTables(owner)`
    rejects with `LEGACY_MESSAGE_TABLES`. The seed calls
    it before `seedPostgres`, and
    `tests/pg-seed.test.ts`'s source-order pin holds
    that.
  - `'a pre-0h ledger database is legacy'` (Review
    Focus 1): `emptySchema()`, `ensureTable()`, then
    `CREATE TABLE schema_marker ("only" boolean PRIMARY
    KEY CHECK ("only"))`. `assertBootable(api)` rejects
    with `LEGACY_MESSAGE_TABLES`.
  - `'a fresh seed passes the legacy gate'` (Review
    Focus 2): after a seed,
    `assertNoLegacyMessageTables(api)` resolves.
- [ ] **Step 2: Run and watch them fail.** Run
  `./test postgres`. Expected: the first three fail. The
  master era hears `LEDGER_ROOT_ABSENT`, and the others
  resolve.
- [ ] **Step 3: Implement.** Add the two names to the
  tuple.
- [ ] **Step 4: Run and watch them pass.** Run
  `./test postgres` and
  `./test validate --syntax; echo exit=$?`.
- [ ] **Step 5: Commit**

```bash
git add server/postgres-gate.ts tests/pg-boot.test.ts
git commit -m "Refuse the master-era message tables" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 4: Boot refuses rights it must not hold

**Files:**
- Modify: `server/postgres-gate.ts`
- Modify: `api/schema-postgres.ts`, only if 0f has no
  fenced-columns constant (per F4)
- Test: `tests/pg-boot.test.ts`

**Interfaces:**
- Produces:

```ts
// 0f's constant if it has one (Task 0); otherwise
// beside 0f's fence in api/schema-postgres.ts.
export const FENCED_COLUMNS = [
    'request', 'request_salt', 'request_secrets',
    'response_secrets', 'request_secrets_hash',
    'response_secrets_hash', 'pair_hash',
] as const;
// server/postgres-gate.ts
export const SERVING_LOGIN_HOLDS = 'serving login holds ';
export function assertServingPrivileges(
    sql: SqlClient,
): Promise<void>;
```

  One statement answers every right:
  - `has_column_privilege('fa_message_pairs', <column>,
    'SELECT')` per fenced column, with each column a
    bound value;
  - `has_any_column_privilege('fa_message_pairs',
    'UPDATE')`;
  - `has_table_privilege('fa_message_pairs', 'DELETE')`;
  - `has_database_privilege(current_database(),
    'TEMPORARY')`.

  Each right held is named, in this order: `SELECT
  <column>` in `FENCED_COLUMNS` order, then `UPDATE`,
  `DELETE`, and `TEMPORARY`. They are joined with `, `
  after `SERVING_LOGIN_HOLDS`. Nothing asks about the
  four superuser revokes. `assertBootable` runs it after
  the root gate. `bootErrorMessage` returns a message
  that starts with `SERVING_LOGIN_HOLDS`; otherwise it
  delegates to `safeErrorMessage` as today.

- [ ] **Step 1: Write the failing tests.**
  - Oracle 3, `'boot as an owner member is refused,
    naming its rights'` (live): after a seed,
    `assertBootable(owner)` rejects. The message starts
    with `SERVING_LOGIN_HOLDS`, includes `SELECT
    request`, `SELECT pair_hash`, `UPDATE`, and
    `DELETE`, and does not match `/postgres:\/\//`.
  - `'boot serves a fresh seed'` (Task 1) is the fa_api
    half and stays green.
  - Unit: `bootErrorMessage(new Error(SERVING_LOGIN_HOLDS
    + 'UPDATE'))` returns it unchanged, and
    `bootErrorMessage(new Error('serving login'))` is
    `'boot failed'`.
  - Unit: `assertServingPrivileges` on
    `fakeClient([{ ...allFalse }])` resolves. On a row
    where only `update` is true, it rejects with
    `SERVING_LOGIN_HOLDS + 'UPDATE'`. The row's keys
    are the ones the implementation selects; name them
    in the SQL (`select_request`, …, `update`,
    `delete`, `temporary`).
- [ ] **Step 2: Run and watch them fail.** Run
  `./test validate --syntax` (missing exports), then
  `./test postgres`.
- [ ] **Step 3: Implement** `assertServingPrivileges`,
  call it last in `assertBootable`, and add the prefix
  to `bootErrorMessage`. Extend boot's header comment
  with `→ privileges` before `→ listen`.
- [ ] **Step 4: Run and watch them pass.** Run
  `./test`, `./test postgres`, and
  `./test validate --syntax; echo exit=$?`.
- [ ] **Step 5: Commit**

```bash
git add server/ api/schema-postgres.ts tests/pg-boot.test.ts
git commit -m "Refuse to boot holding a fenced right" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 5: Retire the marker from the docs

**Files:**
- Modify: `SCHEMA.md` (decision 7 `:67-70`; seed
  account `:197`), `ARCHITECTURE.md` (`:49-50`)

Quote the text, not the number: 0e and 0f may have edited
these files.

- [ ] **Step 1: SCHEMA.md decision 7.** Replace:

  > 7. **`schema_marker` stays** — `POSTGRES_SCHEMA_MARKER_TABLE`.
  > The seed's one transaction writes it last, after the DDL,
  > the root, and every pair, so a failed seed leaves no
  > table (`./bin/postgres-seed`).

  with:

  > 7. **The root row is the seed's proof** —
  > `/migrations/0000-root`. The seed's one transaction
  > lands the DDL, the root, and every pair, so a failed
  > seed leaves no table, and the root exists exactly when
  > a seed committed. Boot reads it as the serving login
  > (`assertLedgerRoot`); `schema_marker` is gone, and boot
  > and the seed refuse it as a legacy table.

- [ ] **Step 2: SCHEMA.md seed account.** Change "then
  lands the DDL, the root, every pair, and
  `schema_marker` in one transaction," to "then lands
  the DDL, the root, and every pair in one
  transaction,".
- [ ] **Step 3: ARCHITECTURE.md.** Replace "Missing
  `schema_marker` refuses with `schema_marker absent;
  seed with ./bin/postgres-seed`." with:

  > Boot refuses a legacy table (`pairs`, `requests`,
  > `responses`, `message_pairs`, `schema_marker`) with
  > `legacy message tables present; wipe with
  > ./bin/postgres-wipe`, a missing ledger root with
  > `ledger root absent; seed with ./bin/postgres-seed`,
  > and a serving login that holds a right item 0f
  > fences with `serving login holds …`, naming each.

- [ ] **Step 4: Verify.**
  `grep -n "schema_marker" SCHEMA.md ARCHITECTURE.md AGENTS.md`
  should print only the two legacy mentions above.
- [ ] **Step 5: Commit**

```bash
git add SCHEMA.md ARCHITECTURE.md
git commit -m "Retire the marker from SCHEMA and ARCHITECTURE" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

### Task 6: Rescope item 0h in the TODO (one commit)

**Files:**
- Modify: `TODO.md`

Every edit quotes the sentence to change. Skip an edit
whose bullet Task 0 found already closed (0e, 0f, or
0g), and say so in the report.

- [ ] **Step 1: Critical path summary** (`:20-23`).
  Change "`FA_GIT_SHA` (0g), migrations (0h), and the
  wipe and reseed that ships them (0i)." to "`FA_GIT_SHA`
  (0g), the marker retired and boot's gates (0h), and the
  wipe and reseed that ships them (0i)."
- [ ] **Step 2: Item 0h's bullet** (`:369` through the
  line before `- **0i.**`). Replace the whole bullet
  with:

```text
- **0h.** Retire `schema_marker`; boot proves the ledger
  and its role. The marker
  (`api/schema-postgres.ts:46-49`) proves only that a
  seed once finished, and a master-era database —
  `message_pairs` and its `schema_marker` row — passes
  every boot gate, since the legacy check names `pairs`,
  `requests`, and `responses` alone
  (`assertNoLegacyMessageTables`,
  `server/postgres-gate.ts:75`). Wipe and reseed stays
  the only upgrade (the operator's ruling, 2026-11-21),
  so a database is correct exactly when this build's
  seed made it, and boot says so from the ledger itself.
  Boot gates on the root row at
  `('/migrations/', '0000-root')`, which the seed lands
  in its one transaction, in place of the marker; the
  marker leaves the DDL, the seed, item 0f's fence, the
  backends, the probes, and the docs, and Postgres's
  `hasSchema` answers by table existence, as memory's
  does. The legacy gate adds `message_pairs` and
  `schema_marker`, so boot and the seed tell a
  master-era database, and one a pre-0h ledger binary
  seeded, to wipe. And boot asks the privilege functions
  what its login holds and refuses to serve if it can
  read any of the seven columns item 0f fences, update,
  delete, or make temporary objects, naming each right:
  an owner login voids the fence silently otherwise.
  Order: UTF-8, legacy, root, privileges, listen.
  Migration documents, `migrate`'s apply step, boot's
  `/migrations/` comparison, and the insert-policy
  narrowing wait in "Table migrations"; the full check
  and its `check` verb are item 6's. Oracle: a Postgres
  test boots a master-era schema and is refused with
  "wipe"; a seed leaves no `schema_marker` and boots as
  a member of `fa_api`; boot as a member of `fa_owner`
  is refused, naming its rights
  (`docs/superpowers/specs/ledger-migrations-design.md`).
  Follows item 0g.
```

- [ ] **Step 3: Item 0e** (`:75`): "and
  `schema_marker`, which item 0h retires." No change. It
  is still true. Touch it only if Task 0 found different
  text.
- [ ] **Step 4: Item 0f, three sentences.**
  - `:147-148`: change "fence them, and the root is the
    owner's to verify (item 0h's full check)." to "fence
    them, and the root is the owner's to verify (the
    full check item 6 builds and "Table migrations"
    reuses)." This points at item 6 rather than at
    "Table migrations" alone, because Open item 1 has
    item 6 build the check.
  - `:189-190`: change "and item 0h narrows that policy
    to keep `/migrations/` the owner's." to "and "Table
    migrations" narrows that policy to keep
    `/migrations/` the owner's."
  - `:276-284`: change "where our table exists it
    applies, in name order, each migration its binary
    carries and the database lacks — every one an owner
    transaction of its change, item 0h's full check, and
    its document's genesis — and lands nothing where the
    two sets already match; where it does not, it says
    seed is next; and, as `check` does, it verifies" to
    "where our table is absent it says seed is next, and
    applying migrations where it exists waits on "Table
    migrations"; and it verifies".
- [ ] **Step 5: Item 0g** (`:351`), if the bullet still
  stands: change "token the client and item 0h send." to
  "token the client sends and "Table migrations"'
  documents will carry."
- [ ] **Step 6: Item 0i** (`:548-550`): change "and a
  master-era database — `message_pairs` and its
  `schema_marker` row — boots this binary and fails
  every read, while the seed meets its marker and rolls
  back (item 0h)." to "and boot and the seed refuse a
  master-era database — `message_pairs` and its
  `schema_marker` row — and one a pre-0h ledger binary
  seeded, saying to wipe (item 0h)."
- [ ] **Step 7: Item 6** (`:587-588`): change "and item
  0h's full check passing afterward." to:

```text
  and the full check passing afterward, which this item
  builds: one owner read, as `fa_owner`, that changes
  nothing and names catalog drift against an expected
  literal beside the DDL, every successor whose
  predecessor is missing or stamped no earlier, and
  every leaf and `pair_hash` that no longer recomputes,
  with a `check` verb that exits nonzero on drift;
  "Table migrations" reuses it.
```

- [ ] **Step 8: Signed ledger** (`:1619-1620`): change
  "Item 0h's full check is the first reader; signing is
  what remains after it." to "Item 6's full check will
  be the first reader; signing is what remains after
  it."
- [ ] **Step 9: Table migrations** (`:2690-2717`).
  Replace from "- Table migrations — wait on their
  trigger:" through "The scripture names this gap among
  its unwritten scrolls." with the text below. The
  Oracle sentence stays as it is.

  Reasons for the departures from the spec's text:
  - The bullet's opening "item 0h ships everything a
    change to the fence needs" is false after the
    ruling.
  - The spec's first moved sentence ("Activates with the
    first change…") repeats the bullet's own, so it is
    dropped.
  - "(item 0h)" leaves the SQL rule, which the moved
    text restates.
  - The check sentence names item 6, per Open item 1.

```text
- Table migrations — wait on their trigger: the ledger
  store holds the table's DDL final, and wipe and reseed
  stays the only upgrade until this lands (the
  operator's ruling, 2026-11-21). Activates on the first
  change to the table or the fence once a tenant's data
  exists and a wipe is no longer possible. Each migration
  is a document in `/migrations/` like any other —
  canonical form, hash tree, succession index, head
  read — named for what it does behind a four-digit
  order after `0000-root` (`api/ledger-root.ts`),
  starting with `0001-bootstrap`, the whole definition.
  A migration is a name and an ordered list of steps,
  and one runner both executes the steps and forms the
  receipt (the steps' texts joined as `POSTGRES_SCHEMA`
  joins), so the receipt cannot drift from what ran;
  seed and `ensureTable` run every step through it. The
  request is a genesis PUT `fa_owner` writes — the nil
  latch, `if-none-match: *`, `content-type:
  application/sql` (RFC 6922), `user-agent:
  fusion-angle/<sha>` (item 0g's `userAgentOf`) — with
  the receipt as body; the response is the root's 201
  shape with `sha256` hex of the receipt (the root's is
  the digest of zero bytes). Nothing executes SQL read
  from the ledger. The seed runs every migration's
  steps, its data, the full check, then each genesis, in
  one transaction; `migrate` applies the missing suffix
  of the binary's list in one owner transaction checked
  against the binary's final definition (identical to
  per-migration transactions when one behind;
  per-migration expected definitions are the later
  option), refuses a gap, an unknown head, a changed
  digest, or a missing bootstrap, and treats any outcome
  but `land` — 23505 or `stale` — as a refusal: the
  loser exits 1, a rerun exits 0. Item 0f's insert
  policy narrows so `fa_api` cannot insert at
  `/migrations/`. Boot compares the `/migrations/`
  heads' names and digests with the binary's, refusing
  on any difference. The full check item 6 builds, with
  its `check` verb, gains `seed` and `migrate` as
  callers; it compares the live catalog (columns,
  constraint, index, function, and view definitions, row
  policies, `fa_` product roles that cannot log in, ACLs
  entry by entry through `aclexplode` minus owner
  entries and grantors, with the schema name normalized
  and `search_path` pinned per owner transaction) with
  an expected literal beside the DDL; walks every
  successor for a missing predecessor or a stamp not
  later than it; and recomputes every leaf and
  `pair_hash`. Drift rides one error, `ledger drift: …`.
  A memory test pins each landed migration's digest as a
  literal. The expected text is Postgres's normalized
  output, version sensitive: compose runs 18.7, Render
  18.4. The long-form design is on branch
  `ledger-migrations` at `03d1ccc73`
  (`docs/superpowers/specs/ledger-migrations-design.md`).
  Still open: whether a rollback lands as the
  migration's DELETE head or as a migration of its own —
  never a rewind. Named limits: a large index cannot
  ride the one-transaction step and needs two, build
  then record; boot's strict equality needs a declared
  set of digests once item 13 runs two processes; and
  pairs are hashed and never rewritten, so a new
  envelope column sits outside every old `pair_hash`.
  The scripture names this gap among its unwritten
  scrolls.
```

- [ ] **Step 10: `## Sequencing`** (`:4048-4057`).
  Replace the two bullets "- 0e → 0f → 0g → 0h → 0i, one
  deploy: …" and "- 0h, 0i → 14 …" with:

```text
- 0e → 0f → 0g → 0h → 0i, one deploy: names first, so
  operators rename once and item 0f's verbs read
  `FA_POSTGRES_URL`; the fence; `FA_GIT_SHA`; the marker
  retired and boot's gates; then the wipe and reseed
  that land them together
- 0i → 14 (the member kinds move storage, and item 0i's
  wipe and reseed have already landed it; a storage move
  after a tenant's data exists waits on "Table
  migrations")
- 6 → Table migrations (item 6 builds the full check
  that "Table migrations" reuses)
```

  Keep "- 6 → 13 …" where it stands, between them.
- [ ] **Step 11: Verify.**
  `grep -n "0h" TODO.md`. Every hit should be one of
  these:
  - the critical-path line;
  - line 30's history ("call 0f and 0h items 2 and 3");
  - the rewritten bullet;
  - 0e's retirement note;
  - 0i's refusal;
  - the Sequencing chain.

  Also `grep -n "item 0h's full check\|0h's migration"
  TODO.md`, which should print nothing. Then run
  `./test validate; echo exit=$?`. Expected: `exit=0`.
  Then run `./test postgres`. Expected: green.
- [ ] **Step 12: Commit**

```bash
git add TODO.md
git commit -m "Rescope item 0h in the TODO" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

## Out of this branch

The spec's "What 0f, 0g, and 0i must change" lists edits
on their own branches. This plan makes none of them. Task
0 records whether the rebased 0f code still carries
anything this item removed (the fence's marker lines),
and Task 2 removes those lines here, as the spec says.
