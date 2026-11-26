# The ledger fenced: roles, grants, and row policies

- Date: 2026-11-21
- Status: designed without a live operator. Each
  question is settled by the Church's order
  (reliability, then security) and recorded below.
  The questions only the operator can answer are under
  "Open for the operator".
- Worktree: `.worktrees/ledger-fence`, branch
  `ledger-fence`, slug `ledger-fence`
- Base: `master` at `7257da0e`. Execution starts after
  this branch is rebased onto the finished `fa-prefix`
  branch (item 0e).
- Item: TODO.md `## Critical product path` **0f**. The
  chain is 0e, 0f, 0g, 0h, 0i, and they ship in one
  deploy.
- Ships:
  - Two product roles, `fa_owner` and `fa_api`.
  - `fa_api` holds INSERT and SELECT on twelve
    columns of `fa_message_pairs`, and nothing else.
  - A row policy hides removed PII from `fa_api`.
  - Owner-run functions take the organization row
    locks and read a credential's live secret.
  - The reduction of what PUBLIC holds.
  - Seed creates the absent `fa_` roles and reduces
    the database, in its one transaction. There is no
    `migrate` verb; wipe and reseed is the only
    upgrade path.
  - The credential verifier moves out of the
    response body.
  - Compose, the scripts, and the tests use three
    logins: `fa_root`, an `fa_owner` member, and an
    `fa_api` member.
  - A separate change renames "Erase" to "Remove" and
    `erased` to `deleted`.
- Defers:
  - Boot's root-row gate and the retirement of
    `schema_marker` are item 0h's.
  - `check`, the owner's full verification, is item
    6's.
  - Table migrations, and with them the narrowing of
    the insert policy so it refuses `/migrations/`,
    are the "Table migrations" bullet of TODO.md's
    later work.
  - The wipe and reseed of live databases is item
    0i's.
  - `fa_archiver`, `fa_eraser`, and `fa_reporter`
    belong to the items that build those workers.

## Problem

Today one login, `fusion`, owns the database and every
object in it, and serves requests
(`compose.yaml:1-2,8-9,22-24`;
`bin/compose-lib:16-25`). The serving process can
therefore read:

- every request ever received;
- every credential line ever presented, which is
  plaintext in `request_secrets` and `response_secrets`
  (`api/schema-postgres.ts:26-43`; pinned by
  `tests/api-shadow-ledger-auth.test.ts:184-260`);
- every password verifier, current or superseded, in
  credential response bodies (`api/validators.ts:561-586`;
  `api/routes.ts:2774-2796`);
- every PII version that a DELETE has since removed.

It can also alter or drop all of it. A single SQL
injection, a leaked `POSTGRES_URL`, or one wrong
authorization decision exposes the whole ledger.

The rule is that every service account runs with the
least privilege its function needs. The process that
serves the wire needs to append pairs and read
envelopes and responses. It does not need the bytes
clients sent, the credential lines, or history the
product has removed.

## Intent

Every worker gets a role of its own. The role holds
only its verbs, and only on the columns that worker
needs. The fence lives on the table, because grants and
row policies bind the role that runs the query; a view
is only ever a device the fence uses.

Product roles cannot log in. A deployment creates its
own logins and joins each one to exactly one role. The
DDL is therefore the same on every host, and only the
memberships and the passwords belong to the deployment.

The product never creates a login and never handles a
database password.

## Measured inputs

TODO.md 0f records these as measured on Postgres 18.6.
Compose now runs `postgres:18.7` (`compose.yaml:6`).
Wherever the design depends on one of them, the plan
pins it as a red test against 18.7:

- Postgres needs SELECT on every column a statement
  reads back, `RETURNING` included.
- A row policy may not read its own table (recursion).
  A view owned by the table owner breaks the recursion,
  and the planner still inlines it.
- Row security refuses `fa_api`'s inserts until an
  insert policy admits them.
- A table's owner is exempt from its policies.
- A membership grant can be made only by the role's
  creator, holding ADMIN, or by a superuser.
- A member does not inherit CREATEROLE.
- The image's `POSTGRES_USER` is always a superuser.
- Four revokes from PUBLIC need a superuser; when the
  owner runs them they only warn.
- With catalog reads revoked, postgres.js 3.4.9's type
  lookup at connect failed and the failure ended the
  process. The lock file now pins 4.1.1
  (`deno.lock:60`), measured again on this branch: 4.1.1
  loads types lazily, only for an unknown oid or under
  `eager_types`, and treats a refused load as loaded, so
  the api login connects and serves with or without
  `fetch_types`. The adapter still sets `fetch_types:
  false`: it states the contract with a catalog-less
  login, and no refused `pg_type` read is ever tried.
- Head read through the policy: 0.062 ms against
  0.049 ms bare, flat from 10 versions to 50,000. A
  security-barrier view costs 15.4 ms and grows with
  versions.

The surveys for this design found these:

