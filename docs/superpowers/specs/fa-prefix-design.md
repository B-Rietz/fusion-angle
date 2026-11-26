# Everything we own, named `fa_`

Branch and worktree `fa-prefix`. TODO.md item 0e, the
first of the ledger's one deploy (0e → 0f → 0g → 0h →
0i). Item 0f's roles, item 0g's `FA_GIT_SHA`, item 0h's
migrations, and item 0i's wipe and reseed build on the
names this spec settles. No live operator took part: the
coordinator settled every question by the Church's
commandment order and records the reason with each
decision. What only the operator can settle sits under
the last heading.

## Intent

Operating the system should make what is ours trivial to
find. `env | grep FA_` lists every variable the system
needs; `\du fa_*`, `\l fa_*`, and `\dt fa_*` list every
Postgres role, database, and table we own; `docker ps |
grep fa-` lists every container a script of ours starts.
A name someone else dictates stays at a named edge, and
nothing translates between our name and theirs inside
the product: the app reads `FA_POSTGRES_API_URL` directly.

The ledger's deploy already changes what operators
configure, so the renames ride it and operators rename
once.

## Goals

- Every environment variable product code, tooling, a
  script, or a test reads or sets is `FA_*`, unless a
  named edge below dictates it.
- Every Postgres role, login, database, table, index,
  function, notify channel, and test schema we create is
  `fa_*`.
- Every Docker Compose project our scripts start is
  `fa` or `fa-*`, so every container name carries it.
- An oracle test fails on any environment name outside
  `FA_*` and the edges.

## Non-goals

- Roles. Item 0f creates `fa_owner`, `fa_api`, and
  `fa_root`; this item only renames what exists.
- `schema_marker`. Item 0h retires it; renaming it first
  would be churn an operator never sees.
- The product's name, `fusion-angle`, wherever it names
  the product rather than an operating surface: the
  executable and its ZIP, the JWT audience, the
  BroadcastChannels (`fusion-angle:data`,
  `fusion-angle:refresh`), the Web Lock
  (`fusion-refresh`), the browser storage keys, the
  window globals (`fusionAngleDataChannel`,
  `__fusionApiRequestHits`), the domains, and the
  `fusion-*` temp-directory prefixes. None is an
  environment variable, a Postgres object, or a
  container; renaming the storage keys would sign every
  browser out and drop its preferences for no operating
  gain.
- The advisory-lock labels `fusion.dedup.*` and
  `fusion.document.*`. Only tests name them;
  `advisoryKey` has no production caller, and Postgres
  shows only the hashed integer.
- `measurements/probes/`. Its roles and its
  `FA_PROBE_POSTGRES_URL` are a probe's own, already
  prefixed where the product meets them.
- The AGENTS.md agent conventions
  `/tmp/fusion-develop-stdin` and
  `/tmp/fusion-develop-holder.pid`. No code names them.
- Removing a default. Where a test or script defaults a
  name today (`SCHEMA_NAME ?? 'fusion_test_…'` in the pg
  tests, `JWT_HMAC_SIGNING_KEY:-test-hmac-signing-key`
  in `./bin/test` and `bin/test-browser`), the rename keeps
  the shape. Retiring a default is its own change
  (Unbidden Helper Code).

## Anti-goals

- A translation layer: no code reads `FA_X` and hands it
  on as `X`, and no shim accepts the old name. The old
  name stops working the day the rename lands.
- A product-code default for any renamed variable.
- Logging any renamed required value.

## Decisions

### 1. The rename rule

A name that starts `FUSION_ANGLE_` or `FUSION_` trades
that prefix for `FA_`; every other name of ours gains
`FA_` in front, its stem unchanged. One mechanical rule
means a reader predicts the new name from the old
(Uniformity), and no stem is reworded in passing
(Unbidden Helper Code).

