# Everything We Own, Named `fa_` Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use
> superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan
> task-by-task. Steps use checkbox (`- [ ]`) syntax for
> tracking.

**Goal:** Every environment variable the system reads or
sets is `FA_*`, every Postgres name and compose project
we own is `fa_*` / `fa-*`, and a memory test fails on
any name outside that prefix and the spec's five edges.

**Architecture:** One oracle file,
`tests/fa-prefix.test.ts`, lands first and red. Each
later task renames one name everywhere it appears —
reader, writer, grant, test pin, living doc — in one
commit, flipping its existing pin red first, so no
commit leaves the tree reading a name nobody sets. The
last task closes TODO.md item 0e.

**Tech Stack:** Deno 2.9.8, TypeScript (`strict`,
`noUncheckedIndexedAccess`), bash, Docker Compose,
Postgres 18.7 (image `postgres:18.7`), postgres.js
4.1.1.

**Spec:** `docs/superpowers/specs/fa-prefix-design.md`.
Read it before any task; decision numbers below are its
`### N.` headings. Line numbers are as of `7257da0eb`;
trust quoted text over a number.

## Global Constraints

- Before every `deno`, `./test`, or `./deploy`:
  `export DENO_DIR="$TMPDIR/deno-dir"`.
- Each commit passes `./test validate --syntax` (prints
  nothing; `echo exit=$?` shows `exit=0`).
- One memory test file runs with `./test`'s flags. Set
  `ONE` in the same Bash call that uses it. Until Task 3
  lands the key's name is `JWT_HMAC_SIGNING_KEY`; from
  Task 3 on, write `FA_JWT_HMAC_SIGNING_KEY` here:

```bash
export DENO_DIR="$TMPDIR/deno-dir"
ONE="env TZ=UTC FA_JWT_HMAC_SIGNING_KEY=test-hmac-signing-key
 deno test --frozen --no-check --sanitize-ops
 --sanitize-resources --allow-all
 --preload ./tests/hmac-test-key.ts
 --preload ./tests/local-storage-stub.ts
 --preload ./tests/session-storage-stub.ts
 --preload ./tests/worker-name-prefix.ts"
$ONE tests/fa-prefix.test.ts
```

- 78-character lines in every linted file (`.ts`,
  scripts, `compose.yaml`, `Dockerfile`; not `.md`).
  4-space indent.
- Commit subject: one line, ≈50 chars, present-tense
  imperative, then a blank line and
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
  No other body. Never push, force-push, `-D`, merge, or
  run `./deploy --render`.
- The rename rule (decision 1): `FUSION_ANGLE_` and
  `FUSION_` become `FA_`; every other name gains `FA_`.
  No shim, no fallback to the old name, no new default.
- Required values are never logged. An error may name
  the variable (`missing required env FA_PORT`), never
  its value.
- Living docs change with their name: `AGENTS.md`,
  `ARCHITECTURE.md`, `README.md`, `SCHEMA.md`,
  `TEST-PLAN.md`, `TODO.md`. Dated history under
  `docs/superpowers/` keeps the names it was written
  with; never edit another spec or plan.
- Out of scope (spec Non-goals): `schema_marker`, the
  `fusion-angle` product name and executable, browser
  keys, BroadcastChannels, temp-dir prefixes, advisory
  labels, `measurements/probes/`, every default a rename
  passes through.
- Docker, Postgres, compose, and servers: never start
  one in a task. `./test postgres`, `./test browser`, and
  `./deploy --local` run only in Task 17, when the
  coordinator says 127.0.0.1:5432 and 8080 are free.

## Review Focus

1. **A reader left on the old name.** A missed site
   reads an unset variable and fails at boot or at a
   test's spawn, often only under compose or Chrome.
   Each task ends with `git grep -nw <old> -- ':!docs'`,
   which must print nothing (TODO.md's 0e bullet aside,
   until Task 17).
2. **A grant that no longer covers its reader.** The
   compiled binary throws `NotCapable` on an ungranted
   read, and memory tests run with `--allow-all`, so
   they never see it. Tasks 2–5 pin the `bin/build` and
   `bin/develop` grant lists in the oracle by asserting
   each `FA_` reader name is in them.
