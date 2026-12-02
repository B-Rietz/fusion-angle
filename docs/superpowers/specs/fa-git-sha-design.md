# `FA_GIT_SHA`: the build, named once

Branch and worktree `fa-git-sha`. TODO.md item 0g. Line
numbers are master at `7257da0eb`. This item executes
after 0e (`fa-prefix`) and 0f (`ledger-fence`) land.
Today's names below are the ones in the code. This
spec's own lines use 0e's planned names
(`docs/superpowers/specs/fa-prefix-design.md` on
`fa-prefix`, decision 1): `FA_PORT`,
`FA_GIT_COMMIT_LOG` (today `GIT_COMMIT_LOG`), and
`FA_COMMIT_LOG_BASE64` (today
`FUSION_COMMIT_LOG_BASE64`); and, for a database URL,
the two names of `ledger-fence-design.md`, decision 12.
Where 0e lands other names, the landed names win. Trust the quoted text over
the number.

## Intent

The operator wants every running process to name the
commit that built it, so that operating the system can
answer "which build did this?" from any log line or any
stored request. The name
comes from the environment, the way every `FA_` value
does, so `env | grep FA_` shows it. It is never
defaulted, it is read once at boot, and it is carried
from there. It is the one source of the `<sha>` in the
`fusion-angle/<sha>` product token that the client sends
as `user-agent` (RFC 9110 §10.1.5).

## What exists today

- The build embeds the commit log. `bin/build:59-97`
  takes the log from `git rev-parse HEAD`, then from
  `FUSION_COMMIT_LOG_BASE64` (compose), then from
  `RENDER_GIT_COMMIT` with `RENDER_GIT_REPO_SLUG`
  (Render). It writes
  `embeddedCommit('<base64>')` into the generated
  entry `main.ts`, which passes it to
  `dispatch(siteRoot, args, commit?)`
  (`server/main.ts:17`).
- `server/git-sha.ts` parses that log into a
  `RunningCommit` (`shared/system-status.ts:16-24`).
  `envCommit` reads `GIT_COMMIT_LOG`, which
  `bin/develop:134` exports. `readWorktreeCommit`
  falls back to `git log`. `runningCommitFor` runs
  per request at `server/http-server.ts:441`
  (`/api/status`) and `:690` (`/status`). With no
  commit both answer 500 "git sha unavailable".
- Boot reads `ListenEnv` once in `readListenEnv`
  (`server/boot.ts:48-84`). A missing variable throws
  `'missing required env ' + name`
  (`server/postgres-gate.ts:23-31`). `main()` writes
  `{at, level:'error', message}` to stderr and returns
  1 (`server/boot.ts:168-179`). `bootErrorMessage`
  (`server/postgres-gate.ts:123`) lets only known
  prefixes through.
- The request log line is
  `{at, level, method, path, status, latencyMs,
  operationId?, requestId?}` (`logRequest`,
  `server/http-server.ts:616-645`). It carries no build.
- The client's one `fetch` is `client/http-facade.ts:251`.
  Its headers come from `requestHeaders` (`:193-212`).
  `createHttpFacade(origin, fetch)` (`:232`) is built
  by the two page roots (`web-app/app/server-core.ts:23`,
  `web-app/app/root-redirect.ts:25`) and by the test
  root (`tests/client-init.ts:32` over
  `tests/in-page-facade.ts`). Nothing sends
  `user-agent`.
- Pages are static files. `bundle_client`
  (`bin/build-lib:30-131`) composes them, with no
  build constant in them. `web-app/app/hash-static.ts:13-14`
  writes a `.gz` sidecar for each `.html`, and
  `serveStatic` streams the sidecar when the request
  accepts gzip (`server/http-server.ts:485-511`). The
  CSP is `script-src 'self'` (`:73`), so a page can have
  no inline script.
- The production listener answers every API request
  but `/api/status` with `handleRequest`
  (`server/http-server.ts:858`), which is
  `requestHandlerFor(undefined)` (`api/api.ts:506-511`).
  Only `/api/status` gets a handler built with the
  commit (`:776-780`). `handleRequest` is also the
  in-process seam behind `tests/in-page-facade.ts:50`
  and about 2,380 test calls.
- Seed and wipe, outside develop, run the compiled
  binary through `dispatch`. Locally that is
  `docker compose run --rm seed|wipe`
  (`bin/postgres-seed:145`, `bin/postgres-wipe:104`).
  On Render it is
  `render jobs create --start-command
  "./render-out/fusion-angle seed …"`
  (`bin/postgres-seed:168-170`,
  `bin/postgres-wipe:127-129`), which replaces the
  Dockerfile `CMD`. Only `bin/develop:270-273` runs the
  host script `server/postgres-seed.ts`.