| Today | Becomes | Read or set by |
|---|---|---|
| `POSTGRES_URL` | `FA_POSTGRES_URL` | boot, seed, wipe, measure, serve, compose, pg tests |
| `JWT_HMAC_SIGNING_KEY` | `FA_JWT_HMAC_SIGNING_KEY` | boot, access-token, measure, api docs, tests |
| `PORT` | `FA_PORT` | boot, serve, develop, compose |
| `TRUSTED_PROXY_HOPS` | `FA_TRUSTED_PROXY_HOPS` | boot |
| `MEASURE_PASSWORD` | `FA_MEASURE_PASSWORD` | measure |
| `CHROME` | `FA_CHROME` | cdp-client, measure, test-browser |
| `CHROME_DEBUG_URL` | `FA_CHROME_DEBUG_URL` | test-browser, browser fixtures |
| `FUSION_ANGLE_STATIC_ROOT` | `FA_STATIC_ROOT` | test-browser, browser fixtures |
| `MOST_RECENTLY_VALIDATED_SHA_PATH` | `FA_MOST_RECENTLY_VALIDATED_SHA_PATH` | `./bin/test` |
| `WORKING_TREE_PORCELAIN` | `FA_WORKING_TREE_PORCELAIN` | `./bin/test` |
| `FUSION_COMMIT_LOG_BASE64` | `FA_COMMIT_LOG_BASE64` | build, compose-lib, compose, Dockerfile |
| `GIT_COMMIT_LOG` | `FA_GIT_COMMIT_LOG` | git-sha, develop |
| `FUSION_DEVELOP_DIR` | `FA_DEVELOP_DIR` | develop |
| `SCHEMA_NAME` | `FA_SCHEMA_NAME` | test-postgres, pg tests |
| `POSTGRES_PASSWORD` (ours) | `FA_POSTGRES_PASSWORD` | compose-lib, compose, develop and measure tests |

`CHROME` and `CHROME_DEBUG_URL` are test and tooling
names, but the operator sets them, so they are ours to
prefix: "infrastructure" reaches every name a person
types into an environment for this repo.
`MOST_RECENTLY_VALIDATED_SHA_PATH` and
`WORKING_TREE_PORCELAIN` are test hooks the oracle
reaches, so they follow the rule too rather than
standing as exceptions.

`FA_PORT` is not dictated: Render's default port is
10000, and Render routes to the port the service binds,
so the operator sets `FA_PORT` there. `GIT_COMMIT_LOG`
sits in git's own `GIT_*` namespace today, a second
reason to move it. Item 0g may retire or reshape the
commit-log names; it starts from these.

### 2. The edges: names others dictate

Five edges, each named for who dictates it. The oracle
holds the list; adding to it is a reviewed change.

1. **The Postgres image**: `POSTGRES_USER`,
   `POSTGRES_DB`, `POSTGRES_PASSWORD`, only as keys of
   `compose.yaml`'s `postgres` service `environment:`,
   which fills them from `FA_` values and literals.
2. **Render**: `RENDER_API_KEY`, which the render CLI
   reads and `deploy`, `bin/postgres-seed`, and
   `bin/postgres-wipe` fill from their own argument; and
   `RENDER_GIT_COMMIT` and `RENDER_GIT_REPO_SLUG`, which
   Render's build sets and the `Dockerfile` and
   `bin/build` read.
3. **postgres.js**: `PG*`, only in `--allow-env` grant
   lists. Our code reads none.
4. **Docker Compose**: `COMPOSE_PROJECT_NAME`.
5. **The platform** (OS, shell, Deno, git): `HOME`,
   `PATH`, `TMPDIR`, `TZ`, `DENO_DIR`, `SECONDS`,
   `GIT_CONFIG_GLOBAL`, `GIT_CONFIG_NOSYSTEM`, and
   `GIT_TERMINAL_PROMPT`, plus any further platform name
   the plan's first task finds in use, each listed by
   name, never by pattern.