3. **A child spawned with the old name.** Tests that
   blank or set a child's env (`develop-cli`, `test-cli`,
   `serve-cli`, `deploy-cli`, `postgres-gun-cli`,
   `measure-wrapper`, `measure-cli`, `server-main`)
   would pass vacuously if they blanked a name nobody
   reads. The oracle's `env: { … }` shape forces those
   keys to `FA_`.
4. **The boot gate's message allowlist.**
   `server/postgres-gate.ts:115-119` passes messages
   starting `'PORT '` through to the operator; the
   renamed message starts `'FA_PORT '`. Task 4 pins it.
5. **Compose's default project.** `name: fa` must not
   override the three scripts' own projects;
   `COMPOSE_PROJECT_NAME` wins over `name:` in Compose v2.
   Task 16's pins read each script's export.

## File Map

- Create `tests/fa-prefix.test.ts` — the oracle (Task 1).
- Modify, by task: `server/boot.ts`,
  `server/postgres-gate.ts`, `server/postgres-seed.ts`,
  `server/postgres-wipe.ts`, `server/git-sha.ts`,
  `server/develop-main.ts`, `server/throttle.ts`
  (comment), `api/access-token.ts`,
  `api/advisory-lock.ts`, `api/backend-postgres.ts`,
  `api/ledger-statement-sql.ts`,
  `web-app/app/measure.ts`, `web-app/app/measure-cli.ts`,
  `web-app/app/cdp-client.ts`,
  `web-app/app/api-documentation-pins.ts`, `test`,
  `deploy`, `bin/build`, `bin/compose-lib`,
  `bin/develop`, `bin/measure`, `bin/serve`,
  `bin/test-browser`, `bin/test-postgres`,
  `bin/generate-api-documentation`, `compose.yaml`,
  `Dockerfile`, the tests each task names, and the living
  docs above.

---

### Task 1: The oracle, red

**Files:**
- Create: `tests/fa-prefix.test.ts`

**Interfaces:**
- Produces: the file later tasks extend with grant
  assertions. Exported nothing.

- [ ] **Step 1: Survey the platform edge.** Run the
  oracle's shapes (Step 2) by hand over today's tree and
  list every non-`FA_`, non-decision-1 name they find.
  Each is either a spec decision-2 edge name or a
  platform name to add to the platform list. A name that
  is neither is a spec gap: stop and report it to the
  coordinator.

