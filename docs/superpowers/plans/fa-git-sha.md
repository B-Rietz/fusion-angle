# FA_GIT_SHA Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use
> superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan
> task-by-task. Steps use checkbox (`- [ ]`) syntax for
> tracking.

**Goal:** Every process reads `FA_GIT_SHA` once at its
entry and refuses to start without a valid one. Serve
proves the value against its embedded log. Every log
line names the build as `gitSha`. Every served page
carries the sha in a `<meta>`, and the client sends
`user-agent: fusion-angle/<sha>` on every API request.

**Architecture:** `readGitSha(read)` is the one reader.
Each verb (serve in `boot`, `seedMain`, and `wipeMain`)
calls it once, after its informational flags. Each
proves the sha against the commit `dispatch` hands it,
through `resolveRunningCommit`. Serve falls back to
the worktree read and resolves its `RunningCommit` once
at boot. `bin/build` records the sha in the build
directory, and `bin/serve` exports it from there. The resolved commit,
now required, flows through `HttpListenOptions` to
`/status`, `/api/status`, the request log, and the
static path's HTML insertion, which replaces the
`.html.gz` sidecars with gzip per response. The page
roots read the meta
with `documentGitSha` and hand the sha to
`createHttpFacade`, which sets the line built by
`shared/user-agent.ts`.

**Tech Stack:** Deno 2.9.8, TypeScript (`strict`,
`noUncheckedIndexedAccess`, `noUnusedParameters`), bash,
Docker Compose, Chrome over CDP for `tests/browser/`.

**Spec:** `docs/superpowers/specs/fa-git-sha-design.md`.
Read it before any task.

## Global Constraints

- Execute only after rebasing onto the finished 0f
  branch, so that 0e and 0f have both landed. Env names
  are 0e's: `FA_POSTGRES_URL`, `FA_PORT`,
  `FA_GIT_COMMIT_LOG` (was `GIT_COMMIT_LOG`), and
  `FA_COMMIT_LOG_BASE64` (was
  `FUSION_COMMIT_LOG_BASE64`). 0e's oracle
  `tests/fa-prefix.test.ts` fails on any env read that
  is neither `FA_` nor a named edge. Line numbers are
  master at `7257da0eb`. Trust the quoted text over the
  number.
- If 0f added verbs (`migrate`, `check`), they receive
  and prove `FA_GIT_SHA` exactly as `seed` and `wipe`
  do in Tasks 3 and 4.
- `FA_GIT_SHA` is never defaulted. There is no `??`, no
  `||`, no git fallback, and no placeholder value
  anywhere, tests included. Tests pass
  `TEST_GIT_SHA` explicitly.
- Refusal texts, verbatim:
  - `missing required env FA_GIT_SHA`
  - `FA_GIT_SHA must be 40 lowercase hex`
  - `FA_GIT_SHA is not the build`, with fields
    `gitSha` and `buildSha`
- The log field is `gitSha`, holding the 40-hex sha.
- Code, logs, records, headers, and the DOM carry the
  full 40-hex sha. A human display shows seven: CSS
  `.git-sha` in a page, and `--short=7` in a script's
  output (spec decision 11).
- Informational flags (`--help`, `-h`,
  `wipe --print-start-command`) answer without
  `FA_GIT_SHA`.
- `bin/serve`'s refusal text, verbatim:
  `Error: dir/ holds no build record FA_GIT_SHA`.
- No `--start-command` or other new file reads
  `RENDER_GIT_COMMIT`. 0e's edge list is unchanged.
- The meta element, verbatim:
  `<meta name="fa-git-sha" content="<sha>">`. It goes
  immediately before the first `</head>`.
- The token is `fusion-angle/<sha>`. The header name is
  lowercase `user-agent`.
- The browser error text is `page names no build`.
- Commits: one concern each, with a single-line
  imperative subject of about 50 chars and no body. The
  trailer is `Co-Authored-By: Claude Opus 5.5
  <noreply@anthropic.com>`.
