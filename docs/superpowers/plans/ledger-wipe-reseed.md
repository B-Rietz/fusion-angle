# Ledger wipe and reseed Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use
> superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan
> task-by-task. Steps use checkbox (`- [ ]`) syntax for
> tracking.

**Goal:** Every owner verb on Render runs as a one-off
job on a dedicated owner service, and `./deploy --render
TOKEN --commit SHA --postgres mock-data` wipes and
reseeds the live database with SHA's build, then serves
SHA and proves the seed landed `/migrations/0000-root`. Then TODO.md item 0i closes.

**Architecture:** `discover_render_ids` finds one
Postgres, one Docker web service (WEB), and one Docker
cron job service (OWNER). Every `render jobs create`
targets OWNER with a fixed start command. `deploy`
orders: guard → discovery → auto-deploy off → OWNER
deploy at SHA → wipe → seed (its root line required) →
WEB deploy at SHA → probes → auto-deploy on, each
waited on and named on failure. Red pins first, then
the change; docs; the operator's run; the close-out.

**Tech Stack:** Deno 2.9.8, bash, the Render CLI
(stubbed on `PATH` in tests), `@std/assert`.

**Spec:** `docs/superpowers/specs/ledger-wipe-reseed-design.md`.
Executors read the spec and this plan. Do not reopen
its decisions; Task 1 reconciles it with the landed
0e–0h text and is the only place it may change.

## Execution ground

- Worktree:
  `/Users/tmornini/code/fusion-angle/.worktrees/ledger-wipe-reseed`,
  branch `ledger-wipe-reseed`. Before Task 1 the
  coordinator rebases it onto the finished 0h branch
  (`ledger-migrations`), which carries 0e, 0f, and 0g.
- No task rebases, merges, pushes, or force-pushes, and
  none creates a worktree. No Agent dispatch passes
  `isolation`.
- Never run `./deploy --render` or
  `./bin/render-host-step`, never run a gun with
  `--postgres render`, never call the real `render` CLI,
  never touch a live database. Task 9 is the operator's.
- Do not start Docker, Postgres, or a server, except
  `./test postgres` in Task 8.
- `export DENO_DIR="$TMPDIR/deno-dir"` in its own Bash
  call before any `deno` or `./test` command.
- Under the sandbox, `git commit` in this worktree fails
  on `index.lock` (Operation not permitted); rerun that
  one command outside the sandbox.
- Each commit runs `./test validate --syntax` first.
  Layer 1 (`./test validate`) runs on the dirty tree
  before each green commit and on the squashed branch.
- A red pin commit is lint and type-check green and
  fails only its named cases; capture its run to
  `$TMPDIR/ledger-wipe-reseed/task<N>-red.log`.

## Global constraints

- 78-character lines in every file `./test lint` lints
  (`deploy`, `bin/*`, tests; not `.md`). Four-space
  indent.
- Commit subject: one line, about 50 characters,
  present-tense imperative, no body, then the trailer
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Never move or rename and change content in one commit.
- No secret is echoed, logged, put on a command line, a
  start command, or an assertion message. Errors name a
  variable or an id, never a URL or a key.
- The owner start command is exactly
  `env FA_GIT_SHA=$RENDER_GIT_COMMIT ./render-out/fusion-angle <verb>`
  (seed adds `--mock-data` or `--bootstrap`), held in
  single quotes in bash. No other `$` appears in any
  start command (Render expands `$`).
- Prose says "operator" or "organization admin", never
  bare "admin". `grant` is a verb.
- Commandments touched: I Reliability (no wipe until the
  guard and the owner build pass; each step waited on;
  rerunnable), II Security (no owner credential on WEB;
  no job on WEB), X Atomicity (wipe and seed are each
  one transaction; the command orders them with
  the deploys). Abominations at risk: Unbidden Helper
  Code (no new verb, no `check` or `migrate`, no
  test-only env hooks in scripts) and Swallowed Failures
  (no `|| true` on a Render path; every failure exits 1
  naming its step and id).
- Match the script patterns: argument parsing as in
  `deploy`; inline programs piped to `deno run --frozen
  -` with the narrowest `--allow-read`; `wait_for_job`'s
  shape for any new wait; tests that run scripts through
  `Deno.Command` with a `PATH` stub and blanked secrets,
  as `tests/deploy-cli.test.ts` does.

## Review Focus

- A token that sees two cron services, or none: refuse
  before any deploy, listing them. Task 2.