- The ledger stores every request line, and stores
  `user-agent` as received
  (`docs/superpowers/specs/2026-09-23-message-plane-design.md:357`).
  So whatever reaches the server as `user-agent` is the
  provenance a stored request keeps.

## Decisions

These are the coordinator's calls. The commandment
order settled each one.

1. **One read per process, in the verb, after its
   informational flags.** Each verb reads `FA_GIT_SHA`
   through `readGitSha(read)` at the point where it
   already reads its other required env: serve in
   `boot` (beside `readListenEnv`), seed and wipe in
   `seedMain` and `wipeMain` (beside their
   `FA_POSTGRES_OWNER_URL` read). The verbs are serve, seed,
   and wipe; 0f added no others (it folded migrate into
   seed, and has no check verb).
   - Informational flags answer without it: `--help`,
     `-h`, and `wipe --print-start-command`. The first
     interaction must succeed (Office of the Interface).
     This is the master's decision.
   - An unknown verb still prints `dispatch`'s usage and
     returns 2.
   - No verb reads the variable twice, and nothing else
     reads it. `dispatch` hands every verb the embedded
     commit, which decision 3 uses. The host-script
     entries (`server/postgres-seed.ts:134`,
     `server/postgres-wipe.ts:90`) call the same mains,
     so they need no read of their own.
   - `server/develop-main.ts` already goes through
     `dispatch`.

   (Office of the Context; the Sin of Global State.)
2. **The gate validates.** The value must be 40
   lowercase hex, tested raw, with no trim. If it is
   unset, the verb refuses with
   `missing required env FA_GIT_SHA`. An empty or
   malformed value refuses with
   `FA_GIT_SHA must be 40 lowercase hex`.
   - Each refusal goes out on the verb's existing error
     line and returns 1, as a missing
     `FA_POSTGRES_API_URL` or `FA_POSTGRES_OWNER_URL`
     does. For serve, that is `{at, level:'error',
     message}` from `server/boot.ts:168-179`. For seed
     and wipe, it is their JSON error line.
   - The refusal texts join each verb's safe-message
     set, so `wipe failed` and `boot failed` do not
     mask them.
   - Nothing defaults the value: no `??`, no `git`
     fallback, no `unknown`.

   (Reliability; the Sin of Default Values.)
3. **The embedded log stays, as the build's witness.**
   The log carries the subject, the commit time, and the
   history that `/status` shows, which `FA_GIT_SHA`
   alone cannot.
   - Right after its read, each verb proves the value:
     `resolveRunningCommit(gitSha, log)`. The log is
     the commit `dispatch` handed the verb (the compiled
     binary's embedded log, or develop's
     `FA_GIT_COMMIT_LOG`). Serve alone falls back to
     the worktree read.
   - If the log's head is not `FA_GIT_SHA`, the verb
     refuses with the message
     `FA_GIT_SHA is not the build`, and with the fields
     `gitSha` and `buildSha`. Neither value is secret.
     So a seed or a migration from a compiled binary
     can never name another build.
   - With no log, the running commit is
     `{ sha: FA_GIT_SHA }`.

   (Reliability before Simplicity. Two sources are
   acceptable only because boot proves they agree.)
4. **The server's `/status` always has a sha.** The
   running commit is resolved at boot and is never
   absent, so `HttpListenOptions.commit` becomes
   required.
   - The per-request `runningCommitFor` call and the
     listener's 500 "git sha unavailable" path retire,
     including `statusUnavailableHtml`.
   - Their tests are deleted under `## Close protocol`
     ("delete it if the old incomplete behavior is
     gone").
   - A commit with no log shows its sha alone, which
     `statusCard` already renders. The JSON shape is
     unchanged.
   - `api/` is untouched. `requestHandlerFor(commit?)`
     keeps its optional commit, because `handleRequest`
     is the in-process seam that composes the API with no
     build. So the no-commit branch of
     `systemStatusResponse` and its documented 500
     (`api/http-status-documents.ts:91`) stay. The
     listener can no longer reach them.
5. **Logs name the build as `gitSha`.** The field is
   camelCase like `latencyMs`, and its value is the
   full 40-hex sha. It goes on:
   - every request log line, which is the oracle;
   - the `listening` line;
   - the mismatch refusal of decision 3;
   - the seed's and wipe's JSON lines
     (`server/postgres-seed.ts:98,127`,
     `server/postgres-wipe.ts:79`).

   `api/api.ts`'s two `console.error` lines (`:362`,
   `:1577`) are not changed. The production API handler
   holds no commit (`handleRequest`), and threading one
   through would rewire the seam behind about 2,380
   test calls. Each of those lines carries the
   `requestId`, and the request log line for the same
   `requestId` names the build. The value reaches each
   writer from the boot-resolved commit and never from
   a global. (Office of Structured Observability, kept
   in scope.)