- **Every pair-entity read selects all 19 columns.**
  That covers `selectPairById`, `selectCollectionPairs`,
  `selectDocumentHistory`, `selectHeadPair`, and
  `HEAD_COLUMNS` (`api/backend-postgres.ts:534-673`).
  Two use `*`: `:708`, and `head.*` at `:763`. Postgres
  checks column privileges after it expands `*`, so
  both of those fail under a column grant.
- **`entityOf` decodes every column unconditionally**
  (`api/backend-postgres.ts:428-456`). It throws on an
  absent column (`:474`, `:488`). The memory twin is
  `api/backend-memory.ts:417-452`.
- **No product code reads a fenced field off a stored
  pair.** The landing write's answer merges secrets
  back from its own binds (`api/message-pair.ts:1229`,
  `:1462`, `:1572`), not from a read. About 97 test
  lines read fenced fields.
- **The ledger statement reads only five columns**
  from the table: `id`, `response_at`, `response`,
  `method`, and `requester_identity_id`, filtered on
  `path` and `name`. It returns its digests from CTEs,
  not from table columns
  (`api/ledger-statement-sql.ts:78-83`, `:234-268`).
- **The organization locks** are
  `ORGANIZATION_ROW_FOR_SHARE_SQL` and
  `ORGANIZATION_ROW_FOR_UPDATE_SQL`
  (`api/backend-postgres.ts:63-72`). `holdOrganization`
  (`:389`) takes the share lock, inside readwrite
  transactions (`api/routes.ts:1401`, `:4458`).
  `takeOrganizations` (`:412`) takes the update lock.
- **Serve's boot reads:** `SHOW server_encoding`;
  `to_regclass` on the three legacy names; and
  `schema_marker` (`server/postgres-gate.ts:40`,
  `:54`, `:85`).
- **No product code takes an advisory lock.**
  `advisoryKey` (`api/advisory-lock.ts:28`) has no
  product caller. Nothing calls LISTEN, makes a temp
  table, or binds an array. `pg_notify` runs inside
  the ledger statement.