- A start command that loses its quoting and expands
  `$RENDER_GIT_COMMIT` locally (to empty): Task 2 and
  Task 5 pin the literal `$RENDER_GIT_COMMIT` in the
  recorded argv.
- `deploys create --wait` reporting failure through its
  JSON rather than its exit status: the deploy step
  reads the final status and exits 1 unless it is
  `live`; Task 5's stub answers exit 0 with a failed
  status for one case.
- A failure after the wipe (seed, WEB deploy, probes):
  exit 1 by name, no later step; rerun recovers. Task 5.
- The code-only `--commit` path leaving OWNER on an old
  build: it deploys OWNER first. Task 5.

## Part A: reconcile

### Task 1: Align the spec with the landed chain

**Files:** `docs/superpowers/specs/ledger-wipe-reseed-design.md`

- [ ] Read the landed `fa-prefix-design.md`,
  `ledger-fence-design.md` (decision 14),
  `fa-git-sha-design.md`, `ledger-migrations-design.md`,
  and 0f's compose ordering in `deploy --local`.
- [ ] Replace the Render first-login SQL's role
  statements with 0f's verbatim.
- [ ] Confirm against the rescoped 0f and 0h: the verbs
  are `serve`, `seed`, `wipe` (no `migrate`, no
  `check`); the seed creates absent roles and runs the
  database-level reduction in its one transaction; the
  seed lands `/migrations/0000-root`; whether boot reads
  the root (if so, add it to the spec's Oracle
  verification); whether the seed already prints a root
  line (if so, Task 2a adopts its shape and only pins
  it); 0g's dispatch refuses an empty `FA_GIT_SHA`.
- [ ] If anything changed, `./test validate --syntax`,
  then commit `Align the wipe and reseed spec with the
  fence`. Otherwise no commit.

## Part B: the seed's root line

### Task 2a: Pin and print the seed's root line

**Files:** modify `server/postgres-seed.ts` (and the
seed's landing function if the hash must be returned
from it); create `tests/pg-seed-root-line.test.ts`

- [ ] Red, under `./test postgres`: seeding an empty
  test schema writes exactly one line whose JSON has
  `level: 'info'`, `message: 'seeded'`, `root:
  '/migrations/0000-root'`, and a `pair_hash` equal to
  `SELECT pair_hash FROM fa_message_pairs WHERE path =
  '/migrations/' AND name = '0000-root'` (Task 1 names
  the root's exact columns); it precedes the reveal
  header. Seeding a non-empty schema writes no such
  line. Commit `Pin the seed's root line`.
- [ ] Green: the landing returns the root pair's
  `pair_hash`, read inside the transaction from the row
  it inserted; after commit, the seed main writes the
  line through its existing `write`, stamped with
  `logStampUtc()`, then the reveal. No secret enters the
  line. `./test validate` and `./test postgres` green.
  Commit `Print the root the seed landed`.

## Part B: the owner service

### Task 2: Pin owner discovery and owner jobs

**Files:** create `tests/render-stub.ts` (the shared
stub harness Tasks 2 and 5 use); modify
`tests/postgres-gun-cli.test.ts`,
`tests/postgres-wipe.test.ts`

`tests/render-stub.ts` exports
`renderStubRun(script: string, args: string[], table:
RenderTable): Promise<StubResult>`. It writes a temp
`HOME` with `.render/cli.yaml` (future epoch
`expires_at`, as `homeWithSession`), a stub directory
first on `PATH` holding `render`, `git`, `curl`, and
`docker` stubs, and runs `script` with
`AbortSignal.timeout(20000)`, blanking every URL and key
variable. Each stub appends one line, its name and argv,
to `$STUB_LOG`. `render` answers from `table`, keyed by
its first two words (`postgres list`, `services`,
`deploys create <id>`, `jobs create <id>`, `jobs list`,
`logs`), with an exit status and a stdout per entry;
`jobs create` hands out `job-1`, `job-2`, … in call
order; `jobs list` and `deploys create … --wait`
answer a terminal status at once, so no `sleep` runs.
`git ls-remote` prints the table's SHA; `curl` answers
`301 https://<apex>/` for `www.` hosts, `401` for
`/api/organizations`, else `200`. `StubResult` holds
`status`, `stdout`, `stderr`, and `log: string[]`.

- [ ] Cases on `./bin/postgres-wipe --postgres render
  tok` and `./bin/postgres-seed --postgres render tok
  --mock-data`:
  - services listing one web (`srv-web`, docker) and one
    cron job (`crn-owner`, docker): the `jobs create`
    line names `crn-owner`, never `srv-web`, and its
    start command is the owner start command for the
    verb, with `$RENDER_GIT_COMMIT` literal.
  - zero cron services, and two: exit 1 before any
    `jobs create`; stderr says `expected exactly one
    cron job service, found N` and lists them.
  - the seed's `render restart` names `srv-web`.
- [ ] `render wipe command names the operator tool`
  expects the owner wipe start command, and a new case
  asserts `bin/postgres-lib` contains that exact string.
- [ ] Red: every new case fails.
- [ ] Commit `Pin the Render owner service`.

### Task 3: Run Render owner jobs on the owner service

**Files:** modify `bin/postgres-lib`, `bin/postgres-wipe`,
`bin/postgres-seed`, `server/postgres-wipe.ts`

**Interfaces:**
- Produces: `discover_render_ids` also sets
  `OWNER_SERVICE_ID` (the cron job service; today's
  `OWNER_ID` is the Postgres instance's workspace owner
  and stays as it is); `run_owner_job LABEL TIMEOUT
  VERB [MODE]` creates the job on `OWNER_SERVICE_ID`
  with the owner start command, waits with
  `wait_for_job`, and sets `OWNER_JOB_ID` and
  `OWNER_JOB_START`. `wait_for_job` lists the jobs of
  the service the job was created on.

- [ ] Discovery: also select services whose type is the
  CLI's cron type (`cron_job`; accept `cron` as the web
  check accepts `web`), require exactly one, require
  Docker runtime, print `OWNER_SERVICE_ID` as a third
  line.