- Never move and change content in one commit.
- Run `export DENO_DIR="$TMPDIR/deno-dir"` first. Each
  commit passes `./test validate --syntax`. Run
  `./test` at each task's end. Task 6 also runs
  `./test postgres`, and Task 9 runs `./test browser`.
- `api/` is untouched, apart from the import of the
  moved `parseGitSha`, if `api/` has one.
  `requestHandlerFor(commit?)` and `handleRequest`
  keep their shapes (spec decisions 4 and 5).
- Never log `FA_POSTGRES_URL` or the JWT key. The
  redaction pin in `tests/server-main.test.ts`
  ('a failed serve boot redacts POSTGRES_URL') stays
  green.

## Review Focus

1. A value of `FA_GIT_SHA` with a trailing newline or
   uppercase hex (`git rev-parse` piped wrong). Expect
   it refused, not trimmed into acceptance by the gate.
   `parseGitSha` trims today, so `readGitSha` must test
   the raw value with
   `/^[0-9a-f]{40}$/` before any trim. Task 3 pins it.
2. A HEAD request, or a gzip-accepting request, for an
   HTML page. Expect Content-Length to match the bytes
   actually sent, `Content-Encoding: gzip` only when
   the bytes are gzip, and no body on HEAD. Task 7 pins
   both.
3. A page with no `</head>`. Expect it served unchanged,
   with the client then refusing visibly through
   `page names no build`. Task 7 pins the unchanged
   bytes, and Task 8 pins the refusal.
4. An empty `RENDER_GIT_COMMIT` on Render, or an empty
   `FA_GIT_SHA` from compose. Expect a boot refusal, not
   a start. Task 3's malformed-value test covers `''`.
5. A stale tab after a redeploy. Expect it to keep
   sending its own document's sha: the client reads the
   meta once per page load and never refetches it.
   Task 8's `'every API request carries the build
   user-agent'` pins it: three requests from one
   transport all send the sha it was built with, and
   nothing in `client/` reads the document.

---

### Task 1: Move the git sha parser to shared

**Files:**
- Create: `shared/git-sha.ts`, holding `parseGitSha` and
  the `GIT_SHA` regex moved verbatim from
  `server/git-sha.ts:15,24-31`
- Modify: `server/git-sha.ts`, which imports it back,
  and each importer of `parseGitSha`
- Test: `tests/git-sha.test.ts`, import path only

**Interfaces:**
- Produces: `parseGitSha(text: string): string |
  undefined` from `shared/git-sha.ts`

- [ ] **Step 1:** Move the function and its regex. Change
  no byte of either body.
- [ ] **Step 2:** Run `./test validate --syntax` and
  `./test`. Expect PASS.
- [ ] **Step 3:** Commit `Move the git sha parser to
  shared`.

### Task 2: Supply FA_GIT_SHA from every launcher

The value is set before anything reads it, so the tree
stays green when Task 3 starts refusing.

**Files:**
- Modify: `bin/compose-lib` (`mint_compose_env`): export
  `FA_GIT_SHA="$(git rev-parse HEAD)"`.
- Modify: `compose.yaml`:
  - Add `FA_GIT_SHA: ${FA_GIT_SHA:?required}` to the
    `server`, `seed`, and `wipe` environments.
  - Add `entrypoint: [./render-out/fusion-angle,
    serve]` to `server`.
- Modify: `Dockerfile` runtime `CMD`:
  `["sh", "-c", "cd render-out && FA_GIT_SHA=\"$RENDER_GIT_COMMIT\" exec ./fusion-angle serve"]`.
  No other file reads `RENDER_GIT_COMMIT` anew, and
  0e's edge list is unchanged.
- Modify: `bin/develop`:
  - Export `FA_GIT_SHA="$(git rev-parse HEAD)"` beside
    `FA_GIT_COMMIT_LOG` (`:134`), on every start and
    every Return.
  - Add it to `ALLOW_ENV` (`:58-73`), and to the
    `--allow-env` of its `server/postgres-seed.ts` run
    (`:270-273`).
- Modify: `measure.ts`: set it from
  `git rev-parse HEAD` in the serve env (`:624-630`) and
  in the seed env (`:571-575`).