6. **The page bundle learns the sha from the server.**
   This is the bullet's open question, and the answer
   is that it is served. Each time the static path
   serves a `text/html` response (`serveStatic` and
   `serveMiss`), the server inserts
   `<meta name="fa-git-sha" content="<sha>">`
   immediately before the document's first `</head>`.
   The page's client root reads that element once. A
   page has no inline script (CSP), so a `<meta>` is
   the carrier.
   - Inserted bytes cannot come from a precompressed
     sidecar. So `hash-static.ts` stops writing `.gz`
     for `.html`, and other assets keep theirs.
   - The server reads the `.html`, inserts the meta,
     and gzips that document per response through
     `CompressionStream('gzip')` when the request
     accepts gzip. It keeps today's `Content-Encoding`
     and `Vary`. Its `Content-Length` is the length of
     the bytes sent, and HEAD sends none.
   - This trades a measured precompression for one
     compression of a few kilobytes per page load. If
     `./bin/measure --check` regresses past
     `measurements/budgets.json`, that is a finding to
     report, not a budget to rewrite.

   Why the other carriers lose:
   - Embedding it at build would make `bundle_client` a
     second reader of git in `bin/develop`,
     `bin/test-browser`, and `bin/build`, and the
     bullet calls `FA_GIT_SHA` the one source.
   - Fetching it at load would cost a round trip before
     the first API call, and that fetch itself would go
     out without the token.
   - A cookie is shared across tabs, so a stale tab
     would claim the newer build.

   A served document names the build of the process
   that served it. That is the build of the scripts it
   loads, because hashed asset names change with their
   content. A tab left open across a deploy keeps
   naming its own, older build, which is the provenance
   the ledger wants.
7. **The token has one builder.** `shared/user-agent.ts`
   exports `userAgentOf(gitSha: string): string`, which
   returns `fusion-angle/<gitSha>`. The client uses it.
   `parseGitSha` moves from
   `server/git-sha.ts` to `shared/git-sha.ts` so that
   the browser gate can validate the meta. The move is
   a commit of its own. (Uniformity.)
8. **The client sends `user-agent: fusion-angle/<sha>` on
   every request.** `createHttpFacade(origin, fetch,
   gitSha)` adds the line in `requestHeaders`.
   - The page roots get the sha from
     `documentGitSha(document)`, a browser adapter in
     `web-app/app/`. It reads the meta and validates it
     with `parseGitSha`. A missing or malformed meta
     throws `Error('page names no build')`, so the page
     fails visibly rather than sending requests that
     name nothing.
   - The test root passes a fixture sha.
   - The API does not require the line, because
     software integrators send their own `user-agent`.
     The server reads it by no name: the ledger stores
     it as a line. So `api/request-headers` declares
     nothing new.
9. **Chrome replaces the line.** This is a platform
   limit, recorded as a KNOWN seam and pinned, not
   worked around. The Fetch standard no longer forbids
   `User-Agent`, and Deno and Firefox send the author's
   value. Chrome silently drops it and sends its own
   (MDN, Forbidden request header; crbug.com/571722,
   still open). The client sends the line regardless:
   it is what the operator asked for and what RFC 9110
   names. In Chrome the ledger therefore stores
   Chrome's `user-agent`.
   - ARCHITECTURE.md `## KNOWN seams` gains the bullet
     "Chrome replaces the client's user-agent".
   - A Layer 2 pin observes the line Chrome actually
     sends, through CDP `Network.requestWillBeSentExtraInfo`,
     and asserts it is not the token. The pin flips red
     on the day Chrome honors the line. The close
     protocol then deletes the seam.
   - No second, browser-permitted header is built. The
     operator ruled it out: the seam and its pin stand
     alone.