- **Where the credential verifier lives:**
  - A credential's state is `{identity_id, kind,
    status, secret, at}`, and `secret` is the PHC
    string.
  - The validator checks `secret` as a string only
    (`api/validators.ts:561-586`).
  - Login reads the verifier from response bodies,
    through `getCollectionPairs` and `deriveDocumentsAt`
    (`api/derive-identity-spine.ts:242-265`,
    `api/authentication.ts:1651-1666`).
  - Seed rows store no request (`withoutRequest`,
    `api/ledger-seed.ts:142-147`).
  - The rehash pair's request is empty
    (`api/authentication.ts:1797-1839`).
  - So for those rows the verifier exists only in the
    response body.
  - The wire PUT's only client caller is revocation,
    which sends `secret: ''`
    (`client/identity-credentials.ts:16-47`).
- **Authorization codes and refresh tokens are already
  clean.**
  - A code document is named `sha256(code)`, and its
    body holds `client_id` and `code_challenge`.
  - The code itself travels only as an
    `authentication-info` line in `response_secrets`
    (`api/authentication.ts:1758-1763`, `:1422-1426`).
  - Refresh tokens are jti documents. Their JWT
    appears only in `set-cookie` secrets.
- **PII** is stored at `('/identities/<id>/', 'pii')`
  (`api/message-pair.ts:276-285`). No route serves PII
  history (`api/routes.ts:3880`; the `/versions/` route
  reads `('/identities/', '<id>')`). A pre-DELETE PII
  version is visible today only through raw pair reads.
- **Every live Postgres test** creates its own schema
  through `search_path`, as the one login
  (`tests/pg-races.test.ts:77-103`, `:594-613`).
  pg-races watches lock waits through
  `pg_stat_activity` (`:433-451`). That view hides
  other roles' `wait_event` unless the reader holds
  those roles' privileges or `pg_read_all_stats`.

## Decisions

### 1. Which digests `fa_api` reads: fence the two secrets leaves

The two secrets leaves are bare `sha256` hashes of
credential lines that can be guessed. `pair_hash`
covers them together with columns `fa_api` can read,
so it is an oracle for them too: when the response
secrets are empty, their hash is known.

`fa_api` therefore reads neither secrets leaf and not
`pair_hash`. It reads `request_hash`, `response_hash`,
and `response_salt`. The request salt is hidden, so
`request_hash` is no oracle. With the response and its
salt, `fa_api` can verify the response leaf. Verifying
a pair, and the root, belongs to the owner through
item 6's check.

Why fence rather than salt:

- **Security.** A salt `fa_api` can read hides
  nothing, and `response_salt` is readable. Salting
  would mean either a hidden salt reused across two
  leaves or a new salt column. This item changes no
  column.
- **Reliability.** Salting changes the hash form in
  three places at once:
  - the SQL statement (`ledger-statement-sql.ts:123-131`);
  - the TypeScript twin (`shared/pair-root.ts:157-161`);
  - every pinned digest.

  It would also reopen ledger-store decision 1 (stay
  plaintext and unsalted, so a SQL reader sees the
  lines).
- **Need.** Nothing in `serve` reads any digest from
  the table. The statement's answer carries the
  digests it minted, from its CTEs.

Fencing changes no byte, keeps decision 1 whole, and
gives `fa_api` less. The cost is that a reader of
envelopes alone cannot verify the root. The owner
verifies it.

### 2. What `fa_api` holds

The twelve readable columns are:

- `id`
- `operation_id`
- `path`
- `name`
- `supersedes`
- `requester_identity_id`
- `method`
- `response_at`
- `request_hash`
- `response`
- `response_salt`
- `response_hash`

The seven fenced columns are:

- `request`
- `request_salt`
- `request_secrets`
- `request_secrets_hash`
- `response_secrets`
- `response_secrets_hash`
- `pair_hash`

On `fa_message_pairs`, `fa_api` holds INSERT, plus
SELECT on the twelve readable columns.

Boot's root-row gate (item 0h) reads, as `fa_api`,
the `id`, `path`, and `name` of the root row
`/migrations/0000-root`. The fence therefore keeps
SELECT on those three columns, which are among the
twelve, and the SELECT policy never hides that row
(decision 4). A Postgres pin reads it as `fa_api`.

It holds nothing on the table beyond that: no UPDATE,
DELETE, TRUNCATE, REFERENCES, TRIGGER, or MAINTAIN, and
no SELECT on the seven fenced columns.

Elsewhere `fa_api` holds:

- SELECT on `schema_marker`, until item 0h retires it.
  Boot reads it today. The fence keeps its
  `schema_marker` statements; 0h removes them when it
  drops the table.
- SELECT on `fa_pii_deletes`, only if the policy
  subquery needs it. A red test settles this (Task
  "policy reads its view").
- USAGE on the schema.
- CONNECT on the database.
- EXECUTE on the functions it calls:
  - `fa_imf_fixdate`
  - `fa_pair_root`
  - `fa_message_body_bytes`
  - `fa_message_body_json`
  - `fa_request_id_of`, which the index
    `fa_message_pairs_request_id` evaluates on every
    INSERT as the inserting role (the plan's gap 2; a
    red INSERT test confirms the need)
  - the two organization-row functions (decision 5)
  - `fa_credential_secrets` (decision 6)

The fence revokes EXECUTE on every function of ours
from PUBLIC, then grants these back to `fa_api`.

LISTEN and NOTIFY are commands, not grants, and
`pg_notify` stays callable.

Every read of the table names its columns. No read
uses `*` or `head.*`. Each column list is exactly the
twelve readable columns, or a subset of them.

The type a read returns is `VisiblePair`, the pair as
`fa_api` sees it. It replaces `MessagePairEntity` on
the read side. `MessagePairEntity` stays the write row
and the statement bind. The memory backend projects its
reads to the same twelve fields, so a fenced read
fails in the fast memory suite before it reaches
Postgres.

### 3. `fa_owner`

`fa_owner` owns:

- the database and the schema;
- the table, its indexes, and its functions;
- the view and the policies;
- the root row, `schema_marker`, seed, and wipe.

The owner verbs are seed and wipe, and later item 6's
`check`. There is no `migrate` verb.

It holds CREATEROLE, so seed creates `fa_api`, and no
separate admin role exists. The host's first login
creates `fa_owner` itself (decision 8).

A member of `fa_owner` does not inherit CREATEROLE.
Every owner transaction therefore begins with
`SET LOCAL ROLE fa_owner`. That also makes `fa_owner`,
not the login, the owner of everything it creates.

`SET LOCAL` is used, not session `SET ROLE`, so the
role cannot leak through a pooled connection.

There is no FORCE ROW LEVEL SECURITY. The owner is
exempt from the policies, and that exemption is what
leaves the hidden pairs visible to the views a future
eraser needs.

### 4. The PII row policy

The view:

```sql
CREATE OR REPLACE VIEW fa_pii_deletes AS
SELECT path, response_at
FROM fa_message_pairs
WHERE name = 'pii'
  AND method = 'DELETE'
  AND left(path, 12) = '/identities/';
```

Policies:

- **`fa_api_select`**: `FOR SELECT TO fa_api`. It
  hides a row exactly when the row's `name` is `pii`,
  its `path` starts with `/identities/`, and some
  `fa_pii_deletes` row at the same `path` has a later
  `response_at`.
- **`fa_api_insert`**: `FOR INSERT TO fa_api WITH CHECK
  (true)`. The "Table migrations" bullet of TODO.md's
  later work narrows this policy so it refuses
  `/migrations/`. This item leaves it open.

Why "later `response_at`" is enough: within one
succession, stamps strictly increase. Each stamp is at
least the head's stamp plus 1 µs
(`ledger-statement-sql.ts:93-104`).

What the policy guarantees:

- The latest DELETE is never hidden.
- A PUT after a DELETE is visible.
- A hidden pair is never a head, so a blind PUT always
  finds the head.
- An in-order PUT that names a hidden pair finds no
  head with that id and answers 412.
- A new row passes the SELECT policy, so
  `INSERT … RETURNING id` works.
- The root row `/migrations/0000-root` is never
  hidden: the policy hides only `pii` rows under
  `/identities/`. Boot's root-row gate (item 0h)
  reads its `id`, `path`, and `name` as `fa_api`.

Every other family keeps its deleted history. The
membership read, organization name, and invitation
joins read only live PII, so they are unchanged.

The view runs with its owner's rights. The owner is
exempt from the policy, so the view does not recurse,
and the planner inlines it.

Two plan checks prove the head read stays on
`fa_message_pairs_document`:

- `EXPLAIN` in a Postgres test;
- a `./bin/measure --check` run.

The memory backend applies the same rule in
TypeScript, in `bufferTx`'s reads
(`api/backend-buffer-tx.ts:221-318`).

### 5. The organization row locks

Postgres locks a row only for a role that holds UPDATE
on a column of its table (the `SELECT` reference,
"The Locking Clause"). Granting `fa_api` UPDATE would
break the fence, so both locks move behind two
functions instead:

```sql
CREATE OR REPLACE FUNCTION
    fa_organization_row_for_share(organization text)