- Modify: `bin/build`:
  - Add `FA_GIT_SHA` to `deno compile --allow-env`.
  - Write `${COMMIT_LOG%% *}` plus a newline to
    `$BUILD_DIR/FA_GIT_SHA`, beside `fusion-angle`, so
    the ZIP and `render-out/` both carry it.
- Modify: `bin/serve`:
  - After its secret checks (`:37-46`), read
    `"${DIR}FA_GIT_SHA"` with `read -r`.
  - Unless the value matches `^[0-9a-f]{40}$`, print
    `Error: dir/ holds no build record FA_GIT_SHA` and
    exit 1.
  - Otherwise `export FA_GIT_SHA` from it, overwriting
    any ambient value.
  - Any sha it prints for a human is the first seven
    characters (spec decision 11).
- Test: `tests/fa-git-sha-edges.test.ts` (new),
  `tests/develop-cli.test.ts`,
  `tests/serve-cli.test.ts`, and
  `tests/build-commit.test.ts`

- [ ] **Step 1: Write the failing tests**
  - `'compose hands FA_GIT_SHA to every binary service'`:
    parse `compose.yaml` with `@std/yaml`.
    - For each of `server`, `seed`, and `wipe`, assert
      `environment.FA_GIT_SHA ===
      '${FA_GIT_SHA:?required}'`.
    - Assert `services.server.entrypoint` deep-equals
      `['./render-out/fusion-angle', 'serve']`.
  - `'Render maps its commit at the runtime CMD'`: the
    Dockerfile's runtime `CMD` contains
    `FA_GIT_SHA=\"$RENDER_GIT_COMMIT\"`.
  - `'the compiled binary may read FA_GIT_SHA'`:
    `bin/build`'s `--allow-env` list contains
    `FA_GIT_SHA`.
  - `'mint_compose_env exports HEAD as FA_GIT_SHA'`:
    run `bash -c '. bin/compose-lib; mint_compose_env
    8080; printf %s "$FA_GIT_SHA"'`. Assert stdout
    equals `git rev-parse HEAD`.
  - Extend the child-env test in
    `tests/develop-cli.test.ts` (near `:256`): the
    child's `FA_GIT_SHA` equals `git rev-parse HEAD`.
  - In `tests/build-commit.test.ts`, `'the build
    records its full sha'`: after the build that file
    already runs, `<dir>/FA_GIT_SHA` holds the embedded
    log's head sha (40 hex) and one newline.
  - In `tests/serve-cli.test.ts`, with both secrets
    set:
    - `'serve refuses a bundle with no build record'`:
      exit 1, and stderr matches
      `/no build record FA_GIT_SHA/`.
    - `'serve refuses a malformed build record'`: the
      record holds `abc`. Expect the same refusal.
    - `'serve exports the recorded build'`: a temp
      `dir/` holds a valid record and a stub
      `fusion-angle` that prints `$FA_GIT_SHA`. Run
      with an ambient `FA_GIT_SHA` that differs. stdout
      holds the record's sha, not the ambient one.
- [ ] **Step 2:** Run `deno test --frozen --allow-all
  tests/fa-git-sha-edges.test.ts
  tests/develop-cli.test.ts tests/serve-cli.test.ts
  tests/build-commit.test.ts`. Expect each new
  assertion to FAIL.
- [ ] **Step 3:** Make the edits listed under Files.
- [ ] **Step 4:** Run the same command. Expect PASS.
  Then run `./test`, and expect PASS.
- [ ] **Step 5:** Commit `Supply FA_GIT_SHA from every
  launcher`.

### Task 3: Refuse a run without FA_GIT_SHA

**Files:**
- Modify: `server/git-sha.ts`: add `readGitSha`.
- Modify: `server/boot.ts` (`boot`): after the argv
  refusal (`:97-99`), and before `readListenEnv` or any
  connection, call `readGitSha(read)`. Thread the sha
  to `listenHttp`'s caller for Tasks 4 to 6.