- [ ] `run_owner_job` as above; the guns call it in
  place of their inline `render jobs create` blocks. The
  seed's log read, reveal, and `render restart
  "$SERVICE_ID"` stay.
- [ ] `renderWipeStartCommand()` returns the owner wipe
  start command.
- [ ] `./test validate`: green.
- [ ] Commit `Run Render owner jobs on the owner service`.

### Task 3a: Pin the Render host step

**Files:** create `tests/render-host-step.test.ts`,
`tests/pg-render-host-step.test.ts`

**Interfaces** (the program `bin/render-host-step.ts`
exports, for the tests; its `import.meta.main` block
reads the environment, connects, and runs them):
- `type HostStepInputs = { hostUrl: string; ownerUrl:
  string; apiUrl: string }`
- `readHostStepInputs(read: (name: string) => string |
  undefined): HostStepInputs` — throws an `Error` whose
  message names the missing variable.
- `loginOf(url: string, variable: string): { name:
  string; password: string }` — throws naming
  `variable` when the name is not `^fa_[a-z0-9_]+$` or
  the password is empty or not printable ASCII.
- `scramVerifier(password: string, salt: Uint8Array):
  Promise<string>`
- `hostStepStatements(args: { ownerLogin: string;
  apiLogin: string; ownerVerifier: string; apiVerifier:
  string; database: string }): readonly string[]` —
  throws when a verifier is off
  `^SCRAM-SHA-256\$4096:[A-Za-z0-9+/=]+\$[A-Za-z0-9+/=]+:[A-Za-z0-9+/=]+$`.

- [ ] Layer 1 cases:
  - `hostStepStatements` returns, in The host step's
    order, 0f's role statements (Task 1's text), each
    guarded to run only when the role is absent; the two
    `ALTER ROLE … PASSWORD '<verifier>'`; the self-grant
    `WITH SET TRUE, INHERIT FALSE`; `ALTER DATABASE
    "<db>" OWNER TO fa_owner` with the name quoted as an
    identifier (a name holding `"` is doubled); `ALTER
    SCHEMA public OWNER TO fa_owner`; `SET LOCAL ROLE
    fa_owner`; the CONNECT grant to `datadog`,
    `primaryuser`, `render_conn`; `RESET ROLE`; `REVOKE
    SET OPTION FOR fa_owner FROM CURRENT_USER`. No
    statement contains a password.
  - refusals: a verifier off the pattern; a login name
    `fusion_angle`, `FA_X`, and `fa-x`; a password with
    a non-ASCII or control character; each of the three
    variables absent. Each message names the variable
    and contains no value passed in.
  - `scramVerifier('pencil', <16 fixed bytes>)` has
    iterations `4096`, a salt that decodes to those 16
    bytes, and keys that decode to 32 bytes each.
  - the gun's source: `discover_render_ids`, an OWNER
    deploy at the given SHA before `render jobs create
    "$OWNER_SERVICE_ID"`, the start command of spec The
    host step, which contains no `$`.
  - the `Dockerfile`'s runtime stage copies
    `bin/render-host-step.ts`, `deno.json`, and
    `deno.lock` to `./host/`.
- [ ] `./test postgres` case: create a throwaway login
  with `PASSWORD '<scramVerifier(pw, random salt)>'` in
  the test cluster; connecting with `pw` succeeds and
  with another password fails `28P01`; drop the login in
  a `finally`.
- [ ] Red: every case fails.
- [ ] Commit `Pin the Render host step`.

### Task 3b: Add the Render host step

**Files:** create `bin/render-host-step.ts`,
`bin/render-host-step` (bash, mode 755); modify
`Dockerfile`, `test` (lint list)

- [ ] `bin/render-host-step.ts`: the Interfaces above;
  `import.meta.main` reads the three variables through
  `Deno.env.get`, connects to the host URL with
  `fetch_types: false`, `max: 1`, and bounded
  connect and statement timeouts, reads
  `current_database()`, and runs `hostStepStatements`
  inside one `sql.begin`, printing one JSON line per
  statement kind with role and database names only. On
  error it prints `{level: 'error', code, message}` from
  the server error and exits 1; nothing else of the
  error object is printed. The salt is 16 bytes from
  `crypto.getRandomValues`.
- [ ] `bin/render-host-step TOKEN --commit SHA`: the
  guns' argument shape and Render setup
  (`assert_render_cli`, the `origin/master` guard,
  `discover_render_ids`); `deploy_service_at
  "$OWNER_SERVICE_ID" SHA owner` (Task 6 writes it in
  `bin/postgres-lib`; until then this task writes it
  there and Task 6 uses it); `render jobs create
  "$OWNER_SERVICE_ID"` with the spec's start command
  (single-quoted; `--allow-env` names the three
  variables and `bin/build`'s PG* list, or none of
  those if 0e removed them); `wait_for_job` under a
  named timeout; its log through
  `flatten_render_logs`; the revocation line.
- [ ] `Dockerfile` runtime stage:
  `COPY --from=builder /srv/bin/render-host-step.ts
  /srv/deno.json /srv/deno.lock ./host/`.
- [ ] Add `bin/render-host-step` to `./test`'s lint
  list.
- [ ] `./test validate` and `./test postgres`: green.
- [ ] Commit `Add the Render host step`.

## Part C: the one command

### Task 4: Pin the Render deploy's argument rule

**Files:** modify `tests/deploy-cli.test.ts`

- [ ] `deploy --commit plus --postgres exits 1` becomes
  `deploy --render --postgres needs --commit`: run
  `--render tok --postgres mock-data`; expect exit 1,
  usage on stderr, no docker call.
- [ ] Add `deploy usage pairs --commit with --postgres`:
  `--help` stdout carries Task 6's Render lines,
  including `--auto-deploy off|on`.
- [ ] Add: `--render tok --auto-deploy` with `--commit
  abc`, with `--postgres mock-data`, and with no value
  or `maybe`; and `--local 8080 --auto-deploy off`: each
  exits 1 with the usage and no docker call.
- [ ] Red: the usage case and the new `--auto-deploy`
  cases fail (today's parser rejects the flag as
  unknown, which also exits 1 — those pass already and
  stay; the usage case fails).
- [ ] Commit `Pin the Render deploy's argument rule`.