RETURNS SETOF uuid
LANGUAGE sql VOLATILE SECURITY DEFINER
SET search_path FROM CURRENT
AS $$ SELECT id FROM fa_message_pairs
      WHERE path = '/organizations/'
        AND name = organization
        AND supersedes = '00000000-…'::uuid
        AND method = 'PUT'
      FOR SHARE $$;
```

`fa_organization_row_for_update` is the same function
with `FOR UPDATE`.

- **`LANGUAGE sql`**, not plpgsql, because USAGE on
  plpgsql is one of the four revokes.
- **`SET search_path FROM CURRENT`** pins the schema
  the function was created in. That also makes it
  work in the tests' per-file schemas.
- **The lock outlives the call.** A row lock lasts
  until its transaction ends. A red test pins this.

Both modes stay, and so does the accepted residual:

- A `FOR SHARE` locker does not queue behind a waiting
  `FOR UPDATE`. Flow saves that overlap within one
  organization can therefore starve a roster write
  until `statement_timeout` (30 s) ends it as 504.
- Every flow save marks the genesis row, and when two
  saves overlap the mark becomes a MultiXact.

The memory twins are unchanged.

### 6. The credential verifier leaves the response body

A column grant cannot reach a secret that a
document's state holds, so the verifier leaves the
state. The verifier is minted by the server, and this
codebase already stores server-minted secrets as an
`authentication-info` line in `response_secrets`: the
authorization code (`api/authentication.ts:1758-1763`)
and the access token (`:338-358`). The PHC follows the
same idiom, as the line
`authentication-info: secret="<PHC>"`.

Changes:

- **The state drops `secret`.** It becomes
  `{identity_id, kind, status, at}`.
  `CREDENTIAL_KEY_READ_ROLES`, the one declaration of
  its kind (`api/family-registry.ts:146-155`), leaves
  along with its reader in `api/routes.ts:3570-3579`.
- **The wire PUT refuses a `secret`.** The validator
  rejects the key at the gate. Revocation sends none.
  A client never supplies a verifier: the server mints
  every one, in the seed, at sign-in rehash, and in
  any other server-formed credential pair the plan's
  sweep finds.
- **Server-formed credential pairs carry the line.**
  Seed rows keep their response secrets; only the
  request is stripped. A seeded verifier therefore
  survives.
- **Login reads the verifier through a function.**
  `fa_credential_secrets(path text, name text) RETURNS
  bytea` is SECURITY DEFINER, owned by `fa_owner`, and
  `LANGUAGE sql`. It returns the `response_secrets` of
  the head PUT at `(path, name)`, and only where `path`
  matches `/identities/%/credentials/`. Login picks the
  current password credential from the response
  bodies as today, then parses the returned lines with
  `shared/http-message/credentials.ts`.

  A new backend read, `getCredentialSecrets(path,
  name)`, wraps the function. Its memory twin reads the
  head row's `response_secrets`.

No answer the product forms may carry the verifier
line. The landing write splices its own secrets back
into the answer it serves (`mergeSecret`), so a
credential pair that a request's own answer serves
would send the PHC back to the client in a header.
Every answer is therefore formed through one former,
`answerWithSecrets` (`api/message-pair.ts`), which
drops the verifier line (`withoutVerifier`,
`shared/http-message/credentials.ts`) from every pair's
secrets, served or not. A credential pair may then
lead a composed answer, and a test pins that it does
without the line. Tests pin that no served response
carries `authentication-info: secret=`.

What remains is inherent. The role that verifies
passwords must read verifiers, so `fa_api` can still
fetch the live verifier of any credential it names.
Superseded verifiers, which hold old passwords people
reuse, become unreadable to it. So do the response
bodies served to clients. The decision states this
honestly rather than claiming more.

Authorization codes and refresh tokens are already
clean. A test pins that neither document body holds
its secret.

### 7. What PUBLIC holds

Postgres grants every role some rights through PUBLIC.
The reduction takes them back in two parts.

**Owner part.** Seed runs all four, inside its one
transaction (decision 9):

- `REVOKE CONNECT, TEMPORARY ON DATABASE … FROM
  PUBLIC`
- `GRANT CONNECT ON DATABASE … TO fa_api`
- `REVOKE ALL ON SCHEMA public FROM PUBLIC`
- `GRANT USAGE ON SCHEMA public TO fa_api`

`GRANT … ON DATABASE` takes no expression. Seed
therefore reads `current_database()` and quotes it with
`quotedIdentifier` (`api/backend-postgres.ts`), which
doubles each `"` and wraps the name in `"`, the
Postgres rule. The `SqlClient` seam carries no
fragments, so the driver's identifier escaping cannot
reach it. The name comes from the database itself,
never from a request.

`POSTGRES_DROP_SCHEMA` loses `GRANT ALL ON SCHEMA
public TO public` (`api/backend-postgres.ts:53-57`).
The re-grant pin at
`tests/backend-postgres.test.ts:202-211` changes with
it.

**Superuser part.** These four are the host's first
login's to run:

- USAGE on `plpgsql`. This is granted back to
  `fa_owner`, because `fa_message_body_json` is
  `LANGUAGE plpgsql` and creating it needs the
  language (the plan's gap 1). EXECUTE needs no
  language right, so `fa_api` still calls it.
- Large-object creation. A red test enumerates the
  exact `lo_*` functions on 18.7.
- The 21 advisory-lock functions.
- SELECT on `pg_catalog` and `information_schema`.
  This is granted back to `fa_owner`.

Two things follow:

- `api/postgres-client.ts` sets `fetch_types: false`.
  A red test confirms that postgres.js 4.1.1 connects
  and serves this way with catalog reads revoked.
- Boot's `to_regclass` and `SHOW` must still answer
  for `fa_api`. A red test pins both.

`publicHoldings(tx)` names which of the four PUBLIC
still holds. It asks the privilege functions with the
role `public`. Seed reports the result after its
transaction commits, as information, never as drift,
because the owner cannot make those four revokes. Item
6's `check` reuses `publicHoldings`.

None of the four touches what the fence guarantees. A
host without a superuser keeps them as its recorded
seam, and still serves.

### 8. Logins and the host's first login

A **foreign login** is one that belongs to none of our
roles. It cannot connect.

The host's first login runs two fixed steps once, as
two SQL files, so that a host without a superuser can
run the first and record the second as its seam:

- **The host step** (a superuser, as compose's
  `fa_root`; a non-superuser host holding CREATEROLE
  and owning the database grants itself `fa_owner`
  WITH SET TRUE, INHERIT FALSE after creating it and
  before the two ALTERs, decision 14):
  - create `fa_owner` (NOLOGIN, CREATEROLE);
  - create the owner login, IN ROLE `fa_owner`, with
    its password from the environment through psql's
    `\getenv`;
  - make `fa_owner` the owner of schema `public`, then
    of the database (`ALTER SCHEMA public OWNER TO
    fa_owner`, then `ALTER DATABASE … OWNER TO
    fa_owner`; decision 14 says why in that order).
- **The superuser step:** the four revokes of decision
  7, with their grants back to `fa_owner`.

In compose the first login is `fa_root`, the image's
`POSTGRES_USER`, a superuser, and it runs both steps.
Render's first login is not a superuser (decision 14).

`fa_api` must never be `fa_root`.

Compose names its logins `fa_owner_compose` and
`fa_api_compose`. They carry the `fa_` prefix, and the
`_compose` suffix names the deployment.

After seed has created `fa_api`, an owner session
creates the API login with `SET ROLE fa_owner; CREATE
ROLE fa_api_compose LOGIN PASSWORD :'pw' IN ROLE
fa_api`. This is a deployment script step in
`bin/compose-lib`, never product code. The creator of
`fa_api` holds ADMIN on it, so the grant succeeds.

Roles belong to the cluster and survive every wipe.
Every role creation therefore checks first, and a
seed after a wipe creates no role.

The compose order is up, then wipe where asked, then
seed as the owner, then the API login step, then
serve.

### 9. Seed owns the roles and the reduction

There is no `migrate` verb. The executable keeps its
three verbs, `serve`, `seed`, and `wipe`
(`server/main.ts:17-31`). Wipe and reseed is the only
upgrade path; table migrations are the "Table
migrations" bullet of TODO.md's later work.

Seed reads `FA_POSTGRES_OWNER_URL`, which must name an
`fa_owner` member, and runs one owner transaction:

1. `SET LOCAL ROLE fa_owner`.
2. Create each absent `fa_` role, checking first.
   Today that is `fa_api`. The role list, `FA_ROLES`,
   stays beside the DDL in `api/schema-postgres.ts`.
3. Revoke CONNECT and TEMPORARY on the database from
   PUBLIC, and grant CONNECT to `fa_api`.
4. Revoke the schema from PUBLIC and grant USAGE to
   `fa_api` (the schema half of decision 7).
5. Run the DDL, then the fence (decision 10), then
   write the marker.

Step 4 ends by asking, with the privilege functions
and the role `public`, whether PUBLIC still holds
CONNECT or TEMPORARY on the database, or USAGE or
CREATE on schema `public`. A REVOKE by a role that does
not own the object only warns, and the driver drops
the warning, so a reduction can fail silently. If
PUBLIC still holds any of the four, seed throws
`PublicStillHoldsError`, whose message names only the
rights (`PUBLIC still holds schema public USAGE;
refuse to seed`); the transaction rolls back and the
verb exits 1.

After the transaction commits, seed reports
`publicHoldings` as information. If that report itself
fails, the seed has still committed: the verb writes a
`warn` line, `seeded; the public holdings report
failed`, with the SQLSTATE, and exits 0.

A Postgres pin measures on 18.7 that CREATE ROLE and
the database-level REVOKE and GRANT roll back with the
seed's transaction. A failed seed therefore leaves
nothing behind: no role, no database revoke, no
table.

Seed already refuses a database that holds our table.
Two seeds racing to create a role leave one committed
and one rolled back.

### 10. One fence function, one caller

`postFence(tx)` runs the fixed `POSTGRES_FENCE`
statements, which live in `api/schema-postgres.ts`
beside the DDL:

- the schema half of decision 7;
- `ENABLE ROW LEVEL SECURITY`;
- `CREATE OR REPLACE` of the view and the three
  functions;
- `DROP POLICY IF EXISTS` and `CREATE POLICY`, for
  both policies;
- `REVOKE ALL` on the table, the view,
  `schema_marker`, and every function, from PUBLIC
  and `fa_api`;
- the grants of decision 2.

The statements name no schema except `public`, so
`search_path` places every object. That is how the
tests' per-file schemas work.

Views, policies, and grants hold no data, so the
fence is rebuilt whole every time and needs no path
from one fence to the next.

Its one caller is seed, inside its one transaction,
after the DDL and before the marker.

Wipe drops the schema, and every schema object goes
with it. The roles and the database-level revokes
remain.

### 11. What this item does not change

No column is added, dropped, or altered.
`POSTGRES_MESSAGE_PAIRS_TABLE` stays byte-identical.
No stored row is updated or deleted. A test pins both
facts:

- the digest of the table DDL text;
- the absence of `ALTER TABLE … COLUMN`, `UPDATE`, and
  `DELETE` from `POSTGRES_FENCE`.

Rows written after this item differ in one place: a
credential's verifier moves from the response body to
a response secrets line. That move is the TODO's own
requirement ("leave when the hash leaves the body"),
and item 0i's reseed lands it everywhere.

Every byte stays recorded. Roles fence live readers
only, so a dump or a backup still carries the whole
table.

### 12. Environment names (item 0e coordination)

One name per database login, everywhere. Each verb
reads the URL of the login it runs as, by that login's
name:

- `serve` reads `FA_POSTGRES_API_URL`, an `fa_api`
  member.
- `seed` and `wipe` read `FA_POSTGRES_OWNER_URL`, an
  `fa_owner` member, and so will item 6's `check`.

`FA_POSTGRES_ROOT_URL` names the compose superuser and
`FA_POSTGRES_HOST_URL` the host's first login; neither
is a verb's. The scripts, the Postgres tests, compose,
and both Render services hold each URL under its own
name, and no script renames one for a child.

This reverses the first form of this decision, in which
every verb read one name and only the value differed:
that name meant the api login on the web service and the
owner login on the owner service. The operator's ruling
of 2026-11-25 gives each login one name in every place,
so a variable says which credential it holds wherever it
is read.

`mint_compose_env` mints three passwords:

- `FA_POSTGRES_ROOT_PASSWORD`, which compose passes to
  the image as `POSTGRES_PASSWORD`, one of the two
  edges item 0e keeps;
- `FA_POSTGRES_OWNER_PASSWORD`
- `FA_POSTGRES_API_PASSWORD`

Item 0e's spec (`fa-prefix-design.md`, branch
`fa-prefix`) settles the rest of the shared names:

- the database is `fa_ledger`, and `<database>` in
  this spec means it;
- the compose superuser is `fa_root`;
- the notify channel is `fa_events`;
- the test schemas are `fa_test_…`;
- the compose projects are `fa`, `fa-develop`,
  `fa-test-postgres-$$`, and `fa-measure-$$`;
- the other variables are `FA_JWT_HMAC_SIGNING_KEY`,
  `FA_PORT`, and `FA_TRUSTED_PROXY_HOPS`;
- postgres.js's `PG*` reads stay a named edge.

Item 0e creates no roles. Its oracle
(`tests/fa-prefix.test.ts`) requires every CREATE in
`api/` and `server/` to name an `fa_` object. Every
object this item creates does: the roles, the view, the
policies, and the functions. Where the two specs
differ, item 0e's names win, and the plan's first task
reconciles them.

### 13. Removed, never erased

Until the eraser ships, the page says the personal
information is removed from the application. It never
says erased or deleted.

The code's word `erased` becomes `deleted`, which is
HTTP's verb for the DELETE head that made the state.

These changes are separate from the fence and are
split by kind:

- **(a)** A pure rename of `erased` to `deleted`:
  identifiers, comments, and test names, across
  `shared/types.ts:621,628`, `client/`, `web-app/`,
  `api/` comments, and `tests/`.
- **(b)** A pure rename of the Erase-action
  identifiers (`buildEraseButton`,
  `identity-erase-btn`, `confirm-erase-*`,
  `data-identity-action="erase"`) to `remove`.
- **(c)** A content change to the UI text:
  - "Erase PII" becomes "Remove PII";
  - the dialog's "Erase personal information?" and its
    sentence say that the information is removed from
    the application;
  - the button becomes "Remove"
    (`web-app/identities/detail.html:11,16,25`;
    `web-app/identities/detail.ts:290,293`).

Not part of the rename: three non-PII uses of
"erased" (TypeScript type erasure at
`api/routes.ts:359` and `api/document-family.ts:34`,
`:156`) and "erase the sort chip".

### 14. Render as a host

The master measured Render read-only on
2026-11-21:

- It runs PostgreSQL 18.4.
- The provisioned login, `fusion_angle`, is not a
  superuser. It holds CREATEROLE and CREATEDB, and it
  owns the database `fusion_angle` and the schema
  `public`. The hosted names stay, per the operator's
  answer to item 0e.
- The cluster also holds Render's own roles:
  `postgres` (a superuser), the logins `datadog`,
  `primaryuser`, and `render_conn`, and `render_mgmt`.
- The operator has disabled external access.

What follows from those measurements:

- **Version.** Every privilege rule this design relies
  on exists unchanged across 18.x:
  - column privileges checked after `*` expands;
  - row security, policy recursion, and the owner's
    exemption;
  - the creator's implicit ADMIN (16 and later);
  - the MAINTAIN privilege (17 and later);
  - `SET search_path FROM CURRENT`;
  - the lock clause's UPDATE requirement.

  Postgres minor releases carry fixes, not changes of
  privilege semantics. So no measured claim depends on
  18.4 against 18.6 or 18.7.

  The one number that could move is the policy's head
  read cost, which depends on the planner and the
  hardware. It is not a correctness claim, and Render's
  is measured after deploy (decision 4's
  `./bin/measure` check), never assumed.

  The plan's platform pins run on compose's 18.7.
- **The host step runs as `fusion_angle`.** It holds
  CREATEROLE, so it can create `fa_owner` with
  CREATEROLE and create the owner login IN ROLE
  `fa_owner`.
  - Before it can hand the schema and then the database
    to `fa_owner`, it must be able to SET ROLE
    `fa_owner`. As the creator it holds ADMIN only, so
    the step first grants itself `fa_owner` WITH SET
    TRUE and INHERIT FALSE.
  - It hands over the schema before the database:
    measured on Postgres 18.4 (2026-11-22), a
    non-superuser host login loses CREATE on the
    database once `fa_owner` owns it, and `ALTER SCHEMA
    public OWNER` needs that CREATE (42501 otherwise).
  - `fusion_angle` stays the host's first login, as
    `fa_root` is compose's. Neither service holds its
    URL.
- **The four superuser revokes are Render's recorded
  seam.** No superuser is offered. PUBLIC keeps
  plpgsql, large-object creation, advisory locks, and
  catalog reads there.

  None of the four reaches what the fence guarantees.
  Seed's `publicHoldings` report names all four on
  Render, as information.

  `fetch_types: false` stays harmless there.
- **Render's host roles and CONNECT.**
  - The reduction revokes CONNECT on the database from
    PUBLIC. That would also refuse `datadog`,
    `primaryuser`, and `render_conn`, the logins Render
    operates the cluster with.
  - Refusing them buys no security. `postgres`, a
    superuser Render holds, bypasses every grant
    anyway. And CONNECT alone gives a role nothing of
    ours, because the table, the view, `schema_marker`,
    and our functions are all revoked from PUBLIC.
  - Refusing them would cost reliability: monitoring,
    and possibly management, of the product's own
    database would break.
  - So reliability decides. The deployment grants
    CONNECT on its database to those three host logins
    by name, as a recorded host seam.
  - That grant is a host step. Item 0i runs it as
    `fa_owner` before the first seed, so no moment
    exists in which the host logins are refused. It is
    never part of the product's DDL, and the fence
    never changes for it.
  - Seed revokes CONNECT from PUBLIC only, so the
    named grants, made before it, survive the first
    seed, every wipe, and every reseed. The database
    outlives a wipe.
  - `render_mgmt` cannot log in, and `postgres` needs
    no grant, so neither is named.
  - If Render later shows another host login refused,
    adding it to that host step is the fix.
- **Two services on one image.**
  - The web service's `FA_POSTGRES_API_URL` names an
    `fa_api` login and nothing else.
  - The owner verbs (`seed` and `wipe`, and later
    item 6's `check`) run as one-off jobs on a
    dedicated Render owner service. It runs the same
    image, and its `FA_POSTGRES_OWNER_URL` names an
    `fa_owner` member.
  - The owner credential therefore never enters the
    serving process.
  - The logins are the deployment's to name; the
    recommended names are `fa_owner_render` and
    `fa_api_render`.
- **Item 0i owns every Render-path change.** That
  covers:
  - `./bin/deploy`'s Render branch;
  - the Render branches of `bin/postgres-seed` and
    `bin/postgres-wipe`;
  - the owner service;
  - Render's host step, the self-grant above, and the
    host-login CONNECT grant;
  - the first live run.

  This item changes only the local and compose paths.
  The product it ships is host-agnostic: the fence
  names no host role, and seed reads the database's
  name from `current_database()`.

**What item 0i must change.** Its Render runbook's
`migrate` job goes away. The owner service's jobs are
seed and wipe only. The host-login CONNECT grant runs
before the first seed, because seed's REVOKE from
PUBLIC is the moment that would otherwise refuse the
host logins.

## Verification

Each red test is written before the change that turns
it green.

**The oracle**, `tests/pg-fence.test.ts`, runs under
`./bin/test postgres`. As the `fa_api` login it checks
that each of these is refused:

- SELECT of each fenced column, `SELECT *`, and
  `RETURNING request`;
- UPDATE, DELETE, and TRUNCATE;
- `FOR SHARE` and `FOR UPDATE` on the table;
- `CREATE TEMP TABLE` and CREATE in the schema;
- a `pg_class` read;
- `pg_advisory_lock`;
- `lo_create`;
- a `DO` block;
- `fa_credential_secrets` on a path outside the
  credentials paths, which returns nothing.

It also checks that INSERT and SELECT of the twelve
readable columns succeed, and so do the two lock
functions, with each lock held to transaction end.

The same file also covers:

- A foreign login cannot connect. Root creates the
  login and drops it afterwards.
- PII versions before a DELETE are hidden. The DELETE
  head and any later PUT are visible.
- An in-order PUT naming a hidden pair answers 412.
- The `EXPLAIN` of the head read uses
  `fa_message_pairs_document`.
- As `fa_api`, the `id`, `path`, and `name` of the
  root row `/migrations/0000-root` read through the
  row policy (boot's root-row gate, item 0h).
- Seed creates `fa_api` when it is absent and reduces
  the database and the schema. A seed after a wipe
  creates no role.
- CREATE ROLE and the database-level REVOKE and GRANT
  roll back with a failed seed transaction, so the
  cluster is left as it was.
- `publicHoldings` reports nothing under compose's
  init and names a revoke after root re-grants it.
- No script or compose file names `migrate`.

**pg-races.** Every paused-flow pin in
`tests/pg-races.test.ts` (`:791`, `:866`, `:1051`,
`:1085`, `:1107`, `:1144`) passes with its backend and
paused clients connected as the `fa_api` login:

- The schema is set up as the owner.
- The `pg_stat_activity` probe and the advisory-lock
  holder (`:619-633`) connect as root.
- The If-Match holder's `FOR UPDATE` (`:701-713`) runs
  as the owner.

**Memory parity.** The memory suite pins three
things:

- the twelve-field projection;
- the PII hiding rule;
- `getCredentialSecrets`.

It also pins the credential state without `secret`,
the wire PUT refusing `secret`, and login through the
secrets line.

**Docs.** ARCHITECTURE.md's two KNOWN seams are
reworded, not closed:

- "A raw dump still has verbatim auth messages"
- "Erased PII persists as superseded pairs"

Both now say that the bytes persist in the owner-only
ledger and that `fa_api` reads none of them.

SCHEMA.md gains the roles, the column fence, the
policies, the view, and the functions, and "PII
erasure is a tombstone" becomes "PII removal is a
tombstone". AGENTS.md's env and login lines change,
and its executable verbs stay `serve`, `seed`, and
`wipe`; seed's new duties (roles, the database and
schema reduction, the `publicHoldings` report) are
written where it describes seed.
TODO.md's 0f bullet leaves per the close protocol, and
`## Sequencing` keeps "item 0f rewords two and closes
none".

## Left to the builder

- The seed-side module's name for `publicHoldings` and
  the function lists, and where seed's role and
  database statements live beside its transaction.
- The exact names of the init SQL file and the
  login-creation step.
- How `VisiblePair` threads through `db.ts`'s
  interfaces.
- Which test helper reads a whole row as the owner
  for the roughly 97 test lines that read fenced
  fields. They may read the statement's answer instead
  where that suffices.

## Open for the operator

1. **Render: settled.** The master settled this item
   in conversation, and decision 14 records it. Owner
   verbs run as jobs on a dedicated owner service, and
   item 0i owns the Render paths.
2. **A stale TODO claim.** TODO 0f says the membership
   read omits `invitee_email`. It does not:
   organization-nest invitation reads join
   `invitee_name` and `invitee_email` from live PII
   (`api/invitations-domain.ts:500-531`). The fence
   does not depend on it either way, because live PII
   stays visible. This spec changes nothing there, and
   the TODO line should be corrected at close.