- Modify: `server/postgres-seed.ts` (`seedMain`) and
  `server/postgres-wipe.ts` (`wipeMain`):
  - After the informational branches (seed's
    `parsed.kind === 'help'`; wipe's `--help`/`-h` and
    `--print-start-command`, `:49-60`), call
    `readGitSha((name) => Deno.env.get(name))`. Do it
    before the `FA_POSTGRES_URL` read.
  - Their JSON lines (seed `:98` and `:127`, wipe
    `:79`) gain `gitSha` once it is read.
  - Add both refusal texts to each one's safe-message
    set, so `wipe failed` does not mask them (`wipe`
    passes `new Set()` today).
- Modify: `server/postgres-gate.ts`: add both refusal
  texts to `SAFE_BOOT_MESSAGES` (`:94-99`).
- Modify: each test that spawns `dispatch`, the binary,
  or a host script with an env, and reaches past the
  informational flags:
  - `tests/server-main.test.ts`
  - `tests/develop-cli.test.ts`
  - `tests/measure-cli.test.ts`
  - `tests/git-sha.test.ts:224,294`
  - `tests/build-commit.test.ts`

  Each passes `FA_GIT_SHA: TEST_GIT_SHA`, or the real
  HEAD where the child embeds the real log.
- Create: `tests/fixtures/running-commit.ts`:
  - It exports
    `TEST_GIT_SHA = '0123456789abcdef0123456789abcdef01234567'`
    and `TEST_COMMIT: RunningCommit = { sha:
    TEST_GIT_SHA }`.
  - Add a line for it to AGENTS.md's fixture list.

**Interfaces:**
- Produces: `readGitSha(read: (name: string) => string
  | undefined): string`
- Produces: `TEST_GIT_SHA` and `TEST_COMMIT`

- [ ] **Step 1: Write the failing tests** in
  `tests/git-sha.test.ts`:
  - `'readGitSha requires FA_GIT_SHA'`: a reader
    answering `undefined` throws
    `missing required env FA_GIT_SHA`.
  - `'readGitSha refuses a malformed sha'`: each of
    `''`, `TEST_GIT_SHA.toUpperCase()`,
    `TEST_GIT_SHA + '\n'`, and `TEST_GIT_SHA.slice(1)`
    throws `FA_GIT_SHA must be 40 lowercase hex`.
  - `'readGitSha reads FA_GIT_SHA by name'`: it returns
    `TEST_GIT_SHA`, and the reader saw exactly
    `['FA_GIT_SHA']`.
- [ ] **Step 2: Write the failing spawn tests** in
  `tests/server-main.test.ts`:
  - `'a boot without FA_GIT_SHA refuses before
    connecting'`: run the redaction test's `deno eval`
    program with `FA_POSTGRES_URL=LEAKY_URL` and no
    `FA_GIT_SHA`.
    - Exit is 1.
    - stderr's one JSON line has
      `message === 'missing required env FA_GIT_SHA'`.
    - stderr does not contain `LEAKY_SECRET`.
  - `'seed without FA_GIT_SHA refuses'` (args
    `['seed', '--mock-data']`) and `'wipe without
    FA_GIT_SHA refuses'` (args `['wipe']`): exit 1,
    the refusal text on stderr, and no `LEAKY_SECRET`.
  - `'help answers without FA_GIT_SHA'`: with no
    `FA_GIT_SHA`, each of `['seed', '--help']`,
    `['wipe', '--help']`, and
    `['wipe', '--print-start-command']` exits 0 and
    prints its usual stdout.
- [ ] **Step 3:** Run `deno test --frozen --allow-all
  tests/git-sha.test.ts tests/server-main.test.ts`.
  Expect the new tests to FAIL, except
  `'help answers…'`, which passes today and guards the
  change.
- [ ] **Step 4:** Implement as listed under Files.
  `readGitSha` tests the raw string against
  `/^[0-9a-f]{40}$/` and does not trim.
- [ ] **Step 5:** Run `./test`. Expect PASS.
- [ ] **Step 6:** Commit `Refuse a run without
  FA_GIT_SHA`.

### Task 4: Prove FA_GIT_SHA against the build

**Files:**
- Modify: `server/git-sha.ts`:
  - Add `resolveRunningCommit`.
  - Export `class BuildMismatch extends Error`, with
    readonly `gitSha` and `buildSha`.