### Task 5: Pin the Render deploy's order

**Files:** create `tests/deploy-render-cli.test.ts`

Uses `renderStubRun('./deploy', ['--render', 'tok',
'--commit', SHA, '--postgres', 'mock-data'], table)`.

- [ ] Happy path: exit 0. The `render` lines, in order:
  `deploys create crn-owner --commit SHA --wait`;
  `jobs create crn-owner` wipe; `jobs create crn-owner`
  seed `--mock-data`; `logs` for the seed job;
  `deploys create srv-web --commit SHA --wait`; then the
  `curl` probes. No line holds `restart`, `migrate`, or
  `check`, and no `jobs create` names `srv-web`. stdout
  holds the root line and the reveal.
- [ ] Each failure exits 1, names its step, and records
  no later step: the OWNER deploy failing (exit 0 with a
  `build_failed` status in its JSON, and nonzero exit),
  the wipe job `failed`, the seed job `failed`, the seed
  job `succeeded` with a log lacking the root line
  (stderr names `/migrations/0000-root`), the WEB deploy
  `update_failed`, and a probe answering 500.
- [ ] SHA unlike `origin/master`: exit 1, no `render`
  line beyond what `assert_render_cli` needs (none).
- [ ] Code-only `--render tok --commit SHA`: `deploys
  create crn-owner … --wait` precedes `deploys create
  srv-web … --wait`; no `jobs create`; no `services
  update`.