### 3. `PG*` is an edge, not a set of options to pass

The bullet left open whether `api/postgres-client.ts`
passes every option, letting `bin/build:153-159` and
`bin/develop:58-73` drop their `PG*` grants, or whether
`PG*` is named an edge. Measured on postgres.js 4.1.1
(`src/index.js`, `parseOptions`), and on Deno 2.9.8,
where reading an ungranted name through `process.env`
throws `NotCapable`:

- `connection.application_name` reads `env.PGAPPNAME`
  on every construction, whatever the options (:532).
- `passfile(env)` reads `env.PGPASSFILE` on every
  construction (:689), inside a `try` that swallows the
  refusal.
- `target_session_attrs` reads `env.PGTARGETSESSIONATTRS`
  unless the caller passes a truthy value (:595), and
  every truthy value adds a session check.
- `port` reads `env.PGPORT` unless the caller passes a
  port (:475). A passed port overrides the URL's, so the
  adapter would have to parse the URL itself.
- Every key of the defaults table reads
  `env['PG' + KEY]` unless the option or the URL's query
  names it (:523). Passing `ssl` overrides a URL's
  `?sslmode=require`, which a hosted database's URL may
  carry.

No set of options removes the reads, so passing every
option cannot make every reader ours without forking the
library; and the attempt would override settings the URL
carries today, a Reliability loss for no Uniformity gain.
`PG*` is the third edge. Its grants stay exactly as they
are; the oracle allows a `PG*` name only inside an
`--allow-env` list. The adapter remains the divorce
point: no `PG*` name appears in our code, so replacing
postgres.js removes the grants and nothing else.

Seen, not changed: the grants omit `PGPASSFILE`, whose
refusal postgres.js swallows, and `PGHOST`, `PGUSER`,
`PGUSERNAME`, `PGDATABASE`, and `PGPASSWORD`, which it
reads only when the URL lacks that part. A URL without a
password would therefore refuse at construction, which
the required-URL gate already makes an operator error.

### 4. Postgres names

| Today | Becomes | Where |
|---|---|---|
| role and login `fusion` | `fa_root` | `compose.yaml`, `bin/compose-lib`, test URL literals |
| database `fusion` | `fa_ledger` | the same |
| notify channel `fusion_events` | `fa_events` | `api/advisory-lock.ts`, `api/ledger-statement-sql.ts:229`, tests |
| constant `FUSION_EVENTS_CHANNEL` | `FA_EVENTS_CHANNEL` | `api/advisory-lock.ts` and its users |
| test schema `fusion_test_<epoch>_<pid>` | `fa_test_<epoch>_<pid>` | `bin/test-postgres`, the pg tests' fallback |

The table, its constraints, indexes, and functions are
already `fa_` (`api/schema-postgres.ts`).

Every Postgres name we own matches `fa\_%`, the
database included, so one `LIKE` finds them all
(Uniformity). The bare `fa` the probes use would escape
that pattern. The database holds the ledger, so it is
`fa_ledger`.

The login compose's image creates is always a
superuser, and item 0f already names it `fa_root`
(TODO.md 0f: "compose has such a login, `fa_root`"),
so this item renames `fusion` to `fa_root`, one name
for one thing. Item 0f splits today's use of it into
`fa_owner` and `fa_api`; `fa_root` keeps the work only
a superuser may do, such as creating `fa_owner`.

The constant follows its value. The literal at
`api/ledger-statement-sql.ts:229` stays a literal in
SQL text; making it read the constant is not this
item's change.

### 5. Compose projects and containers

Compose names a container `<project>-<service>-<n>`, so
the prefix rides the project, and service names stay
`postgres`, `server`, `seed`, and `wipe`. A prefixed
service would read `fa-fa-postgres-1`.