- Modify: `server/main.ts` (`dispatch`): pass its
  `commit` to every verb: `main(siteRoot, rest,
  commit)` (as today), `seedMain(rest, commit)`, and
  `wipeMain(rest, commit)`.
- Modify: `seedMain` and `wipeMain`: right after
  `readGitSha`, compute
  `const build = resolveRunningCommit(gitSha, commit)`.
  Their lines use `build.sha`.
- Modify: `server/boot.ts` (`boot`): right after
  `readGitSha`, compute `resolveRunningCommit(gitSha,
  commit ?? await readWorktreeCommit())`. Hand the
  result to `listenHttp` as `commit`.
- Modify: the error writers (boot's `main` catch, and
  the seed and wipe error lines). For a
  `BuildMismatch` they add `gitSha` and `buildSha`.
  `FA_GIT_SHA is not the build` joins each safe-message
  set.
- Test: `tests/git-sha.test.ts`,
  `tests/server-main.test.ts`, and
  `tests/pg-boot.test.ts`

**Interfaces:**
- Consumes: `readGitSha`, `readWorktreeCommit()`, and
  `RunningCommit`.
- Produces: `resolveRunningCommit(gitSha: string, log:
  RunningCommit | undefined): RunningCommit`. It is
  pure:
  - It throws `BuildMismatch` when `log.sha !==
    gitSha`.
  - It returns `log` when they are equal.
  - It returns `{ sha: gitSha }` when `log` is
    undefined.
- Produces: `seedMain(args: readonly string[], commit?:
  RunningCommit)` and `wipeMain(args: readonly
  string[], commit?: RunningCommit)`. These are item
  0h's pattern for `migrate` and `check`.

- [ ] **Step 1: Write the failing tests**
  - `'resolveRunningCommit keeps a log that names the
    build'`: it returns the log it was given.
  - `'resolveRunningCommit refuses a log naming another
    build'`: it throws `BuildMismatch`.
    - `message === 'FA_GIT_SHA is not the build'`.
    - `gitSha === TEST_GIT_SHA`.
    - `buildSha` is the log's sha.
  - `'resolveRunningCommit names the build alone with
    no log'`: it deep-equals `{ sha: TEST_GIT_SHA }`.
  - In `tests/server-main.test.ts`, `'seed from a build
    that is not FA_GIT_SHA refuses'`:
    - The `deno eval` program passes
      `embeddedCommit(<base64 of a one-line log naming
      another sha>)` to `dispatch`, with args
      `['seed', '--mock-data']` and
      `FA_GIT_SHA=TEST_GIT_SHA`.
    - Exit is 1.
    - The stderr line has the mismatch message,
      `gitSha`, and `buildSha`.
    - Add the same test for `['serve']`.
  - In `tests/pg-boot.test.ts`, `'boot refuses a
    worktree that is not FA_GIT_SHA before
    connecting'`:
    - Call `boot` with no commit, with a reader whose
      `FA_GIT_COMMIT_LOG` names another sha, and with
      an unconnectable `FA_POSTGRES_URL`.
    - It rejects with `BuildMismatch`.
- [ ] **Step 2:** Run `deno test --frozen --allow-all
  tests/git-sha.test.ts tests/server-main.test.ts
  tests/pg-boot.test.ts`. Expect FAIL.
- [ ] **Step 3:** Implement as listed under Files.
- [ ] **Step 4:** Run `./test`. Expect PASS.
- [ ] **Step 5:** Commit `Prove FA_GIT_SHA against the
  build`.

### Task 5: Require the running commit on the listener

**Files:**
- Modify: `server/http-server.ts`:
  - `HttpListenOptions.commit` becomes
    `readonly commit: RunningCommit`.
  - `/status` (`:685-718`) and `systemStatusHandler`
    (`:441`) use it directly. Their 500
    "git sha unavailable" branch goes.
  - Delete `runningCommitFor` and `judgedCommit` from
    `server/git-sha.ts`.
- Modify: `server/status-page.ts`: delete
  `statusUnavailableHtml`.