- [ ] Auto-deploy in the `--postgres` path: `services
  update srv-web --auto-deploy=false` and `services
  update crn-owner --auto-deploy=false` come after
  `services` (discovery) and before `deploys create
  crn-owner`; `services update … --auto-deploy=true`
  for both come only after the last probe and before
  the revocation line; stdout prints `srv-web auto-deploy
  off`, `crn-owner auto-deploy off`, and later the two
  `commit` lines. In every failure case above, no
  `--auto-deploy=true` line is recorded and stderr's last
  line names `./deploy --render TOKEN --auto-deploy on`
  (the word `TOKEN`, never `tok`).
- [ ] Standalone `--render tok --auto-deploy off`: one
  `services update … --auto-deploy=false` per service,
  WEB first; stdout prints each returned value; exit 0.
  With `on`, the same with `=true` and `commit`. The
  stub returning `commit` after an off request exits 1
  naming the service.
- [ ] Red: every case fails.
- [ ] Commit `Pin the Render deploy's order`.

### Task 6: Order the Render deploy by build

**Files:** modify `deploy`, `bin/postgres-lib`

**Interfaces:**
- Consumes: `discover_render_ids` (`SERVICE_ID`,
  `OWNER_SERVICE_ID`), `run_owner_job`, the seed's
  reveal helpers (`flatten_render_logs`,
  `print_reveal_lines`), from Task 3.
- Produces: `deploy_service_at SERVICE SHA LABEL`
  (create with `--wait -o json`; exit 1 naming LABEL
  unless the final status is `live`), `probe_hosts`,
  and `set_auto_deploy off|on` (for WEB then OWNER:
  `render services update <id> --auto-deploy=false|true
  --confirm -o json`; reads `autoDeployTrigger`, else
  `autoDeploy`, from the returned service with an inline
  program; requires `off`/`no` or `commit`/`yes`;
  prints `<id> auto-deploy <value>`; exits 1 naming the
  service otherwise).

- [ ] Arguments and usage:

```text
Usage: ./deploy --local PORT --postgres mock-data|bootstrap
       ./deploy --render TOKEN --commit SHA
       ./deploy --render TOKEN --commit SHA
                --postgres mock-data|bootstrap
       ./deploy --render TOKEN --auto-deploy off|on
```

  (wrapped within 78 characters). On `--render`,
  `--postgres` requires `--commit`; `--auto-deploy`
  stands alone.
- [ ] Before writing `set_auto_deploy`, run
  `render services update --help` (local, no network)
  and confirm `--auto-deploy` is the boolean the spec
  names; record the CLI version in the commit's test
  comment. Never run it against a service.
- [ ] Standalone `--auto-deploy`: discovery;
  `set_auto_deploy`; revocation line.
- [ ] `probe_hosts`: today's two `for host` loops,
  unchanged in behavior.
- [ ] Code-only path: guard; discovery;
  `deploy_service_at OWNER`; `deploy_service_at WEB`;
  `probe_hosts`; revocation line.