| Today | Becomes |
|---|---|
| `./bin/deploy --local`, `bin/postgres-seed` and `bin/postgres-wipe --postgres local`: the checkout's directory name | `fa`, from a top-level `name: fa` in `compose.yaml` |
| `fusion-develop` (`bin/develop`) | `fa-develop` |
| `fusion-test-postgres-$$` (`bin/test-postgres`) | `fa-test-postgres-$$` |
| `fusion-measure-$$` (`bin/measure`) | `fa-measure-$$` |

`name: fa` is the one place the default project is
named, and `COMPOSE_PROJECT_NAME` still overrides it for
the three scripts that set their own. Today a worktree's
`./bin/deploy --local` gets a project named for its
directory; afterwards every checkout's default stack is
`fa`. They already contend for 127.0.0.1:5432, so no
two could run at once. Two consequences follow, both
accepted: every checkout builds the same `fa-server`
image tag, which each `./bin/deploy --local` rebuilds; and
`bin/postgres-wipe --postgres local` and
`bin/postgres-seed --postgres local`, which run
`docker compose run --rm` with no project of their own,
reach the `fa` stack whichever checkout started it.
There is one local Postgres on 127.0.0.1:5432, and
`--postgres local` means that one; today a worktree's
wipe instead starts a second stack that fails on the
port.

### 6. Hosted names

The repository names no Render service or database:
`discover_render_ids` (`bin/postgres-lib:292-296`) takes
the one Postgres and the one web service a token sees.
The hosted names, and the hosted database's own login
and database name, are the operator's; see the last
heading.

### 7. The oracle

One memory test, `tests/fa-prefix.test.ts`, matching
`tests/operator-scripts-exec-deno.test.ts`'s shape: walk the
files, collect offenders, assert the list is `[]`, and
assert the walk reaches named files so it cannot
silently shrink.

It walks every `.ts` file under `api client server
shared tests web-app`, every file at the repository root
and in `bin/` that is not `*.md` and not binary,
`compose.yaml`, and the `Dockerfile`. Before matching,
it joins backslash-continued lines. It finds an
environment name by these shapes:

- TypeScript shapes, matched against every walked
  file's text (so the inline Deno programs in scripts
  and compose's healthcheck are covered):
  `Deno.env.get|set|has|delete('X')`; `process.env.X`
  and `env?.['X']`; `requiredEnvBy('X'`; an
  `EnvReader` call `read('X')`; and every key of an
  `env: { … }` bag a `Deno.Command` receives.
- Shell, per unit (a script plus every file it sources,
  transitively; a sourced library is read only through
  its sourcers): every `export X`; every `X=… command`
  prefix; every default expansion `${X:-…}`, `${X-…}`,
  `${X:?…}`, `${X:+…}` of a name the unit never assigns;
  and every `$X` or `${X}` of an upper-case name the
  unit never assigns.
- Grants: every name in an `--allow-env=` list, and
  every name in a shell variable a script passes as
  `--allow-env="$VAR"` (`bin/develop`'s `ALLOW_ENV`,
  built over several assignments). A grant held in a
  variable is still a grant, so a `PG*` name there
  passes.
- `compose.yaml`: every `${X…}` interpolation and every
  `environment:` key; the `Dockerfile`: every `ARG`.

A name passes when it starts `FA_` or belongs to its
edge in decision 2 (a `PG*` name only in a grant, a
Postgres image name only as a `postgres` service
`environment:` key). Each shape must find at least one
known name on today's tree after the rename, so no
shape goes blind. Today the test fails on every name in
decision 1's table; after the last rename it passes.