- Modify: each `listenHttp(` caller in tests:
  - `tests/browser/fixtures.ts:76`
  - `tests/http-*.test.ts`
  - `tests/api-work-orders-query.test.ts:723`

  Each passes `commit: TEST_COMMIT` where it passed
  none.
- Not modified: `api/`. Its no-commit branch serves
  `handleRequest`.
- Test: `tests/http-server.test.ts`,
  `tests/api-status.test.ts`, and
  `tests/git-sha.test.ts`

**Interfaces:**
- Consumes: `TEST_COMMIT`, and the boot-resolved commit
  from Task 4.

- [ ] **Step 1: Write the failing test**
  `'GET /status names a build with no log by its sha
  alone'`: listen with `commit: TEST_COMMIT`. The JSON
  has `git-sha === TEST_GIT_SHA` and no `git-subject`,
  and the status is 200.
- [ ] **Step 2:** Run it. Expect it to FAIL to
  type-check, or to FAIL.
- [ ] **Step 3:** Implement. Then, under TODO.md
  `## Close protocol`, delete the listener tests whose
  behavior is gone, and list each in the task report:
  - `'GET /status reads the worktree when unset'`
  - `'GET /status hides an unacceptable sha'`
  - `'GET /status page hides an unacceptable sha'`
  - `'runningCommitFor judges what it is given'`
  - `'runningCommitFor reads HEAD when given nothing'`
  - `'GET /status with no commit is 500 and probes
    nothing'`, if it drives the listener. If it drives
    `handleRequest`, it stays.

  Keep any assertion that now belongs to
  `readWorktreeCommit` or `commitLogOf` by moving it
  onto that function.
- [ ] **Step 4:** Run `./test`. Expect PASS.
- [ ] **Step 5:** Commit `Require the running commit on
  the listener`.

### Task 6: Name the build on the server's log lines

**Files:**
- Modify: `server/http-server.ts` (`logRequest`,
  `:616-645`): add `gitSha: options.commit.sha`.
- Modify: `server/boot.ts` (`:159-166`): the
  `listening` line gains `gitSha`.
- Not modified: `api/api.ts`'s `console.error` lines
  (spec decision 5).
- Test: `tests/http-server.test.ts` and
  `tests/pg-boot.test.ts`

- [ ] **Step 1: Write the failing tests**
  - `'the request log line names the build'`: capture
    with `log:`, GET `/status`, and assert the line's
    `gitSha === TEST_GIT_SHA`.
  - `'the listening line names the build'`:
    - No Layer 1 test captures boot's real line today.
      The develop and measure tests stub it, at
      `develop-cli.test.ts:232` and
      `measure-cli.test.ts:333`.
    - Add the test to `tests/pg-boot.test.ts`, which
      runs under `./test postgres`, booting `main`
      against the suite's database. Spawn as
      `server-main.test.ts` does.
    - Assert that the line's `gitSha === TEST_GIT_SHA`.
- [ ] **Step 2:** Run them. Expect FAIL.
- [ ] **Step 3:** Implement as listed under Files.
- [ ] **Step 4:** Run `./test` and `./test postgres`.
  Expect PASS.
- [ ] **Step 5:** Commit `Name the build on the server's
  log lines`.

### Task 7: Name the build in every served page

**Files:**
- Create: `server/build-meta.ts`, with
  `withBuildMeta(html: string, gitSha: string):
  string`.
- Modify: `web-app/app/hash-static.ts` (`gzipDest`,
  around `:313`): skip `.html`. Every other asset keeps
  its `.gz` sidecar.
- Modify: `server/http-server.ts` (`serveStatic` `:451`,
  `serveMiss` `:546`). For `text/html`:
  - Read the file and serve `withBuildMeta(text,
    options.commit.sha)`.
  - When the request accepts gzip (the existing test at
    `:485-511`), gzip those bytes with
    `CompressionStream('gzip')`, collected whole, and
    set `Content-Encoding: gzip` and the `Vary` the
    sidecar path sets today.
  - `Content-Length` is the sent bytes' length. HEAD
    sends no body.