- [ ] `--postgres` path: guard; discovery;
  `set_auto_deploy off`, then set a flag the EXIT trap
  reads: on a nonzero exit while auto-deploy is off, the
  trap's last stderr line is `Error: auto-deploy left
  off on both services; turn it on with ./deploy
  --render TOKEN --auto-deploy on`, and the trap still
  removes `$TMP`; `deploy_service_at OWNER`;
  `run_owner_job` wipe; `run_owner_job` seed MODE, then
  its log through `flatten_render_logs`, require a line
  carrying `"root":"/migrations/0000-root"` (exit 1
  naming it otherwise), print that line, then the
  reveal; `deploy_service_at WEB`; `probe_hosts`;
  `set_auto_deploy on` and clear the flag; revocation
  line. Each
  `run_owner_job` has its own named timeout. Delete the
  trailing calls to the `bin/` guns.
- [ ] AGENTS.md's inline-program count matches
  `grep -c "printf '%s' '" bin/postgres-lib`.
- [ ] `./test validate`: green; Tasks 4 and 5 pass.
- [ ] Commit `Order the Render deploy by build`.
  If the diff reads as two concerns, split the
  auto-deploy functions and the standalone flag into a
  following commit, `Set Render auto-deploy from
  deploy`.

## Part D: docs and gate

### Task 7: Document the owner service and the command

**Files:** modify `AGENTS.md`, `ARCHITECTURE.md`,
`TODO.md`

- [ ] AGENTS.md command list: the Render `--postgres`
  line becomes `./deploy --render TOKEN --commit SHA
  --postgres mock-data|bootstrap`, and
  `./deploy --render TOKEN --auto-deploy off|on` and
  `./bin/render-host-step TOKEN --commit SHA` join it.
- [ ] ARCHITECTURE.md, beside "`./deploy` is the
  operator path": the owner service (what it holds, why
  WEB never runs a job, its Docker Command and yearly
  schedule), the command's order, and the Render host
  step (what it runs as, its inputs, verifiers only),
  beside 0f's compose account.
- [ ] TODO.md item 6: `./deploy --render TOKEN
  --postgres mock-data` gains `--commit SHA`; "seed and
  wipe already run as jobs inside it" names the owner
  service. Do not touch item 0i (Task 10).
- [ ] `./test validate --syntax`; commit `Document the
  Render owner service`.

### Task 8: Squash and gate

- [ ] Squash this branch's 0i commits, local only, as
  the coordinator directs.
- [ ] `./test validate` (Layer 1) on the squashed tree.
- [ ] `./test postgres` once.
- [ ] Report the branch name and head. The operator
  runs `./test validate browser` (Layer 2) and merges.

## Part E: the operator's run and the close-out

### Task 9: The operator's command sequence

The operator's act. No agent runs any of it. `TOKEN` is
a fresh Render API key. Steps 1–3 precede the push;
step 5 is the host step.

1. New → Cron Job, same repository, branch, and region:
   Docker; Docker Command `true` (never empty, never an
   owner verb);
   schedule `0 0 1 1 *`; smallest plan; Auto-Deploy
   **Off**. Environment: `FA_POSTGRES_URL` (internal
   URL, `fa_owner_render`, a fresh `openssl rand -hex 32`
   password); `FA_HOST_POSTGRES_URL` (Render's internal
   database URL); `FA_API_POSTGRES_URL` (step 2's WEB
   value). Its first build is today's `master`; nothing
   runs it.
2. WEB → Environment, **Save only**: `FA_POSTGRES_URL`
   (internal URL, `fa_api_render`, a fresh password), a
   fresh `FA_JWT_HMAC_SIGNING_KEY`, `FA_PORT` (10000
   unless `PORT` says otherwise), `FA_TRUSTED_PROXY_HOPS`
   if set today. Keep the old names.
3. `./deploy --render TOKEN --auto-deploy off`; both
   services print `off`.
4. Merge the chain; push `master`. Nothing deploys.
   `git fetch origin; SHA="$(git rev-parse origin/master)"`.
5. `./bin/render-host-step TOKEN --commit "$SHA"`; it
   deploys OWNER at SHA, runs the host step, and prints
   one line per step. Then owner service → Environment,
   **Save only**: delete `FA_HOST_POSTGRES_URL` and
   `FA_API_POSTGRES_URL`.
6. In the main checkout:

```bash
git fetch origin
SHA="$(git rev-parse origin/master)"
git checkout --detach "$SHA"
./test validate browser
./deploy --local 8080 --postgres mock-data   # rehearse, then Ctrl-C
./deploy --render TOKEN --commit "$SHA" --postgres mock-data
git checkout master
```

   Save the printed sign-ins. Exit 0 is the oracle, and
   it has turned auto-deploy back on for both services
   (`commit`). On a nonzero exit, auto-deploy stays off;
   read the named step and id, and run the same line
   again.
7. WEB → Environment, **Save only**: delete
   `POSTGRES_URL`, `JWT_HMAC_SIGNING_KEY`, `PORT`,
   `TRUSTED_PROXY_HOPS`.
8. Revoke `TOKEN` at the printed link.
9. Report: the exit status and output (sign-ins
    removed), and `/status`'s commit on both hosts.
    Report any Render metrics or management page that
    broke after the cutover.

### Task 10: Close item 0i

After the operator's report shows exit 0.

**Files:** modify `TODO.md`

- [ ] On this branch, rebased onto master: remove the
  0i bullet; fix the critical path's count and its 0i
  sentence; remove every `## Sequencing` mention of 0i
  as pending (Close protocol).
- [ ] `./test validate`; commit `Close the ledger wipe
  and reseed`. The operator merges it.