The same file pins the Postgres and compose names: every
`CREATE` of a table, index, function, view, role,
policy, schema, or trigger in `api/` and `server/`
names an `fa_` object, `schema_marker` (item 0h's) and
`public` (Postgres's) excepted; the notify channel is
`fa_events`; compose's login and database are
`fa_root` and `fa_ledger`; the test schema is
`fa_test_…`; and every compose project a script starts
is `fa` or `fa-*`. Items 0f and 0h add DDL under that
pin, so their roles, views, and policies inherit it.

`env | grep FA_` is the operator's half of the oracle:
on a deployment, it lists `FA_POSTGRES_API_URL`,
`FA_JWT_HMAC_SIGNING_KEY`, `FA_PORT`, and, behind a
proxy, `FA_TRUSTED_PROXY_HOPS`, which is every
variable the server needs.

### 8. Commits

Each commit renames one name, or one Postgres or
compose name, everywhere it appears: reader, writer,
grant, test pin, and doc together, so no commit leaves
the tree reading a name nobody sets. The oracle lands
first and red, which AGENTS.md allows on a branch
("Red on the branch is fine"); the branch is squashed
to one commit before the operator's merge, as AGENTS.md
requires, so master never holds a red commit. The
per-name commits serve review.

The living docs (`AGENTS.md`, `ARCHITECTURE.md`,
`README.md`, `SCHEMA.md`, `TEST-PLAN.md`, `TODO.md`)
change in the commit of each name they mention. Dated
specs and plans under `docs/superpowers/` are records
of past work and keep the names they were written with
(Immutability); a grep of them finds history, not a
reader.

The last commit closes TODO.md's 0e bullet by its close
protocol and repoints the three cites of "item 0e"
(TODO.md:21, :111, :356) at this spec.

## Constraints

- Deno 2.9.8; `deno.json` and `deno.lock` unchanged.
- Required env is never logged and never defaulted in
  product code.
- 78-character lines in linted files; four-space indent.
- `./bin/test validate --syntax` before each commit;
  `./bin/test validate` after the squash. `./bin/test postgres`
  and `./bin/test browser` need compose, Docker, and Chrome
  and run at Layer 2, not in this design phase.

## Approaches considered

- **Rename with an edge list and a scanning oracle**
  (chosen). Every name moves in one deploy; the oracle
  enforces it from then on.
- **Translate at boot**: read `FA_X`, export `X` for
  everything downstream. Rejected: a second name for one
  thing (Uniformity), and the bullet forbids it.
- **Pass every postgres.js option and drop the `PG*`
  grants.** Rejected by measurement (decision 3): the
  library reads `PGAPPNAME` and `PGPASSFILE` whatever it
  is passed, and passing defaults overrides URL
  settings.
- **Prefix compose service names.** Rejected: the
  project name already prefixes every container.

## Found, not changed

- `deploy:179` runs `unset TOKEN`, but the variable is
  `RENDER_TOKEN` (`deploy:16`), so the token stays set
  in the script's shell. Its own change.

## Open for the operator

1. **Render's environment and the cutover.** Nothing
   reads both names, so the running binary needs the
   old names and the ledger's binary the new. At the
   ledger's deploy, add `FA_POSTGRES_API_URL`,
   `FA_JWT_HMAC_SIGNING_KEY`, `FA_PORT` (the port Render
   routes, 10000 by default), and
   `FA_TRUSTED_PROXY_HOPS` if set, beside the old names;
   deploy; then remove the old names. Adding is
   harmless to the old binary, and removing is harmless
   to the new. `./bin/deploy --render` deploys only a commit
   on `origin/master` (`deploy:188-196`). If Render
   auto-deploys master on push, the push that carries
   0e must wait until the `FA_` names are set; whether
   auto-deploy is on is the operator's to say.
2. **Hosted names.** Whether to rename the Render web
   service and Postgres instance to `fa-*`, and whether
   item 0i's wipe and reseed should recreate the hosted
   database and login under `fa_` names. The repository
   discovers them and names neither, so either answer
   needs no code here.
3. **The local `MEASURE_PASSWORD`, `CHROME`, and
   `CHROME_DEBUG_URL`** an operator exports in a shell
   profile become `FA_MEASURE_PASSWORD`, `FA_CHROME`,
   and `FA_CHROME_DEBUG_URL`.