- Test: `tests/build-meta.test.ts` (new),
  `tests/hash-static.test.ts`, and
  `tests/http-server.test.ts`

**Interfaces:**
- Produces: `withBuildMeta`. Its meta is consumed by
  Task 8's `documentGitSha`.

- [ ] **Step 1: Write the failing tests**
  - `'withBuildMeta names the build before </head>'`:
    `withBuildMeta('<html><head><title>t</title></head><body></body></html>',
    TEST_GIT_SHA)` equals the same string with the
    meta element inserted right before `</head>`.
  - `'withBuildMeta inserts once'`: for input with two
    `</head>`, only the first gains the meta.
  - `'withBuildMeta leaves a page with no head'`: the
    input comes back unchanged.
  - `'the build writes no html sidecar'`, in
    `hash-static.test.ts`: after `--gzip`, `x.html` has
    no `x.html.gz`, and `x.<hash>.js` still has its
    `.gz`.
  - `'a served page names the build'`:
    - Listen on a temp static root holding
      `x/index.html`, and GET `/x/` with no
      `Accept-Encoding`.
    - The body has exactly one
      `meta[name="fa-git-sha"]`, with content
      `TEST_GIT_SHA`.
    - `Content-Length` equals the body's byte length.
  - `'a gzip page names the build'`:
    - The same GET, with `Accept-Encoding: gzip`.
    - `Content-Encoding` is `gzip`, and `Vary` includes
      `Accept-Encoding`.
    - `Content-Length` equals the compressed length.
    - The decompressed body has the meta.
  - `'HEAD of a page sends its built length'`: the
    header matches the GET's length, and there is no
    body.
  - `'the not-found page names the build'`: a document
    navigation to a missing path gets the meta.
  - `'an asset is served byte for byte'`: a `.js` file,
    and its gzip sidecar, are served unchanged.
- [ ] **Step 2:** Run `deno test --frozen --allow-all
  tests/build-meta.test.ts tests/hash-static.test.ts
  tests/http-server.test.ts`. Expect FAIL.
- [ ] **Step 3:** Implement as listed under Files.
- [ ] **Step 4:** Run `./test`. Expect PASS.
- [ ] **Step 5:** Commit `Name the build in every served
  page`.

### Task 8: Send the build as the client's user-agent

**Files:**
- Create: `shared/user-agent.ts`, with
  `userAgentOf(gitSha: string): string`
- Modify: `client/http-facade.ts`:
  - `createHttpFacade(origin, fetch, gitSha)` (`:232`).
  - `requestHeaders` (`:193-212`) sets `'user-agent':
    userAgentOf(gitSha)` on every request.
- Create: `web-app/app/document-git-sha.ts`, with
  `documentGitSha(document: Pick<Document,
  'querySelector'>): string`. It reads
  `meta[name="fa-git-sha"]`, validates with
  `parseGitSha`, and throws `Error('page names no
  build')` when the meta is missing or malformed.
- Modify: `web-app/app/server-core.ts:23` and
  `web-app/app/root-redirect.ts:25`: pass
  `documentGitSha(document)` to `createHttpFacade`.
- Modify: `tests/client-init.ts`,
  `tests/in-page-facade.ts`, and every other
  `createHttpFacade(` caller: pass `TEST_GIT_SHA`.
- Test: `tests/user-agent.test.ts` (new) and
  `tests/document-git-sha.test.ts` (new)

**Interfaces:**
- Produces: `userAgentOf`, which item 0h consumes.
- Produces: `createHttpFacade(origin: string, fetch:
  typeof globalThis.fetch, gitSha: string):
  HttpTransport`