10. **Each edge fills the value from its own fact.**
    - `./bin/deploy --local`: `mint_compose_env` exports
      `FA_GIT_SHA="$(git rev-parse HEAD)"`. That value
      is exact, because `./bin/deploy` and `./bin/build`
      refuse a dirty tree.
    - Compose: `compose.yaml` passes
      `FA_GIT_SHA: ${FA_GIT_SHA:?required}` to
      `server`, `seed`, and `wipe`. The `server`
      service gains
      `entrypoint: [./render-out/fusion-angle, serve]`,
      like `seed` and `wipe`, so the Dockerfile's `CMD`
      serves Render alone.
    - Local `./bin/postgres-seed` and
      `./bin/postgres-wipe` run those compose services.
      They take `FA_GIT_SHA` from the caller's
      environment, as they take the three compose
      passwords (`FA_POSTGRES_ROOT_PASSWORD` and its two
      siblings). `./bin/deploy --local` mints them all. An
      operator calling either script directly exports
      them all.
    - Render serve: the runtime `CMD` maps the host's
      name at the edge:
      `sh -c 'cd render-out && FA_GIT_SHA="$RENDER_GIT_COMMIT" exec ./fusion-angle serve'`.
      Render sets `RENDER_GIT_COMMIT` at runtime for
      every service. If it were empty, boot would refuse
      under decision 2.
    - Owner verbs against Render's database (seed and
      wipe) run as one-off jobs on the Render owner
      service, where `RENDER_GIT_COMMIT` is present
      (measured 2026-11-21). Each job's start command
      maps `FA_GIT_SHA="$RENDER_GIT_COMMIT"`, as the
      runtime `CMD` does. Item 0i owns that mapping, and
      0g leaves the Render job paths untouched. 0e's
      Render edge stays exactly as 0e wrote it: the
      `Dockerfile` and `bin/build`.
    - `bin/develop` exports
      `FA_GIT_SHA="$(git rev-parse HEAD)"` beside
      `FA_GIT_COMMIT_LOG` at each start and each
      Return. It adds the variable to `ALLOW_ENV` and to
      the `--allow-env` of its `server/postgres-seed.ts`
      run. It names HEAD, and uncommitted edits are not
      named. A develop session is not a build.
    - `bin/measure` (`measure.ts` serve and seed env)
      sets it from `git rev-parse HEAD` on its required
      clean tree.
    - `bin/build` adds `FA_GIT_SHA` to `deno compile
      --allow-env`, and it records the build. It writes
      the embedded log's head sha (`${COMMIT_LOG%% *}`,
      40 hex, one line) to the file `FA_GIT_SHA` in the
      build directory, beside `fusion-angle`, so the
      ZIP carries it.
    - `bin/serve` reads `dir/FA_GIT_SHA`, tests it
      against `^[0-9a-f]{40}$`, and exports
      `FA_GIT_SHA` from it. The operator never types a
      sha. A directory with no record, or a malformed
      one, refuses with
      `Error: dir/ holds no build record FA_GIT_SHA`
      and exits 1. Nothing is defaulted. An ambient
      `FA_GIT_SHA` is overwritten, never read: the
      record is the build's own word, as
      `mint_compose_env` replaces an ambient
      `FA_POSTGRES_OWNER_URL` or `FA_POSTGRES_API_URL`.
      Serve's proof (decision 3)
      still checks the record against the embedded log.
    - In-process listeners in tests pass a resolved
      commit, so they need no environment.

11. **Code carries 40, humans see 7.** This is the
    operator's rule. Every value in code, logs, records,
    headers, and the DOM is the full 40-hex sha. A human
    display shows the first seven characters:
    - In a page, the DOM holds the full sha, and CSS
      shows seven. `.git-sha`
      (`web-app/app/styles/base.css:76-82`, `width: 7ch;
      overflow: hidden; white-space: nowrap`, with
      `font-mono`) already does this on `/status`, and a
      copy yields all 40.
    - In a script's terminal output, it is the seven-
      character form, as `bin/build`'s ZIP name already
      is (`git rev-parse --short=7`).

    This item adds no new human display. The rule binds
    any that 0h and later items add. Log lines are data,
    not displays, so they carry all 40.

## Goals (the oracle)

- A run of any verb without `FA_GIT_SHA`, or with a
  value that is not 40 lowercase hex, refuses. It
  writes one error line and exits 1, before any
  connection, as a boot without `FA_POSTGRES_API_URL`
  does. Informational flags are the exception and
  answer.
- A compiled binary whose embedded head is not
  `FA_GIT_SHA` refuses every verb.
- Every request log line carries `gitSha`, the running
  build.
- Every HTML document the static path serves names the
  build in exactly one `meta[name="fa-git-sha"]`.
- Every API request the client builds carries
  `user-agent: fusion-angle/<sha>`. At Layer 1 this is
  proven through the in-process transport, where
  nothing rewrites it. In Chrome the pin of decision 9
  records what arrives instead.