- [ ] **Step 2: Write the tests.** One file, four
  `Deno.test`s, matching
  `tests/root-scripts-exec-deno.test.ts`'s walk (root
  and `bin/` files, `*.md` and binary skipped) plus every
  `.ts` under `api client server shared tests web-app`,
  `compose.yaml`, and `Dockerfile`. Constants:
  - `EDGES`: a `Record<string, readonly string[]>` keyed
    `postgresImage`, `render`, `compose`, `platform`,
    with the spec's decision-2 names verbatim plus Step
    1's platform finds. `PG*` is matched by
    `/^PG[A-Z_]+$/`, only for grant names.
  - Shapes (spec decision 7): TypeScript
    (`Deno.env.(get|set|has|delete)\(\s*['"]X`,
    `process\??\.env\??\.X`, `env\??\.\[\s*['"]X`,
    `requiredEnvBy\(\s*['"]X`, `\bread\(\s*['"]X`, and
    upper-case keys inside an `env:\s*\{…\}` bag); shell
    per unit (`export X`, `X=… cmd` prefixes, default
    expansions of names the unit never assigns, bare
    `$X`/`${X}` of upper-case names the unit never
    assigns; a unit is a script plus what it `.`/`source`s,
    transitively; a file that only others source is not
    its own unit); `--allow-env=` lists, and every
    assignment to a variable a script passes as
    `--allow-env="$VAR"` (`bin/develop`'s `ALLOW_ENV`);
    `compose.yaml` `${X…}` and `environment:` keys;
    `Dockerfile` `ARG`. Join backslash continuations
    first; match the TypeScript shapes against every
    walked file, scripts and `compose.yaml` included.

  Tests:
  1. `'every environment name is FA_ or an edge'` —
     `assertEquals(offenders, [])`, each offender
     rendered `` `${file}: ${name}` ``.
  2. `'every shape finds a known name'` — for each shape,
     at least one hit; pins `FA_POSTGRES_URL` via
     `requiredEnvBy`, `FA_JWT_HMAC_SIGNING_KEY` via
     `process?.env`, `FA_CHROME` via `Deno.env.get`,
     `FA_PORT` in compose's healthcheck grant,
     `FA_COMMIT_LOG_BASE64` as a `Dockerfile` `ARG`,
     `FA_DEVELOP_DIR` as a default expansion in
     `bin/develop`.
  3. `'every Postgres name we create is fa_'` — every
     `CREATE [UNIQUE] (TABLE|INDEX|FUNCTION|VIEW|ROLE|`
     `POLICY|SCHEMA|TRIGGER) [IF NOT EXISTS|OR REPLACE]`
     name in `api/*.ts` and `server/*.ts` starts `fa_`,
     except `schema_marker` (item 0h retires it) and
     `public`; `FA_EVENTS_CHANNEL === 'fa_events'`;
     `api/ledger-statement-sql.ts` notifies
     `'fa_events'`; `compose.yaml` sets
     `POSTGRES_USER: fa_root` and
     `POSTGRES_DB: fa_ledger`; `bin/test-postgres`
     exports `FA_SCHEMA_NAME="fa_test_`.
  4. `'every compose project we start is fa'` —
     `compose.yaml` begins `name: fa`; every
     `COMPOSE_PROJECT_NAME=` and `-p ` value in scripts
     is `fa-develop`, `fa-test-postgres-$$`, or
     `fa-measure-$$`.

- [ ] **Step 3: Run it; expect red.** `$ONE
  tests/fa-prefix.test.ts` (with today's key name).
  Expected: tests 1, 3, 4 fail, test 1 listing every
  decision-1 name; test 2 fails on its `FA_` pins.
  `./test validate --syntax` passes.

- [ ] **Step 4: Commit** `Pin every name we own to the
  fa prefix`.

### Task 2: `FA_POSTGRES_URL`

**Files:** `server/boot.ts:61`,
`server/postgres-seed.ts:68-70`,
`server/postgres-wipe.ts:60-62`,
`web-app/app/measure.ts:430-432`,
`web-app/app/measure-cli.ts`, `bin/serve:9,37-38`,
`bin/compose-lib:19-24`, `bin/build:153`,
`bin/develop` grant, `bin/measure:75`, `compose.yaml`
(`server`, `seed`, `wipe` environment keys), every
`tests/pg-*.test.ts` and `tests/schema-lifecycle.test.ts`
read, `tests/pg-boot.test.ts`, the CLI tests (`serve`,
`deploy`, `develop`, `measure-cli`, `measure-wrapper`,
`postgres-gun`, `server-main`, `test-cli`,
`api-documentation-credentials`), `AGENTS.md`,
`ARCHITECTURE.md`, `TEST-PLAN.md`.

- [ ] **Step 1: Flip the pins.** In
  `tests/pg-boot.test.ts` 'readListenEnv reads by name'
  and its siblings, and in `tests/measure-cli.test.ts:236`,
  write `FA_POSTGRES_URL`; add to the oracle's test 2 an
  assertion that `bin/build`'s and `bin/develop`'s grant
  lists include `FA_POSTGRES_URL`.
- [ ] **Step 2: Run** `$ONE tests/pg-boot.test.ts
  tests/measure-cli.test.ts tests/fa-prefix.test.ts`.
  Expected: the flipped assertions fail.
- [ ] **Step 3: Rename** every site listed. Missing-var
  messages read `missing required env FA_POSTGRES_URL`.
- [ ] **Step 4: Verify.** The step-2 run passes except
  the oracle's remaining names;
  `git grep -nw POSTGRES_URL -- ':!docs'` prints
  nothing; `./test validate --syntax`.
- [ ] **Step 5: Commit** `Read the database URL from
  FA_POSTGRES_URL`.

### Task 3: `FA_JWT_HMAC_SIGNING_KEY`

**Files:** `server/boot.ts:62`, `api/access-token.ts:35`,
`web-app/app/measure.ts:431`,
`web-app/app/api-documentation-pins.ts:77`,
`tests/hmac-test-key.ts`,
`tests/fixtures/replay-pins-key-probe.ts`, `test:40-41`,
`bin/test-browser:33`, `bin/generate-api-documentation:9`,
`bin/compose-lib`, `bin/build`, `bin/develop`,
`bin/measure:75`, `bin/serve:9,41`, `compose.yaml`
server environment, `tests/postgres-wipe.test.ts:58-62`,
`tests/api-documentation-determinism.test.ts:63-66`,
the CLI tests, `README.md`, `AGENTS.md`,
`ARCHITECTURE.md`, `TEST-PLAN.md`.

- [ ] **Step 1: Flip the pins**: `pg-boot`'s name set,
  `postgres-wipe.test.ts`'s absence check, and the
  oracle's grant assertion.
- [ ] **Step 2: Run** those files; expect red.
- [ ] **Step 3: Rename.** `./test` and
  `bin/test-browser` keep their
  `:-test-hmac-signing-key` default under the new name
  (Non-goals). Switch the Global Constraints' `ONE` to
  the new name from here on.
- [ ] **Step 4: Verify** as Task 2, with the old name.
- [ ] **Step 5: Commit** `Read the signing key from
  FA_JWT_HMAC_SIGNING_KEY`.

### Task 4: `FA_PORT`

**Files:** `server/boot.ts:65,71`,
`server/postgres-gate.ts:115-119`,
`web-app/app/measure.ts:629`, `bin/serve:8,25,47,50`,
`bin/develop:71,261,287`, `bin/compose-lib:8-24`,
`bin/build:160`, `compose.yaml:39-54`,
`tests/compose-healthcheck.test.ts:11`,
`tests/pg-boot.test.ts`, `tests/develop-cli.test.ts`,
`tests/server-main.test.ts:86`,
`tests/measure-wrapper.test.ts`, `AGENTS.md`,
`ARCHITECTURE.md`, `TEST-PLAN.md`.

- [ ] **Step 1: Flip the pins**: `compose-healthcheck`
  expects `Deno.env.get('FA_PORT')`; `pg-boot` expects
  `missing required env FA_PORT` and
  `FA_PORT must be an integer`; add a `pg-boot` case that
  `bootErrorMessage` passes `FA_PORT must be an integer
  1-65535` through unchanged.
- [ ] **Step 2: Run**; expect red.
- [ ] **Step 3: Rename.** The gate's prefix becomes
  `'FA_PORT '`. Usage text that names the positional
  argument `PORT` (`bin/develop:12-14`, `deploy:6,29`)
  is an argument name, not a variable: leave it.
- [ ] **Step 4: Verify**; grep `\bPORT\b` in code shows
  only argument names in usage text.
- [ ] **Step 5: Commit** `Read the listen port from
  FA_PORT`.

### Task 5: `FA_TRUSTED_PROXY_HOPS`

**Files:** `server/boot.ts:74`, `server/throttle.ts`
(comment), `bin/build:160`, `bin/develop` grant,
`tests/pg-boot.test.ts`, `ARCHITECTURE.md`.

- [ ] Steps as Task 2: flip `pg-boot`'s name set and
  the grant assertion, run red, rename, verify, commit
  `Read proxy hops from FA_TRUSTED_PROXY_HOPS`.

### Task 6: `FA_MEASURE_PASSWORD`

**Files:** `web-app/app/measure.ts:368-370`,
`web-app/app/measure-cli.ts`, `bin/measure:21,73`,
`tests/measure-cli.test.ts:204-232`.

- [ ] Steps as Task 2: flip `measure-cli`'s grant regex
  to `--allow-env=FA_CHROME,FA_MEASURE_PASSWORD` only
  after Task 7, so here assert
  `/--allow-env=CHROME,FA_MEASURE_PASSWORD/`; run red,
  rename, verify, commit `Read the measure password from
  FA_MEASURE_PASSWORD`.

### Task 7: `FA_CHROME` and `FA_CHROME_DEBUG_URL`

**Files:** `web-app/app/cdp-client.ts:39,48`,
`web-app/app/measure.ts:462`, `bin/measure:20-33,73,75`,
`bin/test-browser:8-30`, `tests/browser/fixtures.ts:397`,
`tests/measure-cli.test.ts:208,232,236`, `AGENTS.md`,
`TEST-PLAN.md`.

- [ ] Steps as Task 2: flip `measure-cli`'s grant
  regexes to `FA_CHROME`; run red; rename both (one
  concern: where Chrome is); messages say
  `set FA_CHROME`; verify; commit `Find Chrome through
  FA_CHROME and FA_CHROME_DEBUG_URL`.

### Task 8: `FA_STATIC_ROOT`

**Files:** `bin/test-browser:38`,
`tests/browser/fixtures.ts:58-65`,
`tests/browser-origin.test.ts:28`.

- [ ] Steps as Task 2, the pin being
  `browser-origin.test.ts`; commit `Name the browser
  bundle root FA_STATIC_ROOT`.

### Task 9: The validate hooks

`FA_MOST_RECENTLY_VALIDATED_SHA_PATH` and
`FA_WORKING_TREE_PORCELAIN`, one concern: `./test
validate`'s stamp hooks.

**Files:** `test:242-246`, `tests/test-cli.test.ts`.

- [ ] Steps as Task 2, the pins being `test-cli`'s
  spawns of `./test validate`; commit `Prefix the
  validate stamp hooks with FA_`.

### Task 10: `FA_COMMIT_LOG_BASE64`

**Files:** `bin/build:55-64`, `bin/compose-lib:22-24`,
`compose.yaml:34,66,83`, `Dockerfile:4`,
`tests/build-commit.test.ts`, `ARCHITECTURE.md`.

- [ ] Steps as Task 2; commit `Rename the commit log
  build argument to FA_`.

### Task 11: `FA_GIT_COMMIT_LOG`

**Files:** `server/git-sha.ts:101,123`,
`server/develop-main.ts:28`, `bin/develop:73,134`,
`tests/git-sha.test.ts:240-243,314`,
`tests/develop-cli.test.ts`.

- [ ] Steps as Task 2; commit `Read the develop commit
  log from FA_GIT_COMMIT_LOG`.

### Task 12: `FA_DEVELOP_DIR`

**Files:** `bin/develop:81`, `tests/develop-cli.test.ts`.

- [ ] Steps as Task 2; commit `Name the develop session
  directory FA_DEVELOP_DIR`.

### Task 13: `FA_SCHEMA_NAME` and the `fa_test_` schema

**Files:** `bin/test-postgres:22`, the ten pg test files
that read it (`pg-acceptance:20-29`,
`pg-identifier-order`, `pg-explain`, `pg-ledger-seed`,
`pg-ledger-store`, `pg-message-plane`,
`schema-lifecycle`, `pg-seed`, `pg-races`,
`pg-standalone-read`), `TEST-PLAN.md:605`.

- [ ] **Step 1: Flip the pin**: the oracle's test 3
  already expects `FA_SCHEMA_NAME="fa_test_`; add the
  same expectation to `tests/test-cli.test.ts` beside
  its `COMPOSE_PROJECT_NAME` match.
- [ ] **Step 2: Run**; expect red.
- [ ] **Step 3: Rename** the variable and the prefix
  together (the fallback in each pg test becomes
  `'fa_test_'`; messages read `invalid FA_SCHEMA_NAME`).
- [ ] **Step 4: Verify**; **Step 5: Commit** `Name the
  test schema FA_SCHEMA_NAME, fa_test_`.

### Task 14: `FA_POSTGRES_PASSWORD`

**Files:** `bin/compose-lib:17-24`, `compose.yaml:2,10`
(the image's `POSTGRES_PASSWORD` key stays, its value
becomes `${FA_POSTGRES_PASSWORD:?required}`),
`tests/develop-cli.test.ts:239`,
`tests/measure-wrapper.test.ts:52`,
`tests/deploy-cli.test.ts`.

- [ ] Steps as Task 2; commit `Mint the compose password
  as FA_POSTGRES_PASSWORD`.

### Task 15: `fa_events`

**Files:** `api/advisory-lock.ts:11`,
`api/backend-postgres.ts:365`,
`api/ledger-statement-sql.ts:229`,
`tests/advisory-lock.test.ts:86`,
`tests/pg-ledger-store.test.ts:265`, `SCHEMA.md:86`,
`TEST-PLAN.md:7558`.

- [ ] **Step 1: Flip the pin**:
  `assertStrictEquals(FA_EVENTS_CHANNEL, 'fa_events')`.
- [ ] **Step 2: Run** `$ONE tests/advisory-lock.test.ts
  tests/fa-prefix.test.ts`; expect red (missing export).
- [ ] **Step 3: Rename** the constant and its value; the
  SQL literal stays a literal (spec decision 4).
- [ ] **Step 4: Verify**; **Step 5: Commit** `Notify on
  the fa_events channel`.

### Task 16: `fa_root`, `fa_ledger`, and compose projects

Two commits, one concern each.

**Files (16a):** `compose.yaml:2,8-9,22,24`,
`bin/compose-lib:19-20`,
`tests/develop-cli.test.ts:501`,
`tests/measure-wrapper.test.ts:84`,
`tests/serve-cli.test.ts:104`,
`tests/server-main.test.ts:66`.

- [ ] **16a Step 1: Flip the pins**: the two URL
  expectations read
  `postgres://fa_root:${…}@127.0.0.1:5432/fa_ledger`.
- [ ] **16a Step 2: Run**; expect red. **Step 3:
  Rename** user and database in compose (image keys,
  URL anchor, `pg_isready -U fa_root -d
  fa_ledger`) and `mint_compose_env`; the inert URL
  literals in `serve-cli` and `server-main` follow.
- [ ] **16a Step 4: Verify**; **Step 5: Commit** `Name
  the compose login and database fa_`.

**Files (16b):** `compose.yaml` (top-level `name: fa`),
`bin/develop:23,260`, `bin/test-postgres:17`,
`bin/measure:77`, `tests/develop-cli.test.ts:443,492,617`,
`tests/test-cli.test.ts:157`,
`tests/measure-wrapper.test.ts:88`, `AGENTS.md`
(`fusion-develop` twice).

- [ ] **16b Step 1: Flip the pins** to `fa-develop`,
  `fa-test-postgres-\$\$`, `/^fa-measure-[0-9]+$/`.
- [ ] **16b Step 2: Run**; expect red. **Step 3:
  Rename**, and add `name: fa` as `compose.yaml`'s
  first line. The fifo paths in `AGENTS.md` stay
  (Non-goals).
- [ ] **16b Step 4: Verify**: the oracle passes whole;
  **Step 5: Commit** `Name every compose project fa`.

### Task 17: Close item 0e, then Layers 1 and 2

**Files:** `TODO.md`.

- [ ] **Step 1:** Remove the 0e bullet (TODO.md:32-82)
  per `## Close protocol`; repoint "(0e)" at
  TODO.md:21, "(item 0e)" at :111 and :356, and the
  Sequencing line, at
  `docs/superpowers/specs/fa-prefix-design.md`; update
  the other bullets' renamed names (`POSTGRES_URL` in
  0g's oracle becomes `FA_POSTGRES_URL`, and so on).
  Commit `Close item 0e`.
- [ ] **Step 2: Layer 1.** `./test validate` passes.
- [ ] **Step 3: Layer 2, when the coordinator clears
  5432 and 8080.** Outside the sandbox:
  `./test postgres`, then `./test browser`, then
  `./deploy --local 8080 --postgres mock-data` reaches
  `/status`; `docker ps` lists `fa-postgres-1` and
  `fa-server-1`; compose down after. Report results; do
  not fix a Layer 2 failure without a red test.
- [ ] **Step 4:** Squash per AGENTS.md only when the
  coordinator asks; report the branch head.