- [ ] **Step 1: Write the failing tests**
  - `'userAgentOf names the product and the build'`:
    `userAgentOf(TEST_GIT_SHA) ===
    'fusion-angle/' + TEST_GIT_SHA`.
  - `'every API request carries the build user-agent'`
    (in `tests/client-transport.test.ts`, beside its
    `scripted` and `NO_SESSION` harness): build
    `createHttpFacade('http://x', capture,
    TEST_GIT_SHA)` over a `fetch` that records each
    `init.headers`. Send a GET, a PUT, and a POST
    through the transport, as the file's other tests
    do. Each recorded
    request has `user-agent === 'fusion-angle/' +
    TEST_GIT_SHA`.
  - `'the in-process server receives the build
    user-agent'`: through `tests/client-init.ts`'s
    root, with a `handle` that records
    `request.headers.get('user-agent')`, one verb's
    request carries the token.
  - `'documentGitSha reads the page's build'`: a stub
    `querySelector` answering `{ content: TEST_GIT_SHA
    }` returns it.
  - `'documentGitSha refuses a page with no build'`: a
    stub answering `null`, or content `'abc'`, throws
    `page names no build`.
- [ ] **Step 2:** Run `deno test --frozen --allow-all
  tests/user-agent.test.ts
  tests/document-git-sha.test.ts`. Expect FAIL.
- [ ] **Step 3:** Implement as listed under Files.
- [ ] **Step 4:** Run `./test` and `./test api-docs`. If
  the generated documentation now differs, run the
  generator and include its output in this commit.
  Expect PASS.
- [ ] **Step 5:** Commit `Send the build as the client's
  user-agent`.

### Task 9: Pin the browser's view of the build

**Files:**
- Create: `tests/browser/fa-git-sha.test.ts`
- Modify: ARCHITECTURE.md `## KNOWN seams`: add the
  bullet "Chrome replaces the client's user-agent".
  Chrome silently sends its own `User-Agent` on
  `fetch` (crbug.com/571722), so a write from Chrome
  stores Chrome's line, not `fusion-angle/<sha>`. The
  bullet names its pin, and its close is that pin
  flipping red.

- [ ] **Step 1: Write the tests**
  - `'a page names the server's build'`: load a signed-in
    page from `startOrigin()`. Evaluate
    `document.querySelector('meta[name="fa-git-sha"]')
    .content`, and assert it is `TEST_GIT_SHA`.
  - `'Chrome replaces the client user-agent'`: enable
    CDP `Network`, and collect
    `Network.requestWillBeSentExtraInfo` for one
    `/api/` request. Assert its `headers['User-Agent']`
    (or lowercase) is not `'fusion-angle/' +
    TEST_GIT_SHA`, and that it matches `/Chrome\//`.
    Its comment cites the KNOWN seam. Subscribe as
    `tests/browser/fixtures.ts:686` does
    (`session.client.on(…)`, filtered on
    `session.sessionId`); `Network.enable` is already
    sent at `:490`.
- [ ] **Step 2:** Run `./test browser`. Expect the first
  test to PASS (Task 7 already serves the meta). Expect
  the second to PASS, because it pins the seam.
- [ ] **Step 3:** Commit `Pin the browser's view of the
  build`.

### Task 10: Document FA_GIT_SHA

**Files:**
- Modify: AGENTS.md:
  - `./bin/serve` exports `FA_GIT_SHA` from the
    build's `FA_GIT_SHA` record. The operator never
    types it.
  - Under "Required env is never logged", add that
    `FA_GIT_SHA` is required and logged on purpose as
    `gitSha`.
- Modify: ARCHITECTURE.md, the Render Docker paragraph
  (`:85-96`). The runtime `CMD` maps
  `RENDER_GIT_COMMIT` to `FA_GIT_SHA`, and each verb
  proves it against the embedded log.
- Modify: TODO.md: remove item 0g under
  `## Close protocol`, and fix the intro's item count
  and its 0-items sentence.

- [ ] **Step 1:** Make the edits.
- [ ] **Step 2:** Run `./test validate --syntax`. Expect
  PASS.
- [ ] **Step 3:** Commit `Document FA_GIT_SHA`.

### Finish

- [ ] Run `./test validate`. Expect PASS.
- [ ] Run `./test browser`. Expect PASS.
- [ ] Commit, then run `./bin/measure --check` on the
  clean tree. HTML is now gzipped per response (spec
  decision 6). A regression past
  `measurements/budgets.json` is a finding to report.
  Do not rewrite the budget.
- [ ] Report the branch head. Do not squash, merge, or
  push until the master asks.
