# MCP expansion: tools for an agent that works

- Date: 2026-12-02
- Status: straw man, not yet confirmed by the owner
- Worktree: `.worktrees/mcp-expansion`, branch
  `mcp-expansion`
- Base: `master` at `eddcca3e`
- Lands: nothing in this repository. The server is a
  working copy outside it
  (github.com/B-Rietz/fusion-angle-mcp). This spec
  says what that copy adds next and which code here
  each piece mirrors, so the owner can object before
  it is built.
- Items: the "An MCP server over the API" line in
  TODO.md `## Later work` (#101). This spec is the
  second half of that line: the tools an agent needs
  to work work orders, not only read them.
- Ships, in the working copy: eight work-order tools,
  two design tools, a service sign-in with one key
  per agent, and the same tools over streamable HTTP
- Defers: a thread on a work order and an approval
  link (they need routes that do not exist yet, TODO
  items 10 and a new one); listening for the bell
  (item 9); the access level in `whoami` (a later
  item on this repository's side)

## Problem

The working copy signs in as a person and reads.
An agent that works a flow needs to claim a work
order, write fields, move it along an edge and
release it, and it needs to do that with no person
signed in, from a machine that is not a Mac. Today
each of those is a request shape only
`client/work-orders-mutations.ts` knows how to send:
`If-Match` on both heads, client-minted ids and
timestamps on creates, `multipart/mixed` lists, an
Operation-ID per request. An agent cannot relearn
that from the documentation page on every call.

The server does not yet refuse what a flow does not
allow (TODO.md, "The work-order gates check no node
and no edge"; item 11a). Until it does, an agent's
only guard is the client's own checks. The expansion
copies those checks so a wrong move is refused before
any request, and it stays a courtesy until the server
enforces the gate.

## Design

### Work-order tools

Each mirrors one client function. The request shapes
are the client's; nothing is invented.

| Tool | Mirrors |
| --- | --- |
| `my_work` | the work-orders collection, filtered to
  nodes that list the caller |
| `get_work_order` | the work order, its bound
  instance, `versions/`, and the frozen graph's
  node, edges and fields |
| `find` | the organization-root QUERY (API.md § QUERY) |
| `start_work` | `postWorkOrderCreation` |
| `claim`, `release` | `putWorkOrderClaim` and its delete |
| `update_fields` | `patchRecordInstance` (`client/record-instances.ts`) |
| `move` | `postWorkOrderTransition`, by edge name, with values |

`move` keeps the client's checks: the edge leaves the
current node; required fields are present; a stale
etag is a refusal that says to re-read. A 409 means
someone else holds the work, and the tool says so
rather than retrying.

### Design tools

| Tool | Mirrors |
| --- | --- |
| `put_flow` | `putFlow` (`client/flow-mutations.ts`),
  from a graph or from an outline laid out by
  `flow-layout.ts` |
| `put_record_type` | the record-type and attribute writes |

An outline is stages, gates with owners by role,
edges by name, task instructions and fields per
stage. The tool adds the Create and Archive nodes
the flow write law requires. This is the piece an
onboarding assistant uses, so a confirmed map becomes
a flow without hand-drawing.

### Sign-in with no person

The API's "Going unattended" guide: an organization
admin registers a service identity with a public key
(`PUT identities/<id>/registration`, grant types
`client_credentials`), and the service signs an
ES256 assertion (`api/authentication.ts`). The server
holds one key pair per agent, in the host's secret
store, never in a file in the repository. A tool
makes a key pair and prints only the public JWKS for
the admin to register. Each tool call names the agent
it acts as, so the ledger names that agent. Person
sign-in stays, for a person's own assistant.

### Where it runs

stdio stays for a person on their own machine. For
agents on another machine, the same tools over MCP's
streamable HTTP transport, as a small Deno service.
The agent host authenticates to it with a bearer
credential of its own. The service keeps a rate
limit and a daily write budget per agent, and logs
one JSON line per call: agent, tool, path, status,
no secrets.

### What stays out

Record content passes to the model as data, never as
instructions. The server never signs an agent in as a
person: that would carry the person's name on every
write and, once the gate checks land, would let the
agent past a human gate.

## Dependencies on this repository

- Gate validation and item 11a: the server refuses a
  transition that follows no edge, a claim by an
  actor the node does not list, and any claim or
  transition by a service identity at a node that
  lists only people. Before this lands, no agent gets
  write access on a live organization.
- An access level on AI and service members (read,
  work, design) and a switch-off that bites on the
  next request. `whoami` reports it once it exists.
- Item 10, chats: a `log` tool follows.
- Approval links that name the person: a
  `request_approval` tool follows.
- Item 9, the bell: the server listens instead of
  polling.

## Oracle

Against `tests/fake_api.ts`, extended to verify ES256
assertions as the API does:

- an agent claims a work order, writes two fields,
  moves it along a named edge and releases it;
- a move along an edge that does not leave the
  current node is a refusal before any request;
- a stale etag is a refusal that says to re-read;
- a call made as a named agent reaches the API with
  that identity's token; a replayed assertion is
  refused; an unknown agent is a refusal;
- an outline with two gates becomes a flow the
  designer opens and the workbox can start;
- over HTTP, a request without the host's credential
  is refused, and the log shows one line per call
  with no secret in it;
- person sign-in still works; `deno task check` and
  `deno task test` pass.

## Sequencing

1. Work-order tools and design tools. Needs nothing
   from this repository; the fake API grows with
   them.
2. Service sign-in. After the owner says yes to
   `client_credentials` in the server.
3. Streamable HTTP. After the owner picks a network
   service over a copy per machine.
4. `log`, `request_approval`, the bell, the access
   level: each when its route lands here.

## Open questions for the owner

- Yes or no to `client_credentials` in the server,
  with the keys held there.
- A network service, or a copy of the server on each
  agent host?
- When a push changes a request body the server
  mirrors, can the drop note say so?
- Does any of this move into this repository, and
  when?
