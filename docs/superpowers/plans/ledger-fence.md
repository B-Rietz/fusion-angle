# The ledger fenced Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use
> superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan
> task-by-task. Steps use checkbox (`- [ ]`) syntax for
> tracking.

**Goal:** The serving process runs as `fa_api`, which can
append pairs and read twelve columns of `fa_message_pairs`
and nothing else. A row policy hides removed PII from it.
Owner-run functions take the organization locks and read a
credential's live verifier. Seed, as `fa_owner` in its
one transaction, creates the absent `fa_` roles, reduces
the database and schema, and applies the fence; there is
no `migrate` verb. Compose, the scripts, and the tests use
three logins. A separate change renames
"Erase" to "Remove".

**Architecture:** Pairs of commits: a red pin, then the
change that turns it green, at the lowest layer that can
see it. The memory backend learns each rule first (the
twelve-field projection, the PII rule, the credential
secrets read), so the fast suite fails before Postgres
does. Then the Postgres fence lands as fixed SQL in
`api/schema-postgres.ts`, applied by one function,
`postFence`, whose one caller is seed. The oracle,
`tests/pg-fence.test.ts`, logs in as `fa_api_compose`.
Infrastructure (logins, seed's roles, script order) comes
first, because every Postgres red test needs the three
logins. Docs, the TODO close, and the Erase change come
last.

**Tech Stack:** Deno 2.9.8, TypeScript under `deno.json`
(`strict`, `noUncheckedIndexedAccess`,
`verbatimModuleSyntax`, `erasableSyntaxOnly`),
`@std/assert`, `npm:postgres@4.1.1` behind
`api/postgres-client.ts`, Postgres 18.7 in compose, psql's
`\getenv`, `\gset`, and `\if` in the image.

**Spec:** `docs/superpowers/specs/ledger-fence-design.md`
(commits `14029193b` and `a1fe159b8`). Executors read the
spec and this plan. Do not reopen the spec's fourteen
decisions. Where this plan resolves a gap the spec left,
the resolution is under "Gaps this plan resolves", and
the coordinator may overrule it before execution.

## Execution ground

- Worktree:
  `/Users/tmornini/code/fusion-angle/.worktrees/ledger-fence`,
  branch `ledger-fence`. Every command runs from the
  worktree, with absolute paths (cwd resets between Bash
  calls).
- **Sequencing.** Execution begins only after this branch
  is rebased onto the finished `fa-prefix` branch (item
  0e). Task 0 reconciles names with 0e's landed spec,
  `docs/superpowers/specs/fa-prefix-design.md`. If it
  differs from the names below, 0e wins; update this
  plan's names in Task 0 before any other task.
- Line numbers below are against `a1fe159b8` (before
  0e). After the rebase, re-locate each by its symbol;
  the symbol names are the contract.
- The operator lands the branch. No task rebases (beyond
  Task 0's), merges, pushes, or force-pushes. Nobody
  commits on `master`, and nobody creates a worktree. No
  Agent dispatch passes `isolation`.
- Never run `./deploy --render`, `./bin/build`, or
  `./bin/measure`, and never touch a Render branch of
  `./deploy`, `./bin/postgres-seed`, or
  `./bin/postgres-wipe`. Every Render-path change is
  item 0i's (spec decision 14). `./test postgres` is allowed: it
  names its own compose project. It needs 127.0.0.1:5432
  free; if the port is held, report BLOCKED rather than
  stopping anyone's stack.
- `export DENO_DIR="$TMPDIR/deno-dir"` before any `deno`,
  `./test`, or `./deploy` command. A fresh `DENO_DIR`
  downloads from `jsr.io` and npm; under the sandbox,
  declare `jsr.io`, `registry.npmjs.org`, and
  `*.npmjs.org` on the Bash call. If a download is
  refused, report it; do not work around it.
- Each commit first runs `./test validate --syntax`.
  A red commit's run is captured to
  `$TMPDIR/ledger-fence/task<N>-red.log`.
- Layer 1 (`./test validate`) and `./test postgres` run
  at the end of each green task that touches what they
  cover, and at the tip (Task 34).

## Names used (item 0e's contract; Task 0 re-checks)

| Thing | Name |
|---|---|
| database | `fa_ledger` |
| compose superuser (image `POSTGRES_USER`) | `fa_root` |
| product roles (NOLOGIN) | `fa_owner`, `fa_api` |
| compose logins | `fa_owner_compose`, `fa_api_compose` |
| each verb's URL | `FA_POSTGRES_URL` |
| scripts' three URLs | `FA_POSTGRES_ROOT_URL`, `FA_POSTGRES_OWNER_URL`, `FA_POSTGRES_API_URL` |
| minted passwords | `FA_POSTGRES_ROOT_PASSWORD`, `FA_POSTGRES_OWNER_PASSWORD`, `FA_POSTGRES_API_PASSWORD` |
| other env | `FA_JWT_HMAC_SIGNING_KEY`, `FA_PORT`, `FA_TRUSTED_PROXY_HOPS` |
| notify channel | `fa_events` |
| test schemas | `fa_test_…` |
| compose projects | `fa`, `fa-develop`, `fa-test-postgres-$$`, `fa-measure-$$` |

`POSTGRES_PASSWORD` (the image's) and postgres.js's `PG*`
reads stay named edges. 0e's oracle,
`tests/fa-prefix.test.ts`, requires every `CREATE` in
`api/` and `server/` to name an `fa_` object. Every object
this plan creates does: `fa_api`, `fa_pii_deletes`,
`fa_api_select`, `fa_api_insert`,
`fa_organization_row_for_share`,
`fa_organization_row_for_update`, `fa_credential_secrets`.
Role creation SQL is a literal string per role
(`'CREATE ROLE fa_api NOLOGIN'`), never a concatenation,
so the oracle's text scan sees the name.

## Global Constraints

- Every commit is green at `./test validate --syntax`.
  Every commit not named red here is green at Layer 1.
  A red commit is lint green and type-check green and
  fails only its named cases, unless the task says
  otherwise.
- Commit subject: about 50 characters, present-tense
  imperative, exactly as the task names it. Its only body
  is the trailer:
  `git commit -m "<subject>" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"`.
- Stage by path only. Never `git add -A` or `-a`.
- Never move or rename and change content in one commit.
- Lines are at most 78 characters in every file
  `./test lint` lints (code and scripts, not `.md`).
  Indent is 4 spaces. No inline styles: CSS custom
  properties and classes per DESIGN-SYSTEM.md.
- `grant` is a verb. The noun stays only for RFC 6749
  `grant_type` / `invalid_grant`, RFC 7591 `grant_types`,
  Postgres `GRANT`, and the OAuth adapter's internals.
  Prose names a person "organization admin" or
  "operator", never bare "admin"; the role string `admin`
  and membership type `'admin'` stay.
- Patterns: `RequestContext` is the first argument to
  client verbs; a client verb returns an `HttpMessage`,
  an array of them, or a value that keeps one;
  presenters return `SafeHtml`; storage is snake_case,
  the domain camelCase; adapters name verbs
  `getNoun`/`putNoun`/`deleteNoun`/`postNounOperation`;
  validators sit at the gate; no untyped `any` from an
  external boundary.
- Transaction bodies await only row ops. Validators,
  hashing, scrypt, and `serializeWire` run outside.
- SQL constants are compile-time strings, never
  concatenated with request input. The one runtime
  identifier, the database name in seed's reduction,
  comes from `current_database()` and is quoted by
  `quotedIdentifier` (Tasks 3, 3R).
- No secret, password, or URL is ever logged or echoed.
  Scripts pass passwords through the environment, never
  through argv.
- `POSTGRES_MESSAGE_PAIRS_TABLE` stays byte-identical.
  No column is added, dropped, or altered. No stored row
  is updated or deleted.
- A rewritten test keeps every assertion it had, unless
  its covenant left with the code; the task names the
  spec decision that retires it.
- Every route or body change regenerates the API
  documentation in the same commit with
  `./bin/generate-api-documentation` (expected
  `wrote web-app/api-documentation`).
- Commandments most touched: **II Security**, **I
  Reliability**, **X Atomicity**. Abominations at risk:
  **unmeasured claims** (every platform fact is a pinned
  test, Task 8), **Internal Defense** (no re-checks of
  what the grants already refuse), **Swallowed
  Failures** (seed, wipe, and the scripts let a
  refusal surface), **Unbidden Helper Code** (no helper
  beyond the two test fixtures this plan names).

## Review Focus

1. **A served answer carrying the verifier.** The
   landing write splices a row's own secrets back into
   the wire it serves (`mergeSecret`,
   `api/message-pair.ts:1229-1237`, `:1462-1469`,
   `:1572-1579`). A sign-in that rehashes forms three
   pairs, the rehash first. Expected: no response any
   route serves carries `authentication-info: secret=`.
   Task 17 pins sign-in with a PBKDF2 credential, the
   seed, and the credential PUT.
2. **An in-order PUT naming a hidden PII pair.** A
   client holding an ETag from before a DELETE sends
   `If-Match` with it. Expected: 412, never a 500 and
   never a landing. Task 25 pins it on Postgres; Task 12
   in memory.
3. **Two seeds racing on a fresh cluster.** Both find
   `fa_api` absent. Expected: one commits, the other
   fails and rolls back everything it did (its role, its
   database revoke, its table), and seed already refuses
   a database that holds our table. Task 3R pins the
   rollback with a seed transaction forced to fail after
   its role and database statements, no timer.
4. **An operator running seed or wipe with the API
   URL.** Expected: the verb exits 1 with
   `seed failed` / its wipe message and code `42501`,
   and the database is unchanged. Task 20 pins it.
5. **The Render paths are untouched.** Expected:
   `git diff` against the rebased base shows no change
   inside a Render branch of `deploy`,
   `bin/postgres-seed`, or `bin/postgres-wipe`. Those
   are item 0i's (spec decision 14).

## Gaps this plan resolves

The spec is the authority. These are places it is silent
or self-contradictory; each resolution follows the spec's
intent and is the coordinator's to overrule.

1. **`plpgsql` USAGE for the owner.** Decision 7 revokes
   USAGE on `plpgsql` from PUBLIC and grants back only
   catalog reads. `fa_message_body_json` is `LANGUAGE
   plpgsql` (`api/schema-postgres.ts:200-230`), and
   creating a function needs USAGE on its language, so
   seed as `fa_owner` would fail. Resolution: the init
   SQL grants `USAGE ON LANGUAGE plpgsql TO fa_owner`,
   beside the catalog grant. `publicHoldings` asks about
   PUBLIC only, so it still reports nothing. Task 8 pins
   the need.
2. **`fa_request_id_of` EXECUTE for `fa_api`.** Decision
   2's EXECUTE list omits it, but the index
   `fa_message_pairs_request_id` evaluates it on every
   INSERT, and index expressions run with the inserting
   role's EXECUTE check. Resolution: `fa_api` also holds
   EXECUTE on `fa_request_id_of`. Task 22's oracle INSERT
   is the red test; if Postgres admits the insert without
   it, drop the grant and record that.
3. **Per-file test schemas.** The schema half names
   `public` (decision 7), so in a test's own schema
   `fa_api` would hold no USAGE. Resolution: the test
   fixture `createFencedSchema` (Task 22) grants USAGE on
   its schema to `fa_api` as the owner. Product SQL keeps
   naming `public`. Function revokes name each function by
   signature, not `ALL FUNCTIONS IN SCHEMA public`, so
   they land in whatever schema `search_path` places.
4. **`ensureTable` is a second owner path.** Decision
   10 names one fence caller, seed.
   `PostgresBackend.ensureTable`
   (`api/backend-postgres.ts:141-161`) runs the DDL and
   the root, and only tests call it. Resolution: it
   becomes an owner transaction (`SET LOCAL ROLE
   fa_owner`) and stays DDL-only; the test fixture calls
   `postFence` after it. The product keeps one fence
   caller.
5. **The `keys` reader loses its last caller.** When
   `credentialReader` leaves (decision 6), the `sees:
   'keys'` variant of `Reader` (`api/served-response.ts:
   54-75`, `:278`) has no product caller. Resolution:
   Task 19 removes it in its own commit, with its three
   tests in `tests/served-response.test.ts`. The
   coordinator may drop Task 19.
6. **The database name's quoting.** Decision 7 says
   "the driver's identifier escaping". The `SqlClient`
   seam carries no fragments (`api/backend-postgres.ts:
   524-526`). Resolution: a pure `quotedIdentifier(name)`
   doubles `"` and wraps in `"` (the Postgres rule),
   with a unit test. Task 3 put it in
   `server/postgres-migrate.ts`; Task 3R moves it to
   `api/backend-postgres.ts`, beside the seed
   transaction that uses it (`api/` never imports
   `server/`).
7. **The verifier line's former.** `quotedAuthParam` is
   private to `api/authentication.ts:314-324`. The seed
   (`api/mock-data.ts`) and the test fixture also form
   the line. Resolution: `shared/http-message/
   credentials.ts` gains `verifierLine(phc)` and its
   parser `verifierOf(secrets)`; nothing moves.
8. **The organization lock's EXPLAIN pin.** The product
   texts become function calls, so
   `tests/pg-explain.test.ts:652-670` would EXPLAIN a
   Function Scan. Resolution: the function bodies are
   exported constants, written with `$1`, and the pin
   EXPLAINs the body as the owner.

## Builder's decisions this plan fixes

These are the spec's "Left to the builder" items.

- **`publicHoldings`** lives in a seed-side module,
  `server/postgres-holdings.ts` (Task 3R renames
  `server/postgres-migrate.ts` to it in a pure-rename
  commit), beside `server/postgres-seed.ts` and
  `server/postgres-wipe.ts`. It exports
  `publicHoldings(sql)` and the two signature lists.
  `FA_ROLES` stays in `api/schema-postgres.ts` beside
  the DDL; `quotedIdentifier` and
  `postDatabaseReduction` live in
  `api/backend-postgres.ts` with the seed transaction
  that runs them. Item 6's
  `check` imports `publicHoldings` from there. There is
  no `migrate` verb (operator ruling).
- **The init SQL files** are `compose-host-init.sql`
  and `compose-superuser-init.sql` at the repository
  root, beside `compose.yaml`, mounted at
  `/docker-entrypoint-initdb.d/10-fa-host-init.sql` and
  `20-fa-superuser-init.sql` (spec decisions 8 and 14).
- **The login-creation step** is `compose_api_login` in
  `bin/compose-lib`. It pipes a heredoc to
  `docker compose exec -T -e FA_POSTGRES_API_PASSWORD
  postgres psql -v ON_ERROR_STOP=1 -U fa_owner_compose
  -d fa_ledger`.
- **`VisiblePair`** is
  `Pick<MessagePairEntity, VisiblePairColumn>` in
  `api/db.ts`, with `VISIBLE_PAIR_COLUMNS` the twelve
  names in spec order. Every `Tx` and `EntityStore` read
  returns `VisiblePair` (non-generic, so a fenced read is
  a type error). `Tx.append` and `EntityStore.append`
  keep taking the write row, `MessagePairEntity`.
- **The owner raw-row readers for tests** live in
  `tests/fixtures/owner-pairs.ts`:
  `ownerPairsOf(db)` (memory, through
  `tx.ledgerBuffer()`) and `ownerPairRowsOf(sql, path,
  name?)` (Postgres, a raw 19-column SELECT on an owner
  client). Where a test's assertion is satisfied by the
  statement's answer or the served wire, it reads that
  instead.
- **The three test URLs** come from
  `tests/fixtures/postgres-logins.ts`, which also holds
  `createFencedSchema` and `dropFencedSchema`.

## File map

| File | Responsibility |
|---|---|
| `compose-host-init.sql` (new) | host step: `fa_owner`, owner login, database and schema owner |
| `compose-superuser-init.sql` (new) | superuser step: four revokes, two grants back |
| `compose.yaml` | three logins, init mount, per-service URL |
| `bin/compose-lib` | mint three passwords and URLs; `compose_api_login` |
| `bin/test-postgres`, `deploy`, `bin/develop`, `bin/measure`, `web-app/app/measure.ts`, `web-app/app/measure-cli.ts` | up → [wipe] → seed → api login → tests/serve |
| `bin/postgres-seed`, `bin/postgres-wipe` | local branch only (compose service URLs); Render branches are item 0i's |
| `server/main.ts` | three verbs, `serve`, `seed`, `wipe` |
| `server/postgres-seed.ts` | seed verb; `publicHoldings` report after commit |
| `server/postgres-holdings.ts` (renamed from `server/postgres-migrate.ts`) | `publicHoldings`, the signature lists |
| `api/schema-postgres.ts` | `FA_ROLES`, `POSTGRES_OWNER_ROLE`, `POSTGRES_SCHEMA_FENCE`, `POSTGRES_FENCE`, the two lock bodies |
| `api/backend-postgres.ts` | `ownerTransaction`, seed's owner transaction (`postDatabaseReduction`, `quotedIdentifier`, DDL, `postFence`, marker), named columns, function locks, `getCredentialSecrets` |
| `api/postgres-client.ts` | `fetch_types: false` |
| `api/db.ts` | `VISIBLE_PAIR_COLUMNS`, `VisiblePair`, `getCredentialSecrets` on `Tx` and `EntityStore` |
| `api/backend-buffer-tx.ts` | memory projection, PII rule, secrets twin |
| `shared/http-message/credentials.ts` | `verifierLine`, `verifierOf` |
| `api/authentication.ts`, `api/mock-data.ts`, `api/mock-data/seed-message-pairs.ts` | verifier as a response secrets line; login through `getCredentialSecrets` |
| `api/validators.ts`, `api/routes.ts`, `api/family-registry.ts`, `api/derive-identity-spine.ts`, `shared/types.ts`, `client/identity-credentials.ts` | credential state without `secret` |
| `tests/pg-fence.test.ts` (new) | the oracle and the platform pins |
| `tests/fixtures/owner-pairs.ts`, `tests/fixtures/postgres-logins.ts` (new) | owner readers; three URLs and the fenced schema |

---

### Task 0: Reconcile names with item 0e

**Files:** this plan only, if anything differs.

- [ ] **Step 1: Confirm the base.** `git -C
  /Users/tmornini/code/fusion-angle/.worktrees/ledger-fence
  log --oneline -5` shows the spec commits on top of
  `fa-prefix`'s tip. If not, stop and report: the
  coordinator rebases.
- [ ] **Step 2: Read**
  `docs/superpowers/specs/fa-prefix-design.md` and
  compare every row of "Names used" above, plus the name
  0e gave `schema_marker` (if any), the env var `test`
  reads for the schema name, and the compose-lib
  function names.
- [ ] **Step 3: If any differ,** edit this plan's names
  (table, tasks, test sketches) to 0e's, and commit:
  `git add docs/superpowers/plans/ledger-fence.md`;
  subject `Reconcile fence plan names with fa-prefix`.
  If none differ, no commit.
- [ ] **Step 4: Baseline.** `./test validate` and
  `./test postgres` green on the rebased tip. Record both
  in `$TMPDIR/ledger-fence/task0.log`. A red baseline is
  BLOCKED.

---

### Task 1: Owner readers for the tests' fenced fields

Green to green. Every test line that reads a fenced
field off a stored row moves to an owner reader before
any read narrows, so the later red commits fail only on
their own pins.

**Files:**
- Create: `tests/fixtures/owner-pairs.ts`
- Modify (memory, `ownerPairsOf`): `tests/message-plane.test.ts`
  (35 lines), `tests/api-shadow-ledger-auth.test.ts` (13),
  `tests/ledger-store.test.ts` (10), `tests/ledger-seed.test.ts`
  (6), `tests/api-pii-tombstone.test.ts` (3: `:195`,
  `:197`, `:349`), `tests/state-write.test.ts` (2: `:140`,
  `:228`), `tests/shadow-ledger-invariants.test.ts` (`:435`),
  `tests/drift-objectives.test.ts:988`,
  `tests/drift-records.test.ts:1074`,
  `tests/drift-work-orders.test.ts:926`,
  `tests/api-project-document.test.ts:224`,
  `tests/api-idea-document.test.ts:271`
- Modify (Postgres, `ownerPairRowsOf`):
  `tests/pg-ledger-store.test.ts` (13),
  `tests/pg-ledger-seed.test.ts` (8),
  `tests/backend-postgres.test.ts:350-352`
- Unchanged (not a stored-row read): `tests/ledger-row.ts`
  (builds write rows), `tests/validators.test.ts:1219-1269`
  (the write-row validator), every
  `tests/api-documentation-*.test.ts` hit (a documented
  `Request`), `tests/request-readers.test.ts` (the guard
  regex), `tests/adapters-refresh-mutex.test.ts`,
  `tests/fixtures/refresh-peer-worker.ts`,
  `tests/browser/fixtures.ts:694`,
  `tests/http-fixtures.ts:355`.

The census command (expect about 98 lines to move):

```bash
grep -rnE "\.(request|request_salt|request_secrets|request_secrets_hash|response_secrets|response_secrets_hash|pair_hash)\b" tests --include=*.ts
```

The rule per line: a fenced field read off a row that a
store or `Tx` read returned moves to the owner reader. A
read of a formed `MessagePair`, a statement answer, or a
fixture constant stays. Where the line only proves the
served wire (for example a secret never echoed), read the
`Response` instead.

**Interfaces:**
- Produces, in `tests/fixtures/owner-pairs.ts`:
  - `ownerPairsOf(db: BackedDbAdapter): Promise<MessagePairEntity[]>`
    — every committed row, whole, in `(response_at, id)`
    order, read through `db.backend.read((tx) =>
    tx.ledgerBuffer!())` and copied.
  - `ownerPairRowsOf(sql: SqlClient, path: string, name?: string): Promise<MessagePairEntity[]>`
    — a raw SELECT of all nineteen columns at `path`
    (and `name`), decoded as `entityOf` decodes
    (latin1 for the four messages, hex for salts and
    digests, RFC 3339 for `response_at`), ordered
    `(response_at, id)`. `sql` is an owner client.

- [ ] **Step 1: Write the fixture** and its own test in
  `tests/owner-pairs.test.ts`: over `memoryDbAdapter()`,
  one landed PUT carrying an `authorization` line;
  `ownerPairsOf` returns one row whose
  `request_secrets` starts `authorization: ` and whose
  `pair_hash` is 64 hex.
- [ ] **Step 2: Move each memory line** to
  `ownerPairsOf(db)` filtered as the old read filtered.
  Keep every assertion.
- [ ] **Step 3: Move each Postgres line** to
  `ownerPairRowsOf(sql, …)`, where `sql` is the file's
  existing client (it becomes the owner client in
  Task 2).
- [ ] **Step 4: Run** `./test` and `./test postgres`.
  Expected: PASS, same counts as Task 0's baseline plus
  the fixture's test.
- [ ] **Step 5: Commit** the fixture, its test, and the
  moved files. Subject:
  `Read fenced test fields through owner helpers`.

---

### Task 2: Compose runs three logins

**Files:**
- Create: `compose-host-init.sql`,
  `compose-superuser-init.sql`,
  `tests/fixtures/postgres-logins.ts`
- Modify: `compose.yaml`, `bin/compose-lib:16-25`,
  `tests/compose-healthcheck.test.ts`, every
  `tests/pg-*.test.ts` and
  `tests/schema-lifecycle.test.ts` (the URL read),
  `tests/pg-races.test.ts:615-633` (advisory holder) and
  its `pg_stat_activity` probe (`:433-451` caller)
- Test: `tests/compose-healthcheck.test.ts`,
  `tests/compose-lib.test.ts` (new; stubbed `openssl`)

**Interfaces:**
- Produces: exported `FA_POSTGRES_ROOT_URL`,
  `FA_POSTGRES_OWNER_URL`, `FA_POSTGRES_API_URL`,
  `FA_POSTGRES_ROOT_PASSWORD`,
  `FA_POSTGRES_OWNER_PASSWORD`,
  `FA_POSTGRES_API_PASSWORD` from `mint_compose_env`.
  `mint_compose_env` no longer exports `FA_POSTGRES_URL`:
  each child is handed one URL as `FA_POSTGRES_URL`.
- Produces, `tests/fixtures/postgres-logins.ts`:
  `ROOT_URL`, `OWNER_URL`, `API_URL` (each
  `string | undefined`, read once from the three env
  names; a Postgres test file `ignore`s when its URL is
  absent, as today).

The init SQL is two files (spec decisions 8 and 14),
both run by the image as `fa_root`, once per fresh data
directory (compose's data is tmpfs), host step first.
The split keeps the host step runnable by a
non-superuser host; item 0i writes Render's own host
step from the same shape. `compose-host-init.sql`:

```sql
\getenv owner_pw FA_POSTGRES_OWNER_PASSWORD
SELECT to_regrole('fa_owner') IS NULL AS absent \gset
\if :absent
CREATE ROLE fa_owner NOLOGIN CREATEROLE;
\endif
SELECT to_regrole('fa_owner_compose') IS NULL AS absent \gset
\if :absent
CREATE ROLE fa_owner_compose LOGIN PASSWORD :'owner_pw'
    IN ROLE fa_owner;
\endif
ALTER DATABASE fa_ledger OWNER TO fa_owner;
ALTER SCHEMA public OWNER TO fa_owner;
```

`compose-superuser-init.sql`, the four revokes:

```sql
REVOKE USAGE ON LANGUAGE plpgsql FROM PUBLIC;
GRANT USAGE ON LANGUAGE plpgsql TO fa_owner;
REVOKE EXECUTE ON FUNCTION <each large-object creator> FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION <each of the 21 advisory-lock functions> FROM PUBLIC;
REVOKE SELECT ON ALL TABLES IN SCHEMA pg_catalog FROM PUBLIC;
REVOKE SELECT ON ALL TABLES IN SCHEMA information_schema FROM PUBLIC;
GRANT SELECT ON ALL TABLES IN SCHEMA pg_catalog TO fa_owner;
GRANT SELECT ON ALL TABLES IN SCHEMA information_schema TO fa_owner;
```

The large-object creators are `lo_creat(integer)`,
`lo_create(oid)`, `lo_from_bytea(oid, bytea)`,
`lo_import(text)`, `lo_import(text, oid)`; the 21
advisory functions are the `bigint` and
`(integer, integer)` forms of `pg_advisory_lock`,
`pg_advisory_lock_shared`, `pg_advisory_unlock`,
`pg_advisory_unlock_shared`, `pg_advisory_xact_lock`,
`pg_advisory_xact_lock_shared`, `pg_try_advisory_lock`,
`pg_try_advisory_lock_shared`, `pg_try_advisory_xact_lock`,
`pg_try_advisory_xact_lock_shared`, plus
`pg_advisory_unlock_all()`. Task 8 pins both lists
against 18.7's `pg_proc`; Task 3 puts the same lists in
TypeScript, and a test pins the SQL file against them.

- [ ] **Step 1: Write the red pins.**
  In `tests/compose-healthcheck.test.ts` (it already
  parses `compose.yaml`), add:
  - `postgres` service: `POSTGRES_USER: fa_root`,
    `POSTGRES_DB: fa_ledger`, `POSTGRES_PASSWORD:
    ${FA_POSTGRES_ROOT_PASSWORD:?required}`,
    `FA_POSTGRES_OWNER_PASSWORD` passed through, and two
    volumes, `./compose-host-init.sql:/docker-entrypoint-
    initdb.d/10-fa-host-init.sql:ro` and
    `./compose-superuser-init.sql:/docker-entrypoint-
    initdb.d/20-fa-superuser-init.sql:ro`; healthcheck runs
    `pg_isready` with `-U fa_root -d fa_ledger`.
  - `server`'s `FA_POSTGRES_URL` names
    `fa_api_compose:${FA_POSTGRES_API_PASSWORD…}@postgres/fa_ledger`;
    `seed`, `wipe`, and a new `migrate` service (profile
    `migrate`, entrypoint `./render-out/fusion-angle
    migrate`) name `fa_owner_compose:${FA_POSTGRES_OWNER_PASSWORD…}`.
    (Task 3R removes the `migrate` service.)
  - No service names `fa_root` in a URL.
  In `tests/compose-lib.test.ts`: source `bin/compose-lib`
  under `bash -c` with an `openssl` stub on `PATH`, call
  `mint_compose_env 8080`, print `env`; assert the three
  URLs are
  `postgres://<login>:<pw>@127.0.0.1:5432/fa_ledger` for
  `fa_root`, `fa_owner_compose`, `fa_api_compose`, the
  three passwords are 32 hex and distinct, and
  `FA_POSTGRES_URL` is unset.
  In `tests/compose-init.test.ts`: each file's
  statements, in order, are its block above; the host
  file holds no revoke and the superuser file no CREATE
  ROLE; neither carries a literal password
  (`/PASSWORD\s+'/` absent).
- [ ] **Step 2: Run** `./test` → FAIL in exactly those
  three files. Capture the log. Commit the three test
  files. Subject: `Pin compose's root, owner, and api logins`.
- [ ] **Step 3: Implement** the two init files,
  `compose.yaml`, `mint_compose_env`, and
  `tests/fixtures/postgres-logins.ts`. Every Postgres test
  file switches its single URL to `OWNER_URL` (the owner
  login inherits `fa_owner` and so is exempt from the
  policies, as today's one login is). The pg-races
  advisory holder and the `pg_stat_activity` probe
  connect to `ROOT_URL`: the advisory functions are now
  revoked from PUBLIC, and the probe must see other
  roles' waits. `bin/test-postgres` exports the three
  URLs it minted.
- [ ] **Step 4: Run** `./test` (PASS) and
  `./test postgres` (PASS). Between this task and Task 4,
  `./deploy --local` cannot serve: `fa_api_compose` does
  not exist yet. Red on the branch is fine.
- [ ] **Step 5: Commit.** Subject:
  `Run compose with root, owner, and api logins`.

---

### Task 3: The `migrate` verb

> Executed. Task 3R folds this verb into seed and removes
> it (operator ruling: no `migrate` verb).

**Files:**
- Create: `server/postgres-migrate.ts`
- Modify: `server/main.ts:13-31`,
  `api/schema-postgres.ts` (append),
  `api/backend-postgres.ts` (`ownerTransaction`)
- Test: `tests/server-main.test.ts`,
  `tests/postgres-migrate.test.ts` (new, memory suite),
  `tests/pg-fence.test.ts` (new)

**Interfaces:**
- Produces, `api/schema-postgres.ts`:
  - `POSTGRES_OWNER_ROLE = 'SET LOCAL ROLE fa_owner'`
  - `FA_ROLES: readonly { readonly name: string; readonly create: string }[]`
    = `[{ name: 'fa_api', create: 'CREATE ROLE fa_api NOLOGIN' }]`
  - `POSTGRES_SCHEMA_FENCE` — the schema half:
    `REVOKE ALL ON SCHEMA public FROM PUBLIC;` and
    `GRANT USAGE ON SCHEMA public TO fa_api;`
- Produces, `api/backend-postgres.ts`:
  `ownerTransaction<R>(sql: SqlClient, fn: (tx: SqlClient) => Promise<R>): Promise<R>`
  — `sql.begin`, then `POSTGRES_OWNER_ROLE` as its own
  statement, then `fn`.
- Produces, `server/postgres-migrate.ts`:
  - `quotedIdentifier(name: string): string`
  - `LARGE_OBJECT_CREATORS`, `ADVISORY_LOCK_FUNCTIONS`:
    `readonly string[]` of `regprocedure` texts (5 and
    21).
  - `type PublicHolding = 'plpgsql' | 'large-objects' | 'advisory-locks' | 'catalog'`
  - `publicHoldings(sql: SqlClient): Promise<readonly PublicHolding[]>`
    — four reads of `has_language_privilege('public',
    …)`, `has_function_privilege('public', …)` over each
    list, and `bool_or(has_table_privilege('public',
    c.oid, 'SELECT'))` over `pg_class` in `pg_catalog`
    and `information_schema`; in that order, only those
    still held.
  - `postMigration(sql: SqlClient): Promise<'fenced' | 'seed-next'>`
    — one `ownerTransaction`: create each absent
    `FA_ROLES` role (`to_regrole(name) IS NULL`), then
    `REVOKE CONNECT, TEMPORARY ON DATABASE <q> FROM
    PUBLIC`, `GRANT CONNECT ON DATABASE <q> TO fa_api`
    (`<q>` is `quotedIdentifier(current_database())`),
    then `POSTGRES_SCHEMA_FENCE`; returns `'seed-next'`
    when `to_regclass('fa_message_pairs')` is null.
    (Task 26 adds the fence for `'fenced'`; until then it
    returns `'seed-next'` or `'fenced'` without fencing.)
  - `migrateMain(args: readonly string[]): Promise<number>`
    — refuses any argument (exit 2), reads
    `FA_POSTGRES_URL` via `requiredEnvBy`, connects with
    the gate's timeouts, runs `postMigration`, writes one
    JSON info line (`migrated`, `next: 'seed'` when
    seed-next), then one info line per `publicHoldings`
    entry (`message: 'public holds'`, `holding`), level
    `info` (never drift); exits 0. A failure logs
    `migrate failed` with the Postgres `code` only.
- `server/main.ts`: `USAGE` becomes
  `'Usage: fusion-angle serve|seed|wipe|migrate\n'`;
  `dispatch` routes `migrate` to `migrateMain(rest)`.
- `bin/build`'s `--allow-env` needs no new name:
  `migrate` reads only `FA_POSTGRES_URL` and the `PG*`
  edge. Step 5 greps this.

- [ ] **Step 1: Write the red pins.**
  - `tests/server-main.test.ts`: `assertMatch(USAGE,
    /migrate/)`; `dispatch(root, ['migrate', 'x'])`
    resolves 2.
  - `tests/postgres-migrate.test.ts`:
    `quotedIdentifier('fa_ledger') === '"fa_ledger"'`,
    `quotedIdentifier('a"b') === '"a""b"'`;
    `FA_ROLES.map((r) => r.create)` each match
    `/^CREATE ROLE fa_\w+ NOLOGIN$/`;
    `ADVISORY_LOCK_FUNCTIONS.length === 21`;
    `compose-superuser-init.sql`'s revoked signatures equal
    `LARGE_OBJECT_CREATORS` and `ADVISORY_LOCK_FUNCTIONS`
    (parse the two `REVOKE EXECUTE ON FUNCTION` lines).
  - `tests/pg-fence.test.ts`, group `migrate`, on
    `OWNER_URL` and `ROOT_URL`:
    - `postMigration` on a fresh database answers
      `'seed-next'`, and afterwards
      `to_regrole('fa_api')` is not null.
    - A second `postMigration` answers the same and
      creates nothing: `pg_roles` count of `fa_%` is
      unchanged.
    - A foreign login cannot connect: root creates
      `fa_test_foreign_<pid>` LOGIN with a random
      password; connecting with it rejects with code
      `42501`; root drops it in `finally`.
    - `publicHoldings(owner)` is `[]` under compose's
      init. Root then runs `GRANT USAGE ON LANGUAGE
      plpgsql TO PUBLIC`; `publicHoldings` is
      `['plpgsql']`; root revokes it again in `finally`.
    - Race (Review Focus 3), on a scratch role so
      `fa_api` is never dropped. Two owner clients each
      open
      `ownerTransaction` and run `CREATE ROLE
      fa_test_race_<pid> NOLOGIN` (the same text
      `postMigration` uses per role). The first holds its
      transaction; the second's statement blocks
      (observed through root's `pg_stat_activity` probe,
      the pg-races `lockWaitersBlockedBy` pattern, never
      a timer); the first commits; the second rejects
      with `23505` or `42710` and rolls back. Root drops
      the role in `finally`.
- [ ] **Step 2: Run** `./test` → FAIL in the two memory
  files; `./test postgres` → FAIL in `pg-fence`'s
  migrate group (module missing). Commit the three test
  files. Subject: `Pin the migrate verb`.
- [ ] **Step 3: Implement** the interfaces above.
- [ ] **Step 4: Run** `./test` and `./test postgres`:
  PASS.
- [ ] **Step 5: Verify** `grep -n "Deno.env.get"
  server/postgres-migrate.ts` names only
  `FA_POSTGRES_URL` (through `requiredEnvBy`).
- [ ] **Step 6: Commit.** Subject:
  `Add the migrate verb`.

---

### Task 4: Migrate and create the api login before tests

> Executed. Task 3R replaces the migrate step with
> `seed --bootstrap`, before `compose_api_login`.

**Files:**
- Modify: `bin/compose-lib` (add `compose_api_login`),
  `bin/test-postgres:16-40`
- Test: `tests/test-cli.test.ts:150-165`,
  `tests/compose-lib.test.ts`

**Interfaces:**
- Produces: `compose_api_login` — runs, through
  `docker compose exec -T -e FA_POSTGRES_API_PASSWORD
  postgres psql -v ON_ERROR_STOP=1 -U fa_owner_compose
  -d fa_ledger`, this heredoc:

  ```sql
  \getenv api_pw FA_POSTGRES_API_PASSWORD
  SET ROLE fa_owner;
  SELECT to_regrole('fa_api_compose') IS NULL AS absent \gset
  \if :absent
  CREATE ROLE fa_api_compose LOGIN PASSWORD :'api_pw'
      IN ROLE fa_api;
  \endif
  ```

- `bin/test-postgres` order: `mint_compose_env 8080` →
  `docker compose up -d --wait postgres` →
  `FA_POSTGRES_URL="$FA_POSTGRES_OWNER_URL" deno run
  --frozen --allow-net --allow-env=<FA_POSTGRES_URL and
  the PG* edge> server/postgres-migrate.ts` →
  `compose_api_login` → the test run, with
  `tests/pg-fence.test.ts` added to its file list.

- [ ] **Step 1: Red pins.** `tests/test-cli.test.ts`
  matches, in source order, `docker compose up -d --wait
  postgres`, `server/postgres-migrate.ts`,
  `compose_api_login`, `tests/pg-fence.test.ts`, and
  `assertNotMatch(src, /FA_POSTGRES_API_PASSWORD=|echo .*PASSWORD/)`.
  `tests/compose-lib.test.ts` with a `docker` stub
  recording argv and stdin: `compose_api_login` calls
  `docker compose exec -T -e FA_POSTGRES_API_PASSWORD
  postgres psql …`; stdin contains `\getenv api_pw
  FA_POSTGRES_API_PASSWORD` and `IN ROLE fa_api`, and
  never the password's value.
- [ ] **Step 2: Run** `./test` → FAIL in those cases.
  Commit. Subject: `Pin the migrate and api-login order`.
- [ ] **Step 3: Implement.** `server/postgres-migrate.ts`
  gets `if (import.meta.main) Deno.exit(await
  migrateMain(Deno.args));` as `postgres-seed.ts` has.
- [ ] **Step 4: Run** `./test` and `./test postgres`:
  PASS. In the postgres log, `migrated` with
  `next: "seed"` precedes the first test file.
- [ ] **Step 5: Commit.** Subject:
  `Migrate and create the api login before tests`.

---

### Task 5: `./deploy --local` and `./bin/develop` use the order

> Executed. Task 3R reorders to up → [wipe] → seed →
> `compose_api_login` → serve.

**Files:**
- Modify: `deploy:155-176`, `bin/develop:58-62`,
  `bin/develop:262-276`, `bin/develop`'s
  `start_server`
- Test: `tests/deploy-cli.test.ts:60`, `:230-240`,
  `tests/develop-cli.test.ts:495-505`

- `deploy --local` order: mint → `up -d --wait
  postgres` → `docker compose build` → `docker compose
  run --rm migrate` → `compose_api_login` →
  `./bin/postgres-wipe --postgres local` →
  `./bin/postgres-seed --postgres local "$MODE"` →
  `up -d --wait server`.
- `bin/develop`: after `up -d --wait postgres`, migrate
  with host `deno` and `FA_POSTGRES_URL` set to the
  owner URL, then `compose_api_login`, then the seed
  (`server/postgres-seed.ts`) with the owner URL. The
  server it starts gets `FA_POSTGRES_URL` set to the API
  URL. `ALLOW_ENV` is unchanged (each child reads only
  `FA_POSTGRES_URL`).

- [ ] **Step 1: Red pins.**
  `tests/deploy-cli.test.ts`: the stub env sets the three
  URL names empty instead of one; the source matches the
  order above; `assertNotMatch(src, /echo \$FA_POSTGRES_\w*(URL|PASSWORD)/)`.
  `tests/develop-cli.test.ts:495-505`: the seed stub saw
  `postgres://fa_owner_compose:<pw>@127.0.0.1:5432/fa_ledger`,
  the server stub saw `fa_api_compose`, and a `migrate`
  invocation precedes the seed.
- [ ] **Step 2: Run** `./test` → FAIL in those cases.
  Commit. Subject: `Pin deploy and develop login order`.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** `./test`: PASS. Do not run
  `./deploy` or `./bin/develop` here (5432 and 8080 are
  shared).
- [ ] **Step 5: Commit.** Subject:
  `Serve as the api login in deploy and develop`.

---

### Task 6: `./bin/measure` uses the order

> Executed. Task 3R moves the login into `measure.ts`,
> after its seed child.

**Files:**
- Modify: `bin/measure:66-88`,
  `web-app/app/measure-cli.ts:11-60`,
  `web-app/app/measure.ts:427-439`, `:545-636`
- Test: `tests/measure-wrapper.test.ts:80-88`,
  `tests/measure-cli.test.ts`

- The wrapper's local branch: mint →
  `up -d --wait postgres` → host-`deno` migrate with the
  owner URL → `compose_api_login` → `deno run …
  measure.ts`, whose `--allow-env` names
  `CHROME,FA_JWT_HMAC_SIGNING_KEY,FA_POSTGRES_API_URL`.
- `readMeasureServeEnv` reads `FA_POSTGRES_API_URL`
  (error text `missing required env
  FA_POSTGRES_API_URL`). The seed child
  (`./bin/postgres-seed --postgres local --mock-data`)
  gets no URL overlay: compose interpolates the owner
  password `mint_compose_env` exported. The serve child
  gets `FA_POSTGRES_URL` set to the API URL.

- [ ] **Step 1: Red pins** in both test files: the
  wrapper's URL pin (`:84`) becomes the API login's
  URL; `readMeasureServeEnv({})` names
  `FA_POSTGRES_API_URL`; the wrapper source runs
  `server/postgres-migrate.ts` and `compose_api_login`
  before `measure.ts`.
- [ ] **Step 2: Run** `./test` → FAIL in those cases.
  Commit. Subject: `Pin measure's login order`.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** `./test`: PASS.
- [ ] **Step 5: Commit.** Subject:
  `Serve measure runs as the api login`.

---

### Task 7: (moved to item 0i)

Spec decision 14 gives every Render-path change to item
0i (branch `ledger-wipe-reseed`): `./deploy`'s Render
branch, the Render branches of `bin/postgres-seed` and
`bin/postgres-wipe`, the owner service, Render's host
step, and the host-login CONNECT grant. This task makes
no commit. The number stays so later task numbers hold.

---

### Task 8: Pin the platform facts the fence rests on

These pin Postgres 18.7, not our code. They are expected
to **pass on first run**. A failure is a measurement that
contradicts the spec: stop and report it, with the
output; do not adapt the design.

**Files:** Test: `tests/pg-fence.test.ts` (group
`platform`).

Setup (`beforeAll`): as the owner, in
`ownerTransaction`, create schema `fa_test_<…>_platform`,
table `fa_scratch (id int PRIMARY KEY, v text)` with rows
1 and 2, `GRANT USAGE` on the schema and `GRANT SELECT
(id), INSERT ON fa_scratch TO fa_api`, and
`fa_scratch_lock(i int) RETURNS SETOF int LANGUAGE sql
VOLATILE SECURITY DEFINER SET search_path FROM CURRENT AS
$$ SELECT id FROM fa_scratch WHERE id = $1 FOR SHARE $$`
with EXECUTE to `fa_api` only. The API client connects
with `search_path` on that schema and
`fetch_types: false` through a raw `postgres()` call in
the test (the product option lands in Task 9).

- [ ] **Step 1: Write the pins.**
  - `SELECT id FROM fa_scratch WHERE id = 1 FOR SHARE`
    as API rejects `42501`; so does `FOR UPDATE`.
  - Lock outlives the call: API `begin`s, runs
    `SELECT fa_scratch_lock(1)`, and holds; the owner's
    `SELECT id FROM fa_scratch WHERE id = 1 FOR UPDATE
    NOWAIT` rejects `55P03`; after API commits, the same
    statement returns one row.
  - As API: `SELECT to_regclass('pairs')` returns null
    and `SHOW server_encoding` returns `UTF8`; `SELECT
    relname FROM pg_class LIMIT 1` rejects `42501`.
  - As root: `has_function_privilege('public',
    'lo_create(oid)', 'EXECUTE')` is false and
    `has_language_privilege('public', 'plpgsql',
    'USAGE')` is false (the role name `public` works).
  - As root: `SELECT oid::regprocedure::text FROM pg_proc
    WHERE proname IN ('lo_creat', 'lo_create',
    'lo_from_bytea', 'lo_import') ORDER BY 1` equals
    `LARGE_OBJECT_CREATORS` sorted; `… WHERE proname LIKE
    'pg\_%advisory\_%'` equals `ADVISORY_LOCK_FUNCTIONS`
    sorted (21).
  - As API: `SELECT lo_create(0)` and `SELECT
    pg_advisory_lock(1)` reject `42501`; `DO $$ BEGIN
    END $$` rejects `42501`.
  - As the owner (inside `ownerTransaction`): `CREATE
    FUNCTION fa_scratch_pl() RETURNS int LANGUAGE plpgsql
    AS $$ BEGIN RETURN 1; END $$` succeeds (gap 1's grant
    back). As root, in a transaction rolled back:
    `REVOKE USAGE ON LANGUAGE plpgsql FROM fa_owner`, then
    `SET LOCAL ROLE fa_owner` and the same CREATE rejects
    `42501` — the pin of why the grant back exists.
- [ ] **Step 2: Run** `./test postgres`. Expected: PASS.
  A FAIL here is a finding: report and stop.
- [ ] **Step 3: Commit.** Subject:
  `Pin the platform facts the fence rests on`.

---

### Task 9: postgres.js connects without the type fetch

**Files:**
- Modify: `api/postgres-client.ts:112-133`
- Test: `tests/pg-fence.test.ts` (group `driver`)

- [ ] **Step 1: Red pin.** `connectPostgres(API_URL)`
  (product options) runs `SELECT 1 AS up` and answers
  `[{ up: 1 }]`; then `end()`.
- [ ] **Step 2: Run** `./test postgres`. Expected: FAIL —
  postgres.js 4.1.1's type fetch reads `pg_type`, which
  is refused, and the rejection is reported as an
  uncaught error in that file. Capture it. Commit.
  Subject: `Pin the api login's connect`.
- [ ] **Step 3: Implement.** `connectPostgres` passes
  `fetch_types: false` to `postgres(url, …)`.
- [ ] **Step 4: Run** `./test postgres`: PASS, and every
  other file still passes (product SQL binds no arrays;
  `$2::jsonb` uses a built-in type).
- [ ] **Step 5: Commit.** Subject:
  `Connect without the driver's type fetch`.

---

### Task 10: Type every pair read as `VisiblePair`

Type-only; no runtime change. Green to green.

**Files:**
- Modify: `api/db.ts:112-228`, `api/store-history-entity.ts`,
  `api/backend-postgres.ts` (read return types),
  `api/backend-buffer-tx.ts`, `api/backend-memory.ts`,
  `api/ledger-seed.ts` (`RehearsalBackend`), and each
  read site `deno check` names (expect `api/head-reads.ts`,
  `api/derive-*.ts`, `api/invitations-domain.ts`,
  `api/memberships.ts`, `api/membership-search.ts`,
  `api/organization-search.ts`, `api/message-store.ts`,
  `api/served-response.ts`, `api/document-family.ts`,
  `api/routes.ts`, `api/authentication.ts:1468`), and
  test files that annotate a read as `MessagePairEntity`.

**Interfaces:**
- Produces, `api/db.ts`:

  ```ts
  export const VISIBLE_PAIR_COLUMNS = [
      'id', 'operation_id', 'path', 'name', 'supersedes',
      'requester_identity_id', 'method', 'response_at',
      'request_hash', 'response', 'response_salt',
      'response_hash',
  ] as const;
  export type VisiblePairColumn =
      typeof VISIBLE_PAIR_COLUMNS[number];
  export type VisiblePair =
      Pick<MessagePairEntity, VisiblePairColumn>;
  ```

- Every `Tx` read (`getById`, `getAll`,
  `getCollectionPairs`, `getDocumentHistory`,
  `getHeadPair`, `getCollectionHeadPairs`,
  `getCollectionHeadPairsContaining`,
  `getCollectionHeadPairsBatch`) returns `VisiblePair`
  (or `| null`, `[]`, `[][]`), not a generic `T`.
  `Tx.append(row: MessagePairEntity)`.
- `EntityStore`'s reads return `VisiblePair`; `append`
  takes `Omit<MessagePairEntity, 'id'>`.
  `DbStores.messagePairs` is that store.
- A product site that needs a fenced field fails to
  type-check. Expected: none (no product code reads
  one; `grep` in Task 1's census over `api server shared
  client web-app` returned nothing). If one does, stop
  and report.

- [ ] **Step 1: Change the types** in `api/db.ts`, then
  run `./test check` and fix each named site by
  replacing `MessagePairEntity` with `VisiblePair` on the
  read side only.
- [ ] **Step 2: Run** `./test validate`: PASS.
- [ ] **Step 3: Commit.** Subject:
  `Type every pair read as the visible pair`.

---

### Task 11: The memory backend answers twelve fields

**Files:**
- Modify: `api/backend-buffer-tx.ts:221-378`
- Test: `tests/ledger-fence-memory.test.ts` (new)

**Interfaces:**
- Produces, in `api/backend-buffer-tx.ts`:
  `visiblePairOf(row: Record<string, unknown>): VisiblePair`
  — a new object with exactly `VISIBLE_PAIR_COLUMNS`.
  Every read in `bufferTx` (and the two head helpers it
  calls) returns `visiblePairOf` copies. `ledgerBuffer()`
  still returns the whole buffer (the statement and the
  owner reader use it).

- [ ] **Step 1: Red pin.** Over `memoryDbAdapter()` with
  one landed PUT carrying an `authorization` line, each
  of the eight reads (through `db.messagePairs` and
  through `db.backend.read`) answers rows whose
  `Object.keys(row).sort()` equals
  `[...VISIBLE_PAIR_COLUMNS].sort()`.
- [ ] **Step 2: Run** `./test` → FAIL in that file only.
  Commit. Subject: `Pin the memory reads to twelve fields`.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** `./test`: PASS. A failure elsewhere
  is a fenced read Task 1 missed: move it to
  `ownerPairsOf` in this commit and name it in the
  report.
- [ ] **Step 5: Commit.** Subject:
  `Project memory reads to the visible pair`.

---

### Task 12: The memory backend hides removed PII

**Files:**
- Modify: `api/backend-buffer-tx.ts`
- Test: `tests/ledger-fence-memory.test.ts`

**Interfaces:**
- Produces: `isHiddenPii(row, rows): boolean` — true
  exactly when `row.name === 'pii'`, `row.path` starts
  `/identities/`, and some row at the same `path` with
  `name === 'pii'` and `method === 'DELETE'` has a later
  `response_at`. Every `bufferTx` read filters it out.
  The statement's head lookup (`ledgerBuffer`) is
  unchanged: a hidden pair is never a head.

- [ ] **Step 1: Red pins** (through HTTP via
  `handleRequest`, as `tests/api-pii-tombstone.test.ts`
  does):
  - PUT PII v1, PUT v2, DELETE, PUT v3:
    `getDocumentHistory('/identities/<id>/', 'pii')`
    answers `[DELETE, v3]` by method; `ownerPairsOf`
    still holds all four.
  - PUT v1, DELETE: history `[DELETE]`; the head is the
    DELETE.
  - Another family (`/flows/…`) after a DELETE keeps its
    full history.
  - PUT v1 (keep its ETag), DELETE, then a conditional
    PUT `If-Match: <v1 ETag>` answers 412 and lands
    nothing.
  - A blind PUT after the DELETE answers 201 and
    supersedes the DELETE.
- [ ] **Step 2: Run** `./test` → FAIL in the hiding
  cases (the 412 and blind cases may already pass;
  they pin the guarantee). Commit. Subject:
  `Pin the memory PII hiding rule`.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** `./test`: PASS. Lines that read
  pre-DELETE PII through a store read must already use
  `ownerPairsOf` (Task 1); move any straggler here.
- [ ] **Step 5: Commit.** Subject:
  `Hide removed PII from memory reads`.

---

### Task 3R: Fold migrate into seed

Operator ruling (ledger, "NO `migrate` verb"): seed, as
`fa_owner` inside its one transaction, creates the absent
`fa_` roles, reduces the database and the schema, runs
the DDL, the fence (from Task 22), and the marker, then
reports `publicHoldings` as information. There is no
`migrate` verb; wipe and reseed is the only upgrade path
(spec decision 9). Tasks 2–6 landed the verb; this task
replaces those commits' work with commits that move it
into seed. No history is rewritten before Task 34's
squash. Tasks 0–12 are executed; this task runs next,
then Task 13.

**Files:**
- Modify: `api/backend-postgres.ts` (`quotedIdentifier`
  moves in; `postDatabaseReduction`; `seedTransaction`),
  `server/postgres-seed.ts` (`publicHoldings` report),
  `server/postgres-migrate.ts` (loses the verb; renamed
  last), `server/main.ts`, `compose.yaml`,
  `bin/compose-lib` (comment), `bin/test-postgres`,
  `deploy` (local branch only), `bin/develop`,
  `bin/measure`, `web-app/app/measure.ts`, every
  Postgres test file that seeds in its own schema (the
  schema is created inside `ownerTransaction`, so
  `fa_owner` owns it, as `pg-fence`'s scratch already
  is)
- Test: `tests/backend-postgres.test.ts`,
  `tests/pg-fence.test.ts` (group `migrate` becomes
  group `seed`), `tests/server-main.test.ts`,
  `tests/compose-healthcheck.test.ts`,
  `tests/build-commit.test.ts`, `tests/test-cli.test.ts`,
  `tests/deploy-cli.test.ts`, `tests/develop-cli.test.ts`,
  `tests/measure-wrapper.test.ts`,
  `tests/measure-cli.test.ts`,
  `tests/postgres-migrate.test.ts` (renamed last)

**Interfaces:**
- `quotedIdentifier(name)` moves, unchanged, from
  `server/postgres-migrate.ts` to
  `api/backend-postgres.ts`: `seedTransaction` lives in
  `api/`, and `api/` never imports `server/`.
  `FA_ROLES`, `POSTGRES_OWNER_ROLE`, and
  `POSTGRES_SCHEMA_FENCE` stay in
  `api/schema-postgres.ts`.
- Produces, `api/backend-postgres.ts`:
  `postDatabaseReduction(tx: SqlClient): Promise<void>`
  — the body `postMigration` had, without its table
  probe: create each absent `FA_ROLES` role
  (`to_regrole(name) IS NULL` first), then `REVOKE
  CONNECT, TEMPORARY ON DATABASE <q> FROM PUBLIC` and
  `GRANT CONNECT ON DATABASE <q> TO fa_api` (`<q>` is
  `quotedIdentifier(current_database())`), then
  `POSTGRES_SCHEMA_FENCE`.
- `seedTransaction` becomes an owner transaction (it is
  the first owner path Task 20 names; Task 20 keeps the
  other three). Its order: `POSTGRES_OWNER_ROLE`,
  `postDatabaseReduction`, `POSTGRES_SCHEMA`, `fn`, the
  marker. Task 22 inserts `postFence` before `fn`.
- `seedMain`, after `seeded`, reads `publicHoldings(sql)`
  and writes one info line per holding (`level: 'info'`,
  `message: 'public holds'`, `holding`), never drift.
- `server/main.ts`: `USAGE` returns to
  `'Usage: fusion-angle serve|seed|wipe\n'`; `migrate` is
  an unknown verb (exit 2).
- `server/postgres-migrate.ts` keeps `publicHoldings`,
  `PublicHolding`, `LARGE_OBJECT_CREATORS`, and
  `ADVISORY_LOCK_FUNCTIONS`; it loses `migrateMain`,
  `postMigration`, `migrateErrorMessage`, its `USAGE`,
  and its `import.meta.main` entry, and its header
  comment names what it now holds. The last commit
  renames it to `server/postgres-holdings.ts` (and
  `tests/postgres-migrate.test.ts` to
  `tests/postgres-holdings.test.ts`), changing only the
  paths and the import specifiers that name them.
- Script orders: up → [wipe] → seed (owner URL) →
  `compose_api_login` → serve or tests.
  - `bin/test-postgres`: `docker compose up -d --wait
    postgres` → `FA_POSTGRES_URL="$FA_POSTGRES_OWNER_URL"
    deno run … server/postgres-seed.ts --bootstrap` (the
    flags `bin/develop`'s seed uses) → `compose_api_login`
    → the test files. The bootstrap seed lands in
    `fa_ledger`'s `public` schema; the test files keep
    their own schemas.
  - `deploy --local`: mint → `up -d --wait postgres` →
    `docker compose build` → `./bin/postgres-wipe
    --postgres local` → `./bin/postgres-seed --postgres
    local "$MODE"` → `compose_api_login` → `up -d --wait
    server`.
  - `bin/develop`: `up -d --wait postgres` → the seed
    (owner URL) → `compose_api_login` → the server (API
    URL).
  - `bin/measure`: mint → `up -d --wait postgres` →
    `measure.ts`; the wrapper no longer runs a migrate or
    a login. `web-app/app/measure.ts` runs, between its
    seed child and its serve child, a login child:
    `MEASURE_API_LOGIN_COMMAND = 'bash'` with
    `measureApiLoginArgs()` =
    `['-c', '. ./bin/compose-lib && compose_api_login']`,
    `cwd` the repository root, bounded by an
    `AbortSignal.timeout` as the seed child is; a failure
    throws `api login failed: exit <code>`. The child
    inherits the wrapper's exported compose names and
    `FA_POSTGRES_API_PASSWORD`; `measure.ts`'s own
    `--allow-env` is unchanged.
  - `compose.yaml` loses the `migrate` service; `seed`,
    `wipe`, and `server` are unchanged.

- [ ] **Step 1: Move `quotedIdentifier`.** Pure move: the
  function leaves `server/postgres-migrate.ts` and lands
  in `api/backend-postgres.ts` byte for byte; importers
  (`server/postgres-migrate.ts`,
  `tests/postgres-migrate.test.ts`) change only their
  specifier. `./test`: PASS. Commit. Subject:
  `Move quotedIdentifier into the Postgres backend`.
- [ ] **Step 2: Red pins for seed's duties.**
  - `tests/backend-postgres.test.ts`, a fake client whose
    `to_regrole` probe answers absent and whose
    `current_database()` answers `fa_ledger`:
    `seedTransaction`'s statement texts, in order, are
    `POSTGRES_OWNER_ROLE`, the role probe, `CREATE ROLE
    fa_api NOLOGIN`, the database read, the REVOKE and
    GRANT on `"fa_ledger"`, `POSTGRES_SCHEMA_FENCE`,
    `POSTGRES_SCHEMA`, then `fn`'s, then the marker. With
    the probe answering present, no `CREATE ROLE` runs.
  - `tests/pg-fence.test.ts`, group `seed`. Each case
    that needs a fresh database uses a scratch one: root
    runs `CREATE DATABASE fa_test_seed_<pid> OWNER
    fa_owner`, the owner connects to it, and root runs
    `DROP DATABASE … WITH (FORCE)` in `finally`, so the
    cluster is left clean.
    - `seed: role and database grants roll back with it`
      (the platform pin, 18.7): in one
      `ownerTransaction` on the scratch database, `CREATE
      ROLE fa_test_rollback_<pid> NOLOGIN`, the REVOKE
      from PUBLIC and the GRANT to `fa_api` on the
      scratch database, then a thrown error. Afterwards
      `to_regrole('fa_test_rollback_<pid>')` is null,
      `has_database_privilege('public', <scratch>,
      'CONNECT')` and `… 'TEMPORARY'` are true, and the
      scratch database's `datacl` is what it was before
      (null, the default: no `fa_api` entry). Root drops
      the role `IF EXISTS` in `finally`.
    - `seed: a failed seed leaves the database as it was`:
      `PostgresBackend.seedTransaction` on the scratch
      database with an `fn` that throws; afterwards the
      scratch `datacl` is unchanged and
      `to_regclass('fa_message_pairs')` is null.
    - `seed: seed reduces the database and the schema`:
      `seedPostgres` (bootstrap) on the scratch database;
      afterwards `to_regrole('fa_api')` is not null;
      PUBLIC holds neither CONNECT nor TEMPORARY on the
      scratch database; `fa_api` holds CONNECT by its own
      `datacl` entry; PUBLIC holds neither USAGE nor
      CREATE on its `public` schema; `fa_api` holds USAGE.
    - `seed: a seed after a wipe creates no role`: count
      `pg_roles` named `fa_%`; on the scratch database,
      `wipePostgres`, then `seedPostgres` (bootstrap); the
      count is unchanged. (Creation from absent is
      exercised by `./test postgres` itself: compose's
      init creates no `fa_api`, and `bin/test-postgres`'s
      seed runs before `compose_api_login`, which needs
      it.)
    - `seed: seed reports what PUBLIC still holds`: run
      `server/postgres-seed.ts --bootstrap` as a child
      with `FA_POSTGRES_URL` the owner's URL on the
      scratch database. The superuser step ran only in
      `fa_ledger`, so the scratch database's PUBLIC still
      holds all four: stderr carries, after `seeded`, four
      `public holds` info lines naming `plpgsql`,
      `large-objects`, `advisory-locks`, and `catalog`,
      and no line at level `error` or `drift`.
  - Run `./test` → FAIL in the backend-postgres case;
    `./test postgres` → FAIL in group `seed`. Capture.
    Commit the two test files. Subject:
    `Pin seed's roles and database reduction`.
- [ ] **Step 3: Implement** `postDatabaseReduction`, the
  owner `seedTransaction`, and `seedMain`'s report.
  `postMigration` calls `postDatabaseReduction` inside
  its `ownerTransaction`, so one copy exists until Step
  5 removes it. Every Postgres test file that seeds in
  its own schema creates the schema inside
  `ownerTransaction`. If a test assumed `fa_ledger`'s
  `public` schema empty, it moves to its own schema;
  name each in the report.
- [ ] **Step 4: Run** `./test` and `./test postgres`:
  PASS. Commit. Subject:
  `Create roles and reduce the database in seed`.
- [ ] **Step 5: Red pins for the scripts.**
  - `tests/server-main.test.ts`: `usage names the three
    verbs` (`assertNotMatch(USAGE, /migrate/)`);
    `dispatch(root, ['migrate'])` resolves 2, as any
    unknown verb; and `no script or compose file names
    migrate`: `deploy`, `test`, every file in `bin/`,
    and `compose.yaml` match neither `/\bmigrate\b/` nor
    `/postgres-migrate/`.
  - `tests/compose-healthcheck.test.ts`: `compose seeds
    and wipes as the owner` over `['seed', 'wipe']`; no
    service is named `migrate`. `compose migrate runs the
    migrate verb on demand` leaves (its covenant left
    with the verb, spec decision 9).
  - `tests/build-commit.test.ts`: the compose build count
    drops back from 4 to 3.
  - `tests/test-cli.test.ts`: `test-postgres seeds and
    logs the api in first` matches, in source order,
    `docker compose up -d --wait postgres`,
    `server/postgres-seed.ts --bootstrap`,
    `compose_api_login`, `tests/pg-fence.test.ts`.
  - `tests/deploy-cli.test.ts`: the local order above;
    `docker compose run --rm migrate` absent.
  - `tests/develop-cli.test.ts`: no call names
    `postgres-migrate.ts`; the seed call precedes the
    `compose_api_login` call, which precedes the server.
  - `tests/measure-wrapper.test.ts`: the wrapper's calls
    are up, the sweep, and down; its source names
    neither `postgres-migrate.ts` nor
    `compose_api_login`.
  - `tests/measure-cli.test.ts`: `measureApiLoginArgs()`
    is the argv above, and `measure.ts`'s source runs
    `MEASURE_SEED_COMMAND`, then
    `MEASURE_API_LOGIN_COMMAND`, then spawns
    `MEASURE_SERVER_ENTRY`.
  - Run `./test` → FAIL in exactly those cases. Capture.
    Commit. Subject: `Pin the scripts without a migrate verb`.
- [ ] **Step 6: Implement.** Remove the verb from
  `server/main.ts` and `server/postgres-migrate.ts`, the
  compose `migrate` service, and the migrate steps in
  `bin/test-postgres`, `deploy`'s local branch,
  `bin/develop`, and `bin/measure`; add `measure.ts`'s
  login child; reword `bin/compose-lib`'s
  `compose_api_login` comment (fa_api exists once seed
  has run). In `tests/pg-fence.test.ts`, group `migrate`
  becomes group `seed`: `a fresh database is seed-next`
  and `a second run answers alike` leave (their
  covenant is the `seed` cases of Step 2, spec decision
  9); the foreign-login, `publicHoldings` re-grant, and
  racing-role cases keep every assertion, drop their
  `postMigration` call, and take the `seed:` prefix.
  `tests/postgres-migrate.test.ts` drops only the cases
  of what left (`migrateErrorMessage`, the verb's usage).
  Never touch a Render branch.
- [ ] **Step 7: Run** `./test validate` and
  `./test postgres`: PASS. `grep -rnw migrate deploy test
  bin compose.yaml` prints nothing. Commit. Subject:
  `Drop the migrate verb for seed`.
- [ ] **Step 8: Rename.** `git mv
  server/postgres-migrate.ts server/postgres-holdings.ts`
  and `git mv tests/postgres-migrate.test.ts
  tests/postgres-holdings.test.ts`; update only the
  import specifiers that name them. `./test`: PASS.
  Commit. Subject:
  `Rename the migrate module to holdings`.

---

### Task 13: A read of a credential's live secrets

**Files:**
- Modify: `api/db.ts`, `api/store-history-entity.ts`,
  `api/backend-buffer-tx.ts`, `api/backend-postgres.ts`,
  `api/ledger-seed.ts` (`RehearsalBackend` delegates)
- Test: `tests/ledger-fence-memory.test.ts`

**Interfaces:**
- Produces: `Tx.getCredentialSecrets(path: string, name: string): Promise<Uint8Array | null>`
  and the same on `EntityStore`
  (`db.messagePairs.getCredentialSecrets`).
  Memory: the head at `(path, name)`; its
  `response_secrets` bytes when the head is a PUT and
  `path` matches `/identities/<x>/credentials/`
  (`^/identities/[^/]+/credentials/$`), else `null`.
  Postgres: `SELECT fa_credential_secrets($1, $2) AS
  secrets` → the bytea or `null`. The function lands in
  Task 22; nothing calls this on Postgres before Task 16,
  and Task 22's oracle pins it.

- [ ] **Step 1: Red pins** (memory): a PUT whose response
  carries an `authentication-info` line, landed at
  `/identities/<id>/credentials/<cid>`, answers its
  secrets bytes; the same pair at `/flows/` answers
  `null`; after a DELETE head, `null`; an absent
  document, `null`.
- [ ] **Step 2: Run** `./test` → FAIL (the method is
  missing: `./test check` fails with TS2339 on
  `getCredentialSecrets` in that file only; `./test`
  runs `--no-check`, so the cases fail at the call).
  Commit. Subject: `Pin the credential secrets read`.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** `./test validate`: PASS.
- [ ] **Step 5: Commit.** Subject:
  `Read a credential's live secrets`.

---

### Task 14: The verifier line's former and parser

**Files:**
- Modify: `shared/http-message/credentials.ts`
- Test: `tests/http-message-credentials.test.ts` (new;
  no file tests this module on its own today)

**Interfaces:**
- Produces:
  - `verifierLine(phc: string): { name: 'authentication-info'; value: string }`
    — value `secret="<phc>"`; throws when `phc` holds
    `"` or `\` or is empty.
  - `verifierOf(secrets: Uint8Array): string | null` —
    the `secret` auth-param of the first
    `authentication-info` line, unquoted; `null` when no
    such line or param.

- [ ] **Step 1: Red pins:**
  `verifierLine('$scrypt$ln=17,r=8,p=1$c2FsdA$aGFzaA')`
  is that value quoted; a round trip through
  `secretBytes([line])` and `verifierOf` returns the PHC;
  `verifierOf` over `set-cookie: a=1\r\n` is `null`;
  over `authentication-info: code="x"\r\n` is `null`;
  `verifierLine('a"b')` throws.
- [ ] **Step 2: Run** `./test` → FAIL. Commit. Subject:
  `Pin the verifier line`.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** `./test`: PASS.
- [ ] **Step 5: Commit.** Subject:
  `Form and parse the verifier line`.

---

### Task 15: Server-formed credential pairs carry the line

Transitional: the body keeps `secret` until Task 18.

**Files:**
- Modify: `api/authentication.ts:1797-1839` (rehash),
  `api/mock-data/seed-message-pairs.ts:1081-1091`,
  `:2413-2440`, `api/mock-data.ts:296-317`,
  `tests/identity-fixtures.ts:210-224`
- Test: `tests/ledger-fence-memory.test.ts`

**Interfaces:**
- Consumes: `verifierLine` (Task 14).
- `formWriteMessagePair`'s existing `responseFields`
  carries `[verifierLine(phc)]`; `splitCredentials`
  hoists it into `responseSecrets`. The seed's pair
  former (`formSeedMessagePair`) gains an optional
  `responseFields` passed through, if it lacks one.
- `formSeedCredentialMessagePairs` and
  `seedIdentityCredential(db, id, cid, fields, secret?)`
  form the line when a secret is given.

- [ ] **Step 1: Red pins:**
  - `postMockDataLoad` over memory: each seeded password
    credential's row (via `ownerPairsOf`) has
    `response_secrets` whose `verifierOf` is a
    `$scrypt$` PHC.
  - Sign-in with a `$pbkdf2-sha256$` credential (seeded
    with `seedIdentityCredential`) lands a rehash pair
    whose `verifierOf(response_secrets)` starts
    `$scrypt$`.
- [ ] **Step 2: Run** `./test` → FAIL. Commit. Subject:
  `Pin the verifier line on server-formed pairs`.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** `./test`: PASS.
- [ ] **Step 5: Commit.** Subject:
  `Store credential verifiers as a secrets line`.

---

### Task 16: Sign-in reads the verifier through the line

**Files:**
- Modify: `api/authentication.ts:1651-1671`, `:1745-1751`
- Test: `tests/api-authentication-authorize.test.ts`

**Interfaces:**
- Consumes: `getCredentialSecrets` (Task 13),
  `verifierOf` (Task 14).
- `currentPasswordSecret` becomes
  `currentPasswordCredential(rows, identityId): IdentityCredentialEntity | null`
  (same reduction, returns the row). Sign-in then reads
  `adapter.messagePairs.getCredentialSecrets(credentialsPrefixFor(identityId), credential.id)`
  and `verifierOf` of it. A `null` at either step takes
  the existing `equalizeFailureTiming` path and the same
  401. The read runs before any transaction.

- [ ] **Step 1: Red pin.** A credential document whose
  body has **no** `secret` (formed with
  `formWriteMessagePair` and `responseFields:
  [verifierLine(phc)]`, landed with `runWrite`) signs in
  with the right password (code issued) and refuses the
  wrong one (401). A credential whose line is absent
  refuses (401).
- [ ] **Step 2: Run** `./test` → FAIL (today the body's
  `secret` is read and is absent). Commit. Subject:
  `Pin sign-in through the verifier line`.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** `./test`: PASS.
- [ ] **Step 5: Commit.** Subject:
  `Read the sign-in verifier from its secrets line`.

---

### Task 17: No served answer carries a verifier

These pin invariants that may already hold. They are
written before Task 18 so that any regression in the
removal shows. If one fails on first run, the fix (keep
the line on a sibling pair, never the served pair) lands
in this task's second commit.

**Files:** Test: `tests/ledger-fence-memory.test.ts`.

- [ ] **Step 1: Pins:**
  - Sign-in with a PBKDF2 credential (rehash path): the
    served `Response`'s headers and body hold no
    `secret=` and no `$scrypt$`.
  - The credential PUT `identities/:id/credentials/:cid`
    answer holds no `authentication-info` line.
  - The seed's credential writes (memory
    `postMockDataLoad`) answer no
    `authentication-info: secret=`: wrap
    `postIdentityCredentialDocumentOp` results through
    `runWrite`'s answer for one seeded credential.
  - An authorization code document's body (via
    `ownerPairsOf`) holds `client_id` and no `code`; a
    refresh token's jti document body holds no JWT
    (`/eyJ[\w-]+\.[\w-]+\.[\w-]+/` absent).
- [ ] **Step 2: Run** `./test`. Expected: PASS (pins). If
  a case fails, commit the pins red (`Pin that no answer
  serves a verifier`) and fix in a second commit
  (`Keep the verifier off served answers`). If all pass,
  one commit, subject `Pin that no answer serves a verifier`.

---

### Task 18: A credential's state holds no secret

Spec decision 6. Retires the "stored credential keeps its
secret" covenant (`tests/api-credential-write-answer.test.ts:44-56`).

**Files:**
- Modify: `shared/types.ts:524-531`,
  `api/validators.ts:555-589`,
  `api/derive-identity-spine.ts:224-238`,
  `api/routes.ts:191`, `:3183-3192`, `:3570-3579`,
  `:3922-3982` (the two `reader: credentialReader(roles)`
  and the PUT's), `api/family-registry.ts:146-155`,
  `api/mock-data/seed-message-pairs.ts:1081-1091`
  (body without `secret`), `client/identity-credentials.ts:16-47`,
  `web-app/app/api-documentation-credentials.ts:51-53`,
  `web-app/app/api-documentation-story.ts:2159-2168`,
  `tests/identity-fixtures.ts`, the generated
  `web-app/api-documentation/`
- Test: `tests/api-credential-write-answer.test.ts`,
  `tests/validators.test.ts`,
  `tests/adapters-identity-credentials.test.ts`

**Interfaces:**
- `IdentityCredentialEntity` is `{ id, identity_id, kind,
  status, at }`.
- `IDENTITY_CREDENTIAL_BODY_KEYS` drops `secret`;
  `assertOnlyKeys` therefore refuses a body carrying it
  (400 at the wire gate).
- `appendCredentialEvent(ctx, identityId, kind, status)`
  — no `secret` parameter; revocation sends none.
- `credentialReader` and `CREDENTIAL_KEY_READ_ROLES`
  leave; the credential routes serve whole (`sees:
  'whole'`, the default).
- `BODY_SECRET_FIELDS` loses `secret`. If the map is
  then empty, delete it and its use in the documentation
  credentials scan, and the test that named it
  (`tests/api-documentation-credentials.test.ts`), in
  this commit.

- [ ] **Step 1: Red pins:**
  - `validateIdentityCredentialEntity({identity_id, kind:
    'password', status: 'revoked', at})` returns those
    four; with `secret: 'x'` it throws.
  - Wire PUT with `secret` answers 400; without it, 201,
    and the answer body's keys are
    `['at','id','identity_id','kind','status']`.
  - `postIdentityCredentialRevocation(ctx, id,
    'password')` sends a body with no `secret` key
    (`tests/fixtures/recording-fetch.ts`).
- [ ] **Step 2: Run** `./test` → FAIL in those cases.
  Commit. Subject: `Pin credential state without a secret`.
- [ ] **Step 3: Implement**, then
  `./bin/generate-api-documentation` (expected `wrote
  web-app/api-documentation`).
- [ ] **Step 4: Run** `./test validate`: PASS.
- [ ] **Step 5: Commit.** Subject:
  `Drop the verifier from credential state`.

---

### Task 19: Retire the unused key reader (gap 5)

The coordinator may drop this task.

**Files:** `api/served-response.ts:54-75`, `:270-300`
(the `keys` branch), `tests/served-response.test.ts:
270-380` (the three `keys` cases; their covenant leaves
with the variant).

- [ ] **Step 1:** `grep -rn "sees: 'keys'\|KeyReadRoles"
  api shared client web-app` → only the definitions.
  Otherwise stop: the variant still has a caller.
- [ ] **Step 2:** Remove the variant and its tests.
  `./test validate`: PASS.
- [ ] **Step 3: Commit.** Subject:
  `Remove the key reader with no caller`.

---

### Task 20: Owner transactions act as `fa_owner`

**Files:**
- Modify: `api/backend-postgres.ts:53-57`, `:121-139`,
  `:141-161`, `:231-237`, `server/postgres-wipe.ts:25-29`
- Test: `tests/backend-postgres.test.ts:202-211`,
  `tests/postgres-wipe.test.ts:35-42`,
  `tests/pg-fence.test.ts` (group `owner`)

**Interfaces:**
- Consumes: `ownerTransaction` (Task 3).
  `seedTransaction` is already an owner transaction
  (Task 3R); this task brings the other three owner
  paths.
- `POSTGRES_DROP_SCHEMA` becomes `'DROP SCHEMA public
  CASCADE;\nCREATE SCHEMA public;\nGRANT ALL ON SCHEMA
  public TO CURRENT_USER;'` (the PUBLIC re-grant leaves).
- `ensureTable`, `deleteSchema`, and `wipePostgres` each
  run inside `ownerTransaction`, as `seedTransaction`
  does since Task 3R.
  `ensureTable`'s root insert runs `queryStatement` on
  the transaction client.

- [ ] **Step 1: Red pins.**
  - `tests/backend-postgres.test.ts:202-211`: the new
    string. (Retires the re-grant pin, spec decision 7.)
  - `tests/postgres-wipe.test.ts`: the fake client's
    `begin` runs and the texts are
    `[POSTGRES_OWNER_ROLE, POSTGRES_DROP_SCHEMA]`.
  - `pg-fence` group `owner`: after `seedPostgres` (mock
    data) on a fresh owner schema,
    `SELECT tableowner FROM pg_tables WHERE tablename =
    'fa_message_pairs'` is `fa_owner`; seed run with
    `API_URL` exits 1 with code `42501` and leaves
    `to_regclass('fa_message_pairs')` null (Review
    Focus 4); `wipeMain` with `API_URL` exits 1.
- [ ] **Step 2: Run** `./test` and `./test postgres` →
  FAIL in those cases. Commit. Subject:
  `Pin owner transactions acting as fa_owner`.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** `./test` and `./test postgres`:
  PASS.
- [ ] **Step 5: Commit.** Subject:
  `Run owner transactions as fa_owner`.

---

### Task 21: The fence's SQL shape is pinned

Memory suite, before the fence exists.

**Files:** Test: `tests/schema-postgres.test.ts` (extend;
create if absent).

- [ ] **Step 1: Pins:**
  - `await sha256Hex(POSTGRES_MESSAGE_PAIRS_TABLE)`
    equals the hex computed on `a1fe159b8` (compute it
    once in this step and paste it; byte-identical, spec
    decision 11).
  - `POSTGRES_FENCE` (import) has no
    `/ALTER\s+TABLE[^;]*\b(ADD|DROP|ALTER|RENAME)\s+COLUMN\b/i`,
    no `/\bUPDATE\s+\w+\s+SET\b/i`, and no
    `/\bDELETE\s+FROM\b/i`. (`FOR UPDATE` and the view's
    `method = 'DELETE'` are not statements and must not
    match.)
  - Every `CREATE` in `POSTGRES_FENCE` names an `fa_`
    object.
- [ ] **Step 2: Run** `./test` → FAIL (`POSTGRES_FENCE`
  missing; `./test check` TS2305 in this file only).
  Commit. Subject: `Pin the fence's SQL shape`.

(Task 22 turns it green.)

---

### Task 22: The fence

**Files:**
- Modify: `api/schema-postgres.ts` (append),
  `api/backend-postgres.ts` (`postFence`; seed calls it)
- Create: `createFencedSchema` /
  `dropFencedSchema` in `tests/fixtures/postgres-logins.ts`
- Modify: every Postgres test file's `beforeAll` /
  `afterAll` to use them (owner client for setup)
- Test: `tests/pg-fence.test.ts` (group `oracle`),
  `tests/pg-boot.test.ts`

**Interfaces:**
- Produces, `api/schema-postgres.ts`:
  - `ORGANIZATION_ROW_FOR_SHARE_BODY` /
    `ORGANIZATION_ROW_FOR_UPDATE_BODY`:
    `SELECT id FROM fa_message_pairs WHERE path =
    '/organizations/' AND name = $1 AND supersedes =
    '00000000-0000-0000-0000-000000000000'::uuid AND
    method = 'PUT' FOR SHARE` (or `FOR UPDATE`). A
    module-level guard throws if `ORGANIZATIONS_PATH !==
    '/organizations/'`, as `BODY_INDEXED_PATH` has.
  - `POSTGRES_FENCE`, one string, in this order:
    1. `POSTGRES_SCHEMA_FENCE` (Task 3).
    2. `ALTER TABLE fa_message_pairs ENABLE ROW LEVEL
       SECURITY;`
    3. The view, exactly spec decision 4's text.
    4. `fa_organization_row_for_share(organization
       text)` and `…_for_update`: `RETURNS SETOF uuid
       LANGUAGE sql VOLATILE SECURITY DEFINER SET
       search_path FROM CURRENT AS $$ <body> $$`.
    5. `fa_credential_secrets(path text, name text)
       RETURNS bytea LANGUAGE sql STABLE SECURITY DEFINER
       SET search_path FROM CURRENT`: the head
       (`method IN ('PUT','DELETE')`, ordered
       `response_at DESC, id DESC`, `LIMIT 1`) at
       `(fa_credential_secrets.path,
       fa_credential_secrets.name)`, its
       `response_secrets` only when its method is `PUT`
       and `fa_credential_secrets.path LIKE
       '/identities/%/credentials/'`. Parameters are
       qualified by the function name: a bare `path`
       binds to the column.
    6. `DROP POLICY IF EXISTS` then `CREATE POLICY` for
       `fa_api_select` (`FOR SELECT TO fa_api USING (NOT
       (name = 'pii' AND left(path, 12) = '/identities/'
       AND EXISTS (SELECT 1 FROM fa_pii_deletes d WHERE
       d.path = fa_message_pairs.path AND d.response_at >
       fa_message_pairs.response_at)))`) and
       `fa_api_insert` (`FOR INSERT TO fa_api WITH CHECK
       (true)`).
    7. `REVOKE ALL ON fa_message_pairs, fa_pii_deletes,
       schema_marker FROM PUBLIC, fa_api;` and `REVOKE
       ALL ON FUNCTION <each of our eight functions by
       signature> FROM PUBLIC, fa_api;`.
    8. `GRANT INSERT ON fa_message_pairs TO fa_api;`,
       `GRANT SELECT (<the twelve>) ON fa_message_pairs
       TO fa_api;`, `GRANT SELECT ON schema_marker TO
       fa_api;`, `GRANT EXECUTE ON FUNCTION
       fa_imf_fixdate, fa_pair_root, fa_message_body_bytes,
       fa_message_body_json, fa_request_id_of (gap 2),
       fa_organization_row_for_share,
       fa_organization_row_for_update,
       fa_credential_secrets (by signature) TO fa_api;`,
       and, only if Step 2's probe needs it, `GRANT
       SELECT ON fa_pii_deletes TO fa_api;`.
- Produces, `api/backend-postgres.ts`:
  `postFence(sql: SqlClient): Promise<void>` —
  `sql.unsafe(POSTGRES_FENCE)`. Its one caller is seed:
  `seedTransaction` runs, in its owner transaction,
  `postDatabaseReduction` (Task 3R), `POSTGRES_SCHEMA`,
  `postFence`, `fn`, the marker. The fence keeps its
  `schema_marker` statements; item 0h removes them when
  it drops the table.
- Produces, `tests/fixtures/postgres-logins.ts`:
  `createFencedSchema(owner: SqlClient, schema: string): Promise<void>`
  — in `ownerTransaction`: `CREATE SCHEMA`, `SET LOCAL
  search_path` to it, `POSTGRES_SCHEMA`, `postFence`,
  `GRANT USAGE ON SCHEMA <schema> TO fa_api` (gap 3).
  `dropFencedSchema(owner, schema)`. `./test postgres`
  runs files serially (no `--parallel`), so the fence's
  `public` ACL statements never race.

- [ ] **Step 1: Red pins** (`oracle`, on a fenced schema;
  the API client connects with that `search_path`; rows
  are landed by the owner with the ledger statement):
  - As API, each rejects `42501`: `SELECT <c> FROM
    fa_message_pairs` for each of the seven fenced
    columns; `SELECT * FROM fa_message_pairs`; `INSERT …
    RETURNING request`; `UPDATE fa_message_pairs SET
    method = 'PUT'`; `DELETE FROM fa_message_pairs`;
    `TRUNCATE fa_message_pairs`; `SELECT id FROM
    fa_message_pairs FOR SHARE` and `FOR UPDATE`;
    `CREATE TEMP TABLE t (i int)`; `CREATE TABLE
    fa_x (i int)`; `SELECT relname FROM pg_class`;
    `SELECT pg_advisory_lock(1)`; `SELECT
    lo_create(0)`; `DO $$ BEGIN END $$`.
  - As API, succeed: `SELECT <the twelve> FROM
    fa_message_pairs`; the product ledger statement
    (`queryStatement` through a `PostgresBackend` on the
    API client) lands a PUT at `/invitations/` (so both
    index functions run, gap 2) and its `INSERT …
    RETURNING id` returns the id; `SELECT * FROM
    fa_organization_row_for_share($1)` inside `begin`,
    and the owner's `FOR UPDATE NOWAIT` on that row
    rejects `55P03` until the API commits; the same for
    `…_for_update`.
  - Boot's root-row gate (item 0h) as API: `SELECT id,
    path, name FROM fa_message_pairs WHERE path =
    '/migrations/' AND name = '0000-root'` returns the
    root row the owner landed, through the row policy.
  - `fa_credential_secrets` as API: at a credentials
    path, the live PUT's secrets; at `/flows/`, `null`;
    after a DELETE head, `null`.
  - Policy reads its view: as API, `SELECT id FROM
    fa_message_pairs WHERE name = 'pii'` succeeds. If
    it rejects `42501` on `fa_pii_deletes`, the grant in
    item 8 is needed; the pin then also asserts `SELECT
    * FROM fa_pii_deletes` returns only `path` and
    `response_at`.
  - `tests/pg-boot.test.ts`: `boot()` with
    `FA_POSTGRES_URL` = `API_URL` (on a seeded fenced
    schema) listens, and `/status` answers 200 (boot's
    `SHOW`, `to_regclass`, and `schema_marker` read as
    `fa_api`).
- [ ] **Step 2: Run** `./test postgres` → FAIL in those
  cases (no fence: `fa_api` holds nothing). Capture,
  including whether the policy-view case names
  `fa_pii_deletes`. Commit. Subject:
  `Pin the api login's fence`.
- [ ] **Step 3: Implement** the interfaces, then switch
  every Postgres test's schema setup to
  `createFencedSchema`. Task 21's pins turn green too.
- [ ] **Step 4: Run** `./test validate` and
  `./test postgres`: PASS, except the backend-read
  cases Task 23 owns (none are written yet, so PASS).
- [ ] **Step 5: Commit.** Subject:
  `Fence the ledger for the api role`.

---

### Task 23: Every read names the visible columns

**Files:**
- Modify: `api/backend-postgres.ts:428-456`
  (`entityOf`), `:530-673` (five reads), `:658-680`
  (`HEAD_COLUMNS`), `:708` (`SELECT *`), `:763`
  (`head.*`)
- Test: `tests/pg-fence.test.ts` (group `reads`)

**Interfaces:**
- One column list per statement, the twelve in
  `VISIBLE_PAIR_COLUMNS` order, `response_at` rendered as
  today. `collectionHeadsSelect`'s lateral selects the
  twelve, and `containingHeadsSelect`'s `DISTINCT ON`
  selects `head.<each of the twelve>`. `selectHead`
  stays `id, method`.
- `entityOf(row): VisiblePair` decodes exactly the
  twelve and throws if any is absent.

- [ ] **Step 1: Red pins.** A `PostgresBackend` on the
  API client, over a seeded fenced schema: each of the
  eight reads answers, and each row's keys equal
  `VISIBLE_PAIR_COLUMNS`. A static pin in
  `tests/backend-postgres.test.ts`:
  `COLLECTION_HEAD_PAIRS_SQL` and
  `COLLECTION_HEAD_PAIRS_CONTAINING_SQL` match neither
  `/SELECT \*/` nor `/head\.\*/`.
- [ ] **Step 2: Run** `./test` and `./test postgres` →
  FAIL (`42501` on `request`). Commit. Subject:
  `Pin reads to the visible columns`.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** `./test validate` and
  `./test postgres`: PASS.
- [ ] **Step 5: Commit.** Subject:
  `Name the visible columns in every read`.

---

### Task 24: Organization locks through the owner's functions

**Files:**
- Modify: `api/backend-postgres.ts:58-72`, `:389-401`,
  `:412-427`, `tests/pg-explain.test.ts:640-680`,
  `tests/pg-races.test.ts`
- Test: `tests/pg-races.test.ts` (`:791`, `:866`,
  `:1051`, `:1085`, `:1107`, `:1144`)

**Interfaces:**
- `ORGANIZATION_ROW_FOR_SHARE_SQL` =
  `'SELECT id FROM fa_organization_row_for_share($1)'`,
  `ORGANIZATION_ROW_FOR_UPDATE_SQL` likewise; both bind
  only the organization. The names stay, so pg-races's
  pausing client (`:418`) still recognizes the text.
- `holdOrganization` and `takeOrganizations` keep their
  refusals on an empty answer.
- `tests/pg-explain.test.ts`: EXPLAIN, as the owner,
  `ORGANIZATION_ROW_FOR_*_BODY` with `[organizationId]`;
  the `LockRows` and index-scan assertions stay.

- [ ] **Step 1: Red pins.** In pg-races: the schema is
  set up as the owner (`createFencedSchema`); `db`'s
  backend and every paused client (`flowSql`, the roster
  client) connect with `API_URL`; the
  `pg_stat_activity` probe and the advisory holder
  (`:619-633`) with `ROOT_URL`; the If-Match holder's
  `FOR UPDATE` (`:701-713`) with `OWNER_URL`. In
  pg-explain: the body EXPLAIN.
- [ ] **Step 2: Run** `./test postgres` → the six
  paused-flow pins FAIL with `42501` (the lock SQL needs
  UPDATE); pg-explain FAILs on the missing body
  constant import if Task 22 named it differently.
  Commit. Subject: `Pin paused flows as the api login`.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** `./test postgres`: PASS, all six
  pins and the rest of pg-races.
- [ ] **Step 5: Commit.** Subject:
  `Take organization locks through owner functions`.

---

### Task 25: The PII policy on Postgres

These pin Task 22's policy through the product, which
needed Tasks 23 and 24 first. Expected PASS on first
run; a FAIL is a policy bug, fixed in this task's second
commit.

**Files:** Test: `tests/pg-fence.test.ts` (group `pii`).

- [ ] **Step 1: Pins** (`handleRequest` over a
  `PostgresBackend` on the API client, seeded fenced
  schema):
  - PUT PII v1, v2, DELETE, v3: as API, `SELECT method
    FROM fa_message_pairs WHERE path = $1 AND name =
    'pii' ORDER BY response_at` is `[DELETE, PUT]`; as
    owner, four rows.
  - `If-Match` naming v1 after the DELETE answers 412.
  - A blind PUT after the DELETE answers 201.
  - As API, after the PII DELETE, the root row
    `/migrations/0000-root` still reads (`id`, `path`,
    `name`) through the policy: the policy hides only
    `pii` rows under `/identities/`.
  - EXPLAIN, as API, of the head read
    (`selectHeadPair`'s text, bound) contains `Index
    Scan Backward using fa_message_pairs_document`.
- [ ] **Step 2: Run** `./test postgres`. Commit. Subject:
  `Pin the PII policy through the api login`.

---

### Task 26: (dropped)

Dropped by operator ruling: no `migrate` verb. The fence
has one caller, seed (Task 22), and wipe and reseed is
the only upgrade path. This task makes no commit. The
number stays so later task numbers hold.

---

### Task 27: Sign-in over the api login

**Files:** Test: `tests/pg-acceptance.test.ts`.

- [ ] **Step 1: Pin.** Over a mock-data seed, a
  `PostgresBackend` on the API client signs in a seeded
  identity (code issued) and refuses a wrong password
  (401). Expected PASS (Tasks 13, 16, 22). Commit.
  Subject: `Pin sign-in over the api login`.

---

### Task 28: ARCHITECTURE.md and SCHEMA.md

**Files:** `ARCHITECTURE.md:526-545` and its roles
section, `SCHEMA.md:170-195`, `TODO.md:4063-4068`.

- [ ] **Step 1:** ARCHITECTURE.md. Reword, do not close:
  - "A raw dump still has verbatim auth messages" → its
    bytes persist in the owner-only ledger, and `fa_api`
    reads none of them (`tests/pg-fence.test.ts`).
  - "Erased PII persists as superseded pairs" →
    "Removed PII persists as superseded pairs in the
    owner-only ledger; `fa_api` reads none of them"
    (`tests/pg-fence.test.ts`,
    `tests/api-pii-tombstone.test.ts`).
  Add a short roles section: `fa_owner` (owns, CREATEROLE,
  every owner transaction `SET LOCAL ROLE fa_owner`),
  `fa_api` (INSERT, SELECT on twelve columns, EXECUTE on
  six named functions), logins per deployment, the host's
  first login and its four revokes, and seed's duties:
  it creates the absent `fa_` roles, reduces the
  database and the schema, applies the fence, and
  reports `publicHoldings`. There is no `migrate` verb;
  wipe and reseed is the only upgrade path.
- [ ] **Step 2:** SCHEMA.md: the roles, the column fence
  (twelve readable, seven fenced), the two policies, the
  view, the three owner functions, and
  `## PII erasure is a tombstone` → `## PII removal is a
  tombstone`.
- [ ] **Step 3:** TODO.md `## Sequencing` (`:4063-4068`):
  the quoted seam becomes the new wording, and "item 0f
  rewords two and closes none" stays.
- [ ] **Step 4: Run** `./test` (lint checks dead paths).
  Commit. Subject: `Document the fenced ledger roles`.

---

### Task 29: AGENTS.md and API.md

**Files:** `AGENTS.md` (the `./bin/serve` env line, the
compose paragraph, `### Operator seed and wipe`'s verbs,
`### Required env is never logged`), `API.md:185-195`.

- [ ] **Step 1:** AGENTS.md: the executable keeps three
  verbs, `serve`, `seed`, and `wipe`; seed, as
  `fa_owner` in its one transaction, creates the absent
  `fa_` roles, reduces the database and the schema,
  applies the fence, and reports what PUBLIC still
  holds; `./bin/serve` needs `FA_POSTGRES_URL` naming an
  `fa_api` login; compose mints three logins and the
  scripts run up → [wipe] → seed → api login → serve.
  The Render lines are item 0i's to write.
  API.md: the credential PUT body is `{identity_id, kind,
  status, at}`, a `secret` is refused, and the verifier
  is server-minted into a response secrets line.
- [ ] **Step 2: Run** `./test`. Commit. Subject:
  `Document the fence's logins and verbs`.

---

### Task 30: Close item 0f

Per TODO.md `## Close protocol` (`TODO.md:4075-4082`).
No pin flips (the two seams are reworded, not closed), so
the protocol's steps reduce to removing the bullet.

**Files:** `TODO.md:91-344`, `AUDIT-PLAN.md` (only if
its `m` counts seams; it does not change).

- [ ] **Step 1:** Before deleting, check two sentences
  of the bullet for another home: the item 7 profile
  sentence and the membership-read sentence. The latter
  is stale (spec "Open for the operator" item 2): the
  membership read omits `organization_name` and
  `invited_by_name`, while organization-nest invitation
  reads join `invitee_name` and `invitee_email` from live
  PII (`api/invitations-domain.ts:500-531`). If item 7's
  bullet (`TODO.md:643`) does not already say it, add the
  corrected sentence there.
- [ ] **Step 2:** Remove the 0f bullet. `grep -n "0f"
  TODO.md` and fix references that now dangle (the chain
  line "0e, 0f, 0g, 0h, 0i" in 0e's/0h's bullets keeps
  its order).
- [ ] **Step 3: Run** `./test`. Commit. Subject:
  `Close the ledger fence item`.

---

### Task 31: Rename `erased` to `deleted` (spec 13a)

Pure rename: identifiers, comments, and test names. No
user-visible text. Not part of it: TypeScript type
erasure at `api/routes.ts:359`, `api/document-family.ts:
34`, `:156`, and "erase the sort chip".

**Files:** `shared/types.ts:498`, `:614-628`,
`client/identities.ts`, `client/members.ts`,
`client/members-union.ts`, `api/member-names.ts:21`,
`api/membership-search.ts:103`, `web-app/app/command-palette.ts`,
`web-app/app/presenters/{flow-designer-view,human-member-detail,identity-detail,identity-list,member}.ts`,
`web-app/members/detail.ts`, `web-app/identities/detail.ts`
(identifiers and comments only), and the tests the
census names.

Census: `grep -rniw "erased" --include=*.ts api shared
client web-app tests server`.

- [ ] **Step 1:** Rename. `detail.html:16`'s sentence is
  user text: leave it for Task 33.
- [ ] **Step 2: Run** `./test validate`: PASS.
- [ ] **Step 3: Commit.** Subject:
  `Rename erased to deleted`.

---

### Task 32: Rename the Erase action to Remove (spec 13b)

Pure rename of identifiers: `buildEraseButton` →
`buildRemoveButton`, `identity-erase-btn` →
`identity-remove-btn`, `confirm-erase-*` →
`confirm-remove-*`, `data-identity-action="erase"` →
`"remove"` (and its `action === 'erase'` reader),
`performErase` → `performRemove`. Visible text unchanged.

**Files:** `web-app/app/presenters/identity-detail.ts:
251-303`, `web-app/identities/detail.html:3-25` (ids and
data attributes only), `web-app/identities/detail.ts:
178-293`, the tests that select them
(`grep -rn "erase" tests --include=*.ts`), and
`tests/browser/` selectors.

- [ ] **Step 1:** Rename. `./test validate` and
  `./test browser` (Layer 2; outside the sandbox as a
  bare command): PASS.
- [ ] **Step 2: Commit.** Subject:
  `Rename the erase action to remove`.

---

### Task 33: Say removed, never erased (spec 13c)

Content change.

**Files:** `web-app/identities/detail.html:11`, `:16`,
`:25`, `web-app/app/presenters/identity-detail.ts:257`,
`web-app/identities/detail.ts:290`, `:293`, the tests
that pin the text.

- "Erase PII" → "Remove PII".
- Dialog title → "Remove personal information?"; its
  sentence says the personal information is removed from
  the application (never "erased" or "deleted").
- Confirm button → "Remove".
- Toasts → "Failed to remove PII" and "Personal
  information removed".

- [ ] **Step 1: Red pins** in
  `tests/presenter-identity-detail.test.ts` and the
  detail page test: the four strings above; no visible
  text matches `/eras/i`.
- [ ] **Step 2: Run** `./test` → FAIL. Commit. Subject:
  `Pin the remove wording`.
- [ ] **Step 3: Change the text.** `./test validate` and
  `./test browser`: PASS.
- [ ] **Step 4: Commit.** Subject:
  `Say personal information is removed`.

---

### Task 34: Verify and squash

- [ ] **Step 1:** `./test validate` (Layer 1): PASS.
- [ ] **Step 2:** `./test postgres`: PASS, with
  `pg-fence` in the run.
- [ ] **Step 3:** `./test validate browser` (Layer 2):
  PASS, run as a bare command outside the sandbox.
- [ ] **Step 4: Note for the operator** (not run here):
  `./bin/measure --check` against a local spawn is the
  second plan check that the head read stays on
  `fa_message_pairs_document` under the policy (spec
  decision 4). The first live Render run is item 0i's
  (spec decision 14).
- [ ] **Step 5: Squash, local only.** One commit per
  feature, never folding a rename into a content change.
  The fence is one feature; Tasks 31, 32, and 33 stay
  three commits (two renames and one content change).
  The spec and plan commits stay as they are. With `P`
  the last plan commit and `F` Task 30's commit:

  ```bash
  git switch -c ledger-fence-squashed P
  git restore --source=F --staged --worktree :/
  git commit -m "Fence the ledger by role" \
      -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
  git cherry-pick <Task 31> <Task 32> <Task 33's two>
  ```

  Then fold Task 33's pin and change into one content
  commit (`git reset --soft HEAD~2` and commit as
  `Say personal information is removed`), and run
  `./test validate` on the tip. Report both branch names; the coordinator decides
  which one lands. Never `-D`, never force-push.

---

## Self-review

- **Spec coverage.** Decision 1–2: Tasks 10, 11, 22, 23.
  Decision 3: Tasks 3, 20. Decision 4: Tasks 12, 22, 25.
  Decision 5: Tasks 22, 24. Decision 6: Tasks 13–18.
  Decision 7: Tasks 2, 3, 8, 9, 20. Decision 8: Tasks 2,
  4. Decision 9: Tasks 3, 3R. Decision 10: Task 22.
  Decision 11: Task 21. Decision 12: Tasks 0, 2, 4–7.
  Decision 13: Tasks 31–33. Verification's oracle list:
  Task 22 (refusals, successes, credential function,
  foreign login in Task 3), Task 25 (PII, 412, EXPLAIN),
  Tasks 3R and 3 (seed's roles and reduction, their
  rollback, `publicHoldings`), and Tasks 22 and 25
  (`fa_api` reads the root row). pg-races: Task 24. Memory parity:
  Tasks 11–13, 16, 18. Docs: Tasks 28–30.
- **Type consistency.** `VisiblePair`,
  `VISIBLE_PAIR_COLUMNS`, `ownerTransaction`,
  `postFence`, `postDatabaseReduction`, `publicHoldings`,
  `getCredentialSecrets`, `verifierLine`, `verifierOf`,
  `createFencedSchema`, `ownerPairsOf`,
  `ownerPairRowsOf` are each defined once and used under
  that name.