- The listener's `/status` and `/api/status` name
  `FA_GIT_SHA`, and never answer 500 for lack of a
  sha.

## Non-goals

- Item 0h's migration documents. This item supplies
  `gitSha` to every verb, and writes no migration. Item
  0h sends no `user-agent`, so nothing in this item
  waits on it.
- The `/status` page's layout and its JSON keys.
- `api/`'s handler composition, its two
  `console.error` lines, and the documented
  `/api/status` 500 (decisions 4 and 5).
- Retiring or reshaping `FA_COMMIT_LOG_BASE64` and
  `FA_GIT_COMMIT_LOG`. The log still carries what
  `FA_GIT_SHA` cannot.
- Logging the client's received `user-agent`.
- A browser-permitted twin header. The operator ruled
  it out (decision 9).

## Anti-goals

- A fallback of any kind for `FA_GIT_SHA`. A process
  that cannot name its build does not start.
- Reading the variable anywhere but `readGitSha`, called
  once per process by the verb, or reading it per
  request.
- Logging `FA_POSTGRES_API_URL`,
  `FA_POSTGRES_OWNER_URL`, or the JWT key on the new
  refusal paths. The boot error line keeps its
  redaction (`tests/server-main.test.ts:68`).
- An inline script or inline style to carry the sha.

## Approaches considered

For how the bundle learns the sha:

- (a) Served in a `<meta>`, inserted per HTML response.
  This was chosen, for the reasons in decision 6.
- (b) Embedded by `bundle_client` as a generated
  module. This makes a second source, and every bundler
  (build, develop, test-browser) must read git.
- (c) Fetched from `/api/status` at load. This costs a
  round trip, and the first request goes out without
  the token.

For reconciling with `embeddedCommit`:

- (a) Keep it, and refuse boot on disagreement. This
  was chosen, for the reasons in decision 3.
- (b) Drop it and show the sha alone. This loses the
  history the operator chose in
  `status-commit-history`.
- (c) Make it the source and ignore the environment.
  This contradicts the bullet.

For Chrome:

- (a) Send `user-agent`, and pin and record the seam.
  This was chosen.
- (b) Invent a second header now. The operator ruled
  this out. It would change the wire contract, the
  API documentation, and the ledger's contents.
- (c) Send nothing from browsers. That fails Firefox
  and Deno for no gain.

## Interface

- `readGitSha(read: (name: string) => string |
  undefined): string` in `server/git-sha.ts`. It throws
  the refusals of decision 2.
- `resolveRunningCommit(gitSha: string, log:
  RunningCommit | undefined): RunningCommit` in
  `server/git-sha.ts`. It throws `BuildMismatch`
  (decision 3).
- `dispatch` hands every verb the embedded commit as a
  final optional parameter: `main(siteRoot, args,
  commit?)` for serve, `seedMain(args, commit?)`, and
  `wipeMain(args, commit?)`.
- Each verb, after its informational flags, computes
  `const build = resolveRunningCommit(readGitSha(read),
  commit)`. `build.sha` is the proven sha.
- `userAgentOf(gitSha: string): string` from
  `shared/user-agent.ts`, which the client uses, returns
  `` `fusion-angle/${gitSha}` ``.
- `parseGitSha(text: string): string | undefined` from
  `shared/git-sha.ts`.

## Left to the builder

- Whether `serveStatic` reads the HTML file as text for
  the insertion or splices the bytes. Content-Length
  and any validator must describe the served bytes.
- The exact CDP plumbing of the Layer 2 pin.
  `tests/browser/fixtures.ts:686` already subscribes to
  events through `session.client.on`.
- Whether `generate-api-documentation --check` needs a
  regeneration once the test client sends the line.
  Run it, and regenerate in the client task's commit if
  so.

## Resolved by the operator

1. **No second header.** Chrome stays a KNOWN seam with
   its Layer 2 pin (decision 9).
2. **The ZIP hatch.** The operator never types a sha.
   `bin/build` records it and `bin/serve` reads the
   record (decision 10). Code carries 40, and humans
   see 7 (decision 11).
3. **Render jobs.** Owner verbs (seed, wipe) run as
   one-off jobs on the Render owner service, where
   `RENDER_GIT_COMMIT` is present (measured
   2026-11-21). Item 0i maps `FA_GIT_SHA` in their
   start commands (decision 10).
4. **`--help` answers without `FA_GIT_SHA`** (decision
   1, the master's call).

No question remains open.
