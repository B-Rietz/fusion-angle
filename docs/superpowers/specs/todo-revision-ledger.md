# TODO.md revision: the reconciled ledger

Companion to `todo-revision-design.md`. One block per
top-level entry and `## Sequencing` bullet of TODO.md at
master `13baae05b`, keyed by the line its first line held
there (`L<line>`), then one block per member of the
"Unpinned but pinnable" catalog (`C<line>`).

Generated once from the reconciled rows of the analysis
(2026-12-02); it records that analysis and is not kept in
step with TODO.md. `Rank:` is harm, Commandment, cost, as
the spec's key defines them. "Position" is the entry's place in its
section's final order. Evidence names code by symbol; any
line number in it was true on 2026-12-02 and may drift.

## Entries

### L41 — A person's first sign-in

- Rank: 3 · II · C2; verdict Open; action rewrite; from Critical product path
  to Critical product path, position 7; article 6, abomination 0.
- Formerly item 5.
- Evidence: No email adapter, no forgot-password or set-password link anywhere
  under api, client, server, or web-app (grep for forgot, reset password,
  mailer, smtp finds only the sign-in form's email field in
  web-app/auth/index.ts). postHumanMemberCreation (client/members.ts) still
  lands identity, PII, and membership with no credential;
  formSeedCredentialMessagePairs (api/mock-data/seed-message-pairs.ts) is
  still the only credential minter. The credentials validator already accepts
  kind 'password' (api/validators.ts, the ['password'] list), as the entry
  says. Shipped parts: none; invitation email delivery is open too.
- Depends on: none open
- Notes: RECONCILED: doc: "item 0f's discipline" ->
  docs/superpowers/specs/ledger-fence-design.md | ANALYST: Intro sentences
  that report shipped work rather than work to do: the second sentence, "The
  0-items finished the release: the ledger's one deploy — fa_ names (shipped;
  ...), the fence (shipped; ...), FA_GIT_SHA (shipped; ...), the marker
  retired and boot's gates (shipped; ...), and the wipe and reseed that landed
  them (shipped 2026-12-02; ...)", is wholly a shipped record (all five specs
  exist under docs/superpowers/specs/). The fourth sentence, "An item's number
  is its name ... specs and plans written before the 0-items were named call
  0f and 0h items 2 and 3", is a naming key that exists only to decode
  references to shipped items. Sentences one and three are work to do. Entry
  faults: "item 0f's discipline" references a shipped item number; cited line
  numbers have drifted (seed-message-pairs.ts:2458 is now 2421).

### L62 — Operable

- Rank: 1L · I · C3; verdict Partly; action rewrite; from Critical product
  path to Critical product path, position 1; article 7, abomination 13.
- Formerly item 6.
- Evidence: Shipped: the outside door to the database is closed, the operator
  having emptied Render's IP allow list (recorded as "Told by the operator" in
  docs/superpowers/specs/ledger-wipe-reseed-design.md); only the brainstorm's
  confirmation remains. Open: no check verb (server/main.ts knows only serve,
  seed, wipe); assertServingPrivileges (server/postgres-gate.ts) still
  measures only fenced-column SELECT, UPDATE, DELETE, TEMPORARY; no
  fa_archiver role anywhere in server or api; ./bin/deploy has no
  cross-environment guard before run_owner_job wipe; api/api.ts still logs
  'fence read failed' and 'request failed' as label, object, error; the edge
  still stamps its own performance.now() (handleHttpRequest,
  server/http-server.ts) while incomingContext (api/request-context.ts) mints
  requestAt and arrivalMs separately; the 413 and 429 are bare jsonResponse
  with no request-id and the outer bare catch drops the error; no alert;
  FA_TRUSTED_PROXY_HOPS is read but the KNOWN throttle seam is still listed in
  ARCHITECTURE.md.
- Depends on: 3982 (examination report) per Sequencing
- Notes: RECONCILED: doc: drop "Item 4 shipped."; 0f refs and "item 2's hiding
  rule" (old name of 0f) -> ledger-fence spec path; name the throttle seam as
  KNOWN (3999 leaves); shipped part: ipAllowList emptied | ANALYST: Document
  faults: "Item 4 shipped" and "item 0f's principle" reference shipped item
  numbers; "item 2's hiding rule" uses the pre-rename number for 0f (the
  intro's own key says older documents call 0f item 2), so this live entry
  speaks the retired name. The entry bundles at least six independent concerns
  (backup and restore, the check verb, the archiver, the deploy guard,
  structured error logs and one clock, alerting, proxy hops); its own size is
  the spec's first question. Strongest reason Partly might be wrong: the IP
  allow list was closed by the operator outside the repo, and the entry itself
  still asks the brainstorm to confirm it, so a reader may count it as
  unshipped.

### L142 — The membership profile

- Rank: 2 · IV · C2; verdict Open; action rewrite; from Critical product path
  to Critical product path, position 5; article 3, abomination 0.
- Formerly item 7.
- Evidence: HumanProfile still lives in shared/types.ts; profileOf
  (client/members.ts) still reads title, department, strengths,
  team_dimensions off the identity; buildHumanMemberMap still seats { present:
  false }. No organization_name or invited_by_name anywhere in api, client, or
  shared. No membership-profile validator in api/validators.ts. The invitation
  join of invitee_name and invitee_email (api/invitations-domain.ts) exists,
  as the entry says. Shipped parts: none.
- Depends on: none open
- Notes: RECONCILED: doc: bare "admin"; the "Lands before items 11 and 12"
  clause goes to the operator (3994 judged False) | ANALYST: Document fault:
  "the admin holds two memberships with one title" names a person bare
  "admin"; say "the seeded organization admin". The claim that items 11 and 12
  read the profile is not borne out (see the 3994 row).

### L169 — The bell reaches the browser

- Rank: 2 · I · C2; verdict Open; action keep; from Critical product path to
  Critical product path, position 3; article 4, abomination 0.
- Formerly item 9.
- Evidence: No LISTEN, EventSource, or text/event-stream in api, server,
  client, web-app, or shared. notifyPayload and PG_NOTIFY_PAYLOAD_MAX_BYTES =
  8000 with the {"kind":"full"} fallback stand in api/advisory-lock.ts as
  cited; tests/advisory-lock.test.ts still holds 'postgres notify is issued;
  server never LISTENs'; ARCHITECTURE.md KNOWN seams still lists
  Stale-until-navigation. Shipped parts: none.
- Depends on: none open
- Notes: Precedence over 10 and 12 is stated in the entry and in Sequencing;
  item 13 also consumes 9 (LISTEN in each replica) but no Sequencing bullet
  names 9 → 13.

### L189 — Chats

- Rank: 3 · VIII · C2; verdict Open; action keep; from Critical product path
  to Critical product path, position 8; article 10, abomination 0.
- Formerly item 10.
- Evidence: No chat route, collection, or page: grep for /chat, 'chat' across
  api, client, web-app, shared finds nothing. getDocumentHistory exists on the
  message-pair store (called from api/routes.ts and
  api/derive-identity-tokens.ts) as the derive the entry proposes. Shipped
  parts: none.
- Depends on: 9
- Notes: The citation api/message-store.ts:20 for getDocumentHistory should be
  found by symbol; it is now a messagePairs method.

### L203 — Processes

- Rank: 3 · IX · C3; verdict Open; action keep; from Critical product path to
  Critical product path, position 9; article 13, abomination 5.
- Formerly item 11.
- Evidence: documentLifecycleEvents (api/derive-documents.ts) still called
  three times in api/derive-flows.ts; FLOW_DOCUMENT_BODY_KEYS still holds
  state, state_at, state_event_id (api/validators.ts); initialStateEventId
  still in the create body (api/routes.ts). Includes, each still open:
  tests/adapters-flow-publish.test.ts has zero_members and dead_end checks but
  no dangling-reference check; flow tags remain API-only (TEST-PLAN "Flow
  Designer — Flow Tags"); the Auto Layout switch handler in
  web-app/flows/detail.ts still calls commit, not commitAndFit; in-place
  vb.x/vb.y/vb.w/vb.h writes remain in web-app/app/presenters/flow-designer.ts
  (#panToRevealSelected, #handlePanelTransition, the resize path);
  hasUndoHistory is still versions.length > 1 in
  web-app/app/flow-operations.ts; rotation still computed in
  web-app/app/flow-layout.ts. Shipped parts: none found.
- Depends on: 10; 7 per Sequencing (disputed, see 3994)
- Notes: Document faults: "the canvas entries of the genericity bullet" points
  at another entry by description, not by line (it is the "Genericity — DRY,
  even once" entry at line 3311). "Kept: ... all-see-all" contradicts item
  11a, which replaces it; one of the two must say which wins. Several canvas
  debts (Auto Layout fit, viewBox mutation, resize gesture guard) need no
  process engine and could ship before it.

### L259 — Assigned workbox pool

- Rank: 2 · II · C1; verdict Open; action keep; from Critical product path to
  Critical product path, position 4; article 5, abomination 0.
- Formerly item 11a.
- Evidence: postWorkOrderClaimOp (api/routes.ts) validates the body, then
  claimedVersion and refuses only change.kind 'held' with 409 'work order is
  already claimed'; neither it nor api/work-order-version.ts reads memberIds.
  buildInboxItems in web-app/app/presenters/workbox-inbox.ts has no memberIds
  filter. Shipped parts: none.
- Depends on: none (Sequencing's 11 → 11a is not needed, see 3996)
- Notes: RECONCILED: 11a can land before 11 (3996); 11 then keeps the assigned
  pool | ANALYST: The entry has a clear oracle (Tony cannot claim a work order
  on a node listing only Sarah). It contradicts item 11's "Kept: all-see-all";
  a reader of 11 alone would keep the pool this item retires.

### L281 — Headless AI worker

- Rank: 3 · I · C3; verdict Partly; action rewrite; from Critical product path
  to Critical product path, position 10; article 5, abomination 0.
- Formerly item 12.
- Evidence: Shipped part of the Includes: "an AI seat's identity is a service
  identity with an accepted membership" — the AI creation op in
  api/invitations-domain.ts writes the identity as { kind: 'service' } and the
  membership with state 'accepted'. Already in the tree as the entry says: the
  client_credentials grant (api/authentication.ts), withNodeTaskInstructions
  (web-app/app/presenters/flow-designer.ts), and the agentIds field on nodes
  (shared/types.ts). Open: no worker process, no model adapter; AI checkboxes
  still display-only (web-app/app/presenters/flow-designer-view.ts:
  "Display-only until a roster seat names an agent"; FLOW-CANVAS.md ## Members
  and attributes).
- Depends on: 9, 10, 11a; 11 and 7 per Sequencing
- Notes: RECONCILED: shipped part of Includes: AI seat identity is a service
  identity with an accepted membership; cited pin drifted | ANALYST: The cited
  pin tests/family-registry.test.ts:98-105 is now 'ai-agents is an
  organization-plane family', which does not pin a roster seat naming an
  agent; the citation has drifted onto an unrelated test. Strongest reason
  Partly might be wrong: the "service identity with an accepted membership"
  clause may be a design statement, not work, in which case the verdict is
  Open.

### L309 — Two processes

- Rank: 2L · I · C3; verdict Open; action rewrite; from Critical product path
  to Critical product path, position 6; article 7, abomination 0.
- Formerly item 13.
- Evidence: isClaimUnlapsedAt (api/work-order-version.ts) still judges against
  received.requestAt (postWorkOrderClaimOp passes now: received.requestAt),
  and requestAt is nowUtc() in incomingContext (api/request-context.ts); no
  claim-expiry event. ARCHITECTURE.md still says "do not run two replicas" and
  still lists KNOWN seam "Single mint process — server/boot.ts". Shipped
  parts: none (item 4's probe is a precondition, not a part).
- Depends on: 6, 9; the claim-expiry event first (4006)
- Notes: FINAL: tier 2L (round 4: an outage after a second fault is 2L) |
  RECONCILED: tier 2 not 1L: harm while open is unavailability after a crash,
  no data harm; doc: item 4 refs -> /status (e5a5d501f); drop the
  examination-report citation (findings superseded, 3982) | ANALYST: Document
  faults: "Consumes items 4, 6, 9" and "item 4's probe" reference a shipped
  item number. The cited "examination report's lock and growth findings" are
  largely superseded: the advisory locks the report examined (lockRequest,
  lockDocument) have no caller now (advisoryKey is unused; locks are FOR SHARE
  and FOR UPDATE on the organization's genesis row in api/schema-postgres.ts),
  and the report names no growth finding by that word.

### L330 — Unify the three member kinds

- Rank: 4 · III · C3; verdict Open; action rewrite; from Critical product path
  to Critical product path, position 11; article 1, abomination 0.
- Formerly item 14.
- Evidence: memberNamesOf (api/member-names.ts) and membershipSearchJoinsOf
  (api/membership-search.ts) still read /ai-agents/ and /services/ separately;
  the creation ops in api/invitations-domain.ts still branch per kind; three
  presenters remain. grep -rn "'/ai-agents/'\|'/services/'" api prints six
  lines (three files, two each), not the five the oracle names. Shipped parts:
  none.
- Depends on: Table migrations (2265) only if a tenant's data exists first;
  see 3988
- Notes: RECONCILED: coordinator: Table migrations does not cover a document
  move; write the owner call (pilot data before 14? collections-stay option
  needs no move) into the entry | ANALYST: The "three presenters share one
  chrome" clause duplicates the entry at line 3705, whose oracle is one
  definition of buildShell. The entry says the last two presenters share
  buildShell byte for byte; all three bodies hash identically
  (human-member-detail.ts too), as line 3705 says. "(the bullet on the member
  detail chrome below)" points at another entry with "below". The oracle's
  count "five" is wrong today (six).

### L373 — A revocation's cutoff is the client's clock

- Rank: 1L · II · C1; verdict Open; action keep; from Critical functionality
  path to Critical functionality path, position 9; article 6, abomination 0.
- Evidence: client/identity-token-revocations.ts still sends { at: nowUtc() };
  validateIdentityTokenRevocationEntity (api/validators.ts) checks at only
  with validateTimestampField; revokedThroughSeconds (api/access-token.ts)
  floors that client stamp and tokenRevocationReason compares iat <=
  revokedThrough (api/authentication.ts). Nothing substitutes the pair's
  response_at.
- Notes: Document fault: "the grant's issue instant" uses grant as a noun.
  Cited line numbers drifted (validators 588-603, authentication 693). Harm
  needs a skewed device clock plus a token someone else holds.

### L393 — An idea submission's submitter and time are the client's word

- Rank: 1L · II · C1; verdict Open; action keep; from Critical functionality
  path to Critical functionality path, position 10; article 10, abomination 0.
- Evidence: validateIdeaSubmissionEntity (api/validators.ts) checks member_id
  and at only as identifier and timestamp; postIdeaSubmissionOp
  (api/routes.ts) stores the body as sent; putIdeaSubmission (client/ideas.ts)
  stamps nowUtc() and putIdeaGenesisSubmission resends both.
- Notes: Forged attribution needs a hand-made request; a skewed browser clock
  alone makes the stored at wrong. Same family as 373 (client-minted stamps)
  but a separate change.

### L415 — The four counting checks close before their statement

- Rank: 1 · X · C2; verdict Open; action keep; from Critical functionality
  path to Critical functionality path, position 6; article 0, abomination 0.
- Evidence: refuseLastAdmin (api/invitations-domain.ts) still reads accepted
  heads in db.readTransaction and throws afterwards, outside the write; no
  test in tests/ races two writers on any of the six named pairs.
- Notes: RECONCILED: tier 1 not 1L: two conforming clients racing through the
  pages is no fault; no hand-made request needed | ANALYST: Document faults:
  "the last accepted admin" names a person as bare admin (say organization
  admin); "Two grants", "A grant reads", "two grants of one email" use grant
  as a noun. The entry itself says the grant leg may already hold, so the
  oracle may pass for one of six races.

### L446 — The work-order gates check no node and no edge

- Rank: 1L · I · C2; verdict Open; action keep; from Critical functionality
  path to Critical functionality path, position 8; article 5, abomination 13.
- Evidence: assertRequiredAttributesAtExit (api/routes.ts) still returns when
  graph.nodes has no node for version.state;
  validateWorkOrderInstanceTransitionBody (api/validators.ts) checks
  targetState only as non-empty.
- Notes: Cites a dated spec under docs/superpowers for the states[2] gap,
  which is evidence, not the action. Reaching an unplaced head needs a
  hand-made request.

### L470 — The Send Back feedback textarea is discarded

- Rank: 1 · I · C1; verdict Open; action keep; from Critical functionality
  path to Critical functionality path, position 1; article 0, abomination 0.
- Evidence: handleSendBackConfirm (web-app/ideas/idea-panel.ts) closes the
  dialog and calls transitionIdea(held, 'sent_back') with no feedback; the
  presenter still builds the id as 'approval-send-back' + '-feedback'
  (web-app/app/presenters/idea.ts).
- Notes: Tier 1 because the page asks for text and loses it; one could argue
  the feedback was never a stored field, which would make this tier 3.
  Carrying it may need a wire field on the transition, which could push cost
  to C2.

### L483 — Class the ideas-list drop indicator

- Rank: 4 · III · C1; verdict Open; action decide; from Critical functionality
  path to Critical functionality path, position 27; article 0, abomination 0.
- Evidence: buildIndicator (web-app/app/drag-reorder.ts) still writes el.style
  height, background, borderRadius, margin, and pointerEvents on an unclassed
  div; no list-drop-indicator class exists under web-app or tests.
- Notes: RECONCILED: tier 4 in Critical functionality | ANALYST: Names a build
  and walk score (D37) that a reader must look up elsewhere. The name
  .list-drop-indicator is left to a later brainstorm.

### L499 — Seed one bound Data Capture work order

- Rank: 4 · I · C1; verdict Open; action decide; from Critical functionality
  path to Critical functionality path, position 26; article 0, abomination 0.
- Evidence: api/mock-data.ts binds only WO01 through postWorkOrderBindingOp;
  every other seeded work order is created before the flow-record joins, so
  born unbound.
- Notes: RECONCILED: tier 4 in Critical functionality | ANALYST: Refers to
  TEST-PLAN case ids R14 and WB11. Seed-only work that serves the walk.

### L508 — A latched write aligned to RFC 9110 §13.1.1

- Rank: 2 · VII · C2; verdict Open; action keep; from Critical functionality
  path to Critical functionality path, position 22; article 18, abomination 0.
- Evidence: rawOutcome (shared/ledger-statement.ts) still returns stale before
  matched; the test 'stale still beats matched and land' remains in
  tests/ledger-store.test.ts and tests/pg-ledger-store.test.ts.
- Notes: Document fault: "The retries bullet below" points at another entry by
  position (572). No conforming client in this repo reaches it today, so the
  harm falls on a third-party client that resends after a lost response. How
  far to align is left to a brainstorm.

### L572 — API retries, unified

- Rank: 2 · I · C3; verdict Open; action keep; from Critical functionality
  path to Critical functionality path, position 23; article 7, abomination 13.
- Evidence: MAX_PUT_ATTEMPTS (client/flow-mutations.ts) and MAX_UNDO_ATTEMPTS
  (web-app/app/flow-operations.ts) still hand-roll loops; exchangeOnce
  (client/http-facade.ts) and withAuthRecovery (client/request-context.ts)
  both still exist; no Retry-After anywhere under server/, api/, or client/;
  no AbortSignal or signal: under client/.
- Depends on: 508
- Notes: Several concerns in one entry: the retry policy, stale held heads
  after a refusal, silent drag reorders, and the workbox 412 recovery. Each
  could be its own entry. The oracle covers only the facade policy, not the
  stale-head pages.

### L657 — Gone for every document

- Rank: 1 · VII · C2; verdict Open; action keep; from Critical functionality
  path to Critical functionality path, position 5; article 18, abomination 0.
- Evidence: putClientRegistration and deleteClientRegistration
  (client/identities.ts) still pass undefined, no precondition, when the
  identity is unregistered; 'creates' is used only by
  client/record-instances.ts.
- Notes: Two tabs registering one client overwrite each other with no other
  fault, hence tier 1. Choosing tombstone-wins for every family is a design
  decision the entry leaves open ("Consider").

### L696 — An idea converts whatever its state

- Rank: 1L · IV · C1; verdict Open; action keep; from Critical functionality
  path to Critical functionality path, position 13; article 5, abomination 0.
- Evidence: The organizations/:id/ideas/:id/conversion route (api/routes.ts)
  reads the idea's head only to latch it; no check of the head's state against
  'approved' and no 409 on any other state.
- Notes: The ideas page likely offers Convert only for approved ideas, so a
  duplicate project needs a hand-made or resent request.

### L719 — Instances and bound work orders name the record-type version they were …

- Rank: 3 · VI · C2; verdict Open; action keep; from Critical functionality
  path to Critical functionality path, position 25; article 10, abomination 0.
- Evidence: record_type_etag appears nowhere under api/, shared/, or client/.
- Notes: No stated harm: the entry says what to add, not what a tenant loses
  without it.

### L735 — Toast doubled live region and tab order

- Rank: 2 · V · C1; verdict Open; action keep; from Critical functionality
  path to Critical functionality path, position 19; article 0, abomination 0.
- Evidence: ensureContainer (web-app/app/toast.ts) still sets aria-live polite
  on a container appended last to body, and paintToast sets role status on
  each toast.
- Notes: The entry itself says the harm is unmeasured.

### L743 — The context is the one source of 'operation-id', by the message-plane …

- Rank: 4 · III · C1; verdict Open; action decide; from Critical functionality
  path to Critical functionality path, position 28; article 12, abomination
  18.
- Evidence: api/api.ts still reads REQUEST_HEADERS.operationId with ?? '' in
  two handler calls after the gate requires it; headerFieldsWithOperationId
  still exists in api/message-pair.ts; client/http-facade.ts raw verbs still
  take operationId: string | undefined.
- Notes: RECONCILED: tier 4 in Critical functionality | ANALYST: Removing ??
  '' also removes a Default Value (abomination 8). Cited lines drifted.

### L760 — A dragged objective slider's readout speaks a second voice

- Rank: 2 · III · C1; verdict Open; action keep; from Critical functionality
  path to Critical functionality path, position 16; article 0, abomination 0.
- Evidence: web-app/projects/project-panel.ts input handler still writes
  valueEl.textContent = sign + String(v), not formatSigned.
- Notes: Refers to TEST-PLAN case K13.

### L768 — Inbox rows wrap at desktop width

- Rank: 2 · V · C2; verdict Open; action keep; from Critical functionality
  path to Critical functionality path, position 21; article 0, abomination 0.
- Evidence: The inbox rows in web-app/app/presenters/workbox-inbox.ts still
  put the flow name and idLabel('Work order', ...) in a flex row with no
  nowrap; no browser test reads inbox card heights.
- Notes: Weakest Open: the inbox was redrawn as a queue after the measurement
  (bf6b45d8d, 5dfd94875, 218909ea3, all after the entry's 2026-11-19 commit),
  so the 92px to 116px figures may be stale. Only a browser can confirm.

### L776 — The two id links show no affordance and no arrival

- Rank: 2 · V · C1; verdict Open; action keep; from Critical functionality
  path to Critical functionality path, position 20; article 0, abomination 0.
- Evidence: The Instance badge in web-app/app/presenters/workbox-detail.ts is
  an a styled badge badge-success, and the Parent token link in
  presenters/identity-tokens.ts wraps idLabel; no :target rule exists in any
  CSS under web-app.
- Notes: Says it is a design-system call; the oracle is clear even so. Not
  confirmed in a browser that the computed styles match.

### L789 — A failed first load skips the '?instance=' scroll

- Rank: 2 · I · C1; verdict Open; action keep; from Critical functionality
  path to Critical functionality path, position 15; article 7, abomination 0.
- Evidence: openRecord (web-app/records/record-panel.ts) calls
  scrollToInstance only after its first load; the retry: () => load(root) path
  does not scroll.

### L796 — Header badges and the work order link button clip no id

- Rank: 2 · III · C1; verdict Open; action keep; from Critical functionality
  path to Critical functionality path, position 17; article 0, abomination 0.
- Evidence: .badge (web-app/app/styles/components-badges.css) is inline-flex
  with white-space nowrap and no max-width; the Work order badge
  (workbox-detail.ts) and .record-wo-link (record-detail.ts) carry no bound,
  so .displayed-id's max-width 100% has nothing to clip against.
- Notes: Not confirmed at 320px in a browser.

### L805 — R6 and R7 against the constraint editor

- Rank: 2 · IV · C1; verdict No-oracle; action decide; from Critical
  functionality path to Critical functionality path, position 18; article 5,
  abomination 0.
- Evidence: allowedConstraintKinds (web-app/app/presenters/record-detail.ts)
  still offers regex to text always; tests/presenter-record-detail.test.ts
  pins it ('a text attribute already holding a regex still offers regex in the
  picker', 'a select attribute renders no constraint picker'). The entry says
  the walk decides whether this is a defect and names no done-state.
- Notes: RECONCILED: no oracle; the walk or the operator rules whether
  duplicate regex rows are a defect | ANALYST: No stated harm. If the operator
  rules duplicate regex rows a defect, the oracle becomes: one row per kind,
  and the validators refuse duplicates. Cited test lines drifted to 111-149.

### L816 — A received POST or PATCH names the root, not the head it acted on

- Rank: 4 · III · C1; verdict Open; action decide; from Critical functionality
  path to Critical functionality path, position 29; article 10, abomination 0.
- Evidence: api/ledger-statement-sql.ts still sets supersedes to
  COALESCE(s.head_id, nil); SCHEMA.md §4 says only that supersedes is the
  lineage and the root precedes a genesis, with nothing on received pairs.
- Notes: RECONCILED: tier 4 in Critical functionality; owner call on
  supersedes | ANALYST: Needs an owner call between two outcomes. Lineage on
  received pairs may reach clients through history reads, which would make it
  tier 2.

### L837 — The memory backend hashes each row through asynchronous digests, and a …

- Rank: 4 · XI · C1; verdict Open; action decide; from Critical functionality
  path to Critical functionality path, position 30; article 9, abomination 0.
- Evidence: shared/digest.ts still uses crypto.subtle.digest; no createHash or
  second node:crypto import under api/, server/, or shared/ beyond
  server/scrypt-hash.ts.
- Notes: RECONCILED: tier 4 in Critical functionality; operator held
  node:crypto 2026-11-23 | ANALYST: The optimization is measured (0.86 of the
  time), so it is not premature. The operator held it on 2026-11-23; the entry
  is a held proposal, not debt. It changes the AGENTS.md node:crypto counts.

### L866 — The Workbox GETs one history for every work order to color its rows

- Rank: 2 · XII · C2; verdict Open; action keep; from Critical functionality
  path to Critical functionality path, position 24; article 9, abomination 6.
- Evidence: getStepTimes (web-app/app/workbox-step-times.ts) still issues
  getWorkOrderVersions for every related work order; the module-level
  stepTimes in web-app/workbox/index.ts is set once by loadStepTimes from the
  first lists paint.
- Notes: Two harms in one entry: the request count grows without bound, and
  rows stuck on the fixed days after a failed first read. The second could be
  fixed alone.

### L897 — A click right after an in-page navigation is lost

- Rank: 2 · I · C1; verdict Open; action decide; from Later work to Later
  work, position 1; article 0, abomination 0.
- Evidence: web-app/app/styles/base.css still holds @view-transition {
  navigation: auto }; tests/browser/fixtures.ts viewTransitionSettled still
  waits the window out for the suite, so a person's click is still dropped
- Depends on: operator ruling on keep, shorten, or let input through
- Notes: RECONCILED: owner call: keep, shorten, or let input through the view
  transition | ANALYST: Oracle bound is left to the operator, so the test
  cannot be written until that ruling lands

### L931 — Restore an archived idea

- Rank: 3 · III · C1; verdict Open; action keep; from Later work to Later
  work, position 42; article 0, abomination 0.
- Evidence: shared/types.ts ideaIsVisible still drops archived;
  web-app/ideas/idea-panel.ts offers only an archive action, and no Restore or
  Reactivate exists under web-app/ideas/
- Depends on: none
- Notes: No stated harm beyond the missing capability

### L939 — Top-bar search over every entity the caller is authorized for

- Rank: 3 · IX · C2; verdict No-oracle; action decide; from Later work to
  Later work, position 49; article 0, abomination 0.
- Evidence: api/organization-search.ts OrganizationFamilies still names only
  ideas and projects, plus memberships; flows, work orders, record types, and
  records are absent, so the work itself is still open
- Depends on: none
- Notes: No Oracle line, and 'whatever else the API serves' leaves done
  open-ended; strongest case against: the named families give a checkable list

### L949 — './bin/measure api'

- Rank: 4 · XII · C2; verdict Open; action keep; from Later work to Later
  work, position 138; article 9, abomination 22.
- Evidence: web-app/app/measure.ts still spawns the server with stdout: 'null'
  (now near line 675, not 632); web-app/app/measure-viz.ts still hard-codes
  #6ea8fe and repeats var padR = 16 three times; no api mode or api block
  exists
- Depends on: none
- Notes: Cited line numbers have drifted (measure.ts:632 is now about 675);
  measurement work, so it honors Article 9 rather than offending it

### L996 — Eliminate optional request headers, for an unconditioned PUT or DELETE …

- Rank: 1 · I · C2; verdict Open; action promote; from Later work to Critical
  functionality path, position 3; article 18, abomination 0.
- Evidence: api/routes.ts WRITE_RESPONSE_SPECS still carries conditional:
  'optional' on about twenty route entries, and api/request-headers.ts
  PRECONDITION_STATES.optional maps them to optional If-Match and
  If-None-Match
- Depends on: none
- Notes: RECONCILED: -> Critical functionality: a fix to shipped behavior
  (C2); tier 1 by the brief: a conforming client may omit both preconditions |
  ANALYST: Tier 1 because a conforming client may omit both preconditions and
  silently revert another user's write; the ledger keeps the overwritten
  version, which argues for tier 2

### L1014 — XSS can use the refresh cookie from the page

- Rank: 1L · II · C2; verdict Open; action promote; from Later work to
  Critical functionality path, position 12; article 6, abomination 0.
- Evidence: api/authentication.ts still sets the refresh cookie HttpOnly and
  SameSite=Strict, server/http-server.ts CSP is script-src 'self', and
  ARCHITECTURE.md KNOWN seams still lists the seam
- Depends on: none
- Notes: RECONCILED: -> Critical functionality (C2, a design change to a
  shipped seam); KNOWN seam | ANALYST: Harm needs an injection first; the
  oracle may be unreachable while a cookie refresh exists, since a same-origin
  script can do whatever the page can, so the work is a design change, not a
  fix

### L1029 — Rotate the owner and api logins' passwords

- Rank: 1L · II · C2; verdict Open; action promote; from Later work to
  Critical product path, position 2; article 6, abomination 0.
- Evidence: bin/render-host-step.ts still sets both passwords and is refused
  after the first seed; api/backend-postgres.ts postDatabaseReduction still
  runs; ARCHITECTURE.md KNOWN seams still lists 'No route rotates a Render
  login's password after the first seed'
- Depends on: none
- Notes: RECONCILED: -> Critical product path as item 15, after 6 (C2 operator
  capability, not a fix); KNOWN seam; doc: "0i" ref | ANALYST: References the
  shipped item 0i; harm lasts only after a leaked secret; cites a dated spec
  for its decision

### L1052 — An admin seats an identity without its consent

- Rank: 1L · II · C1; verdict Open; action promote; from Later work to
  Critical functionality path, position 11; article 3, abomination 0.
- Evidence: API.md still names 'a direct accepted write' among the admin's
  membership PUTs, and api/memberships.ts validateMembershipBody accepts state
  accepted with no prior pending; the 2026-10-01 membership spec leaves the
  question open
- Depends on: operator ruling: deliberate power or pending until accepted
- Notes: RECONCILED: -> Critical functionality; the owner ruling comes first
  and may close it by a TEST-PLAN statement; doc: bare "admin" x3 | ANALYST:
  Bare 'admin' for a person three times (write 'organization admin'); tier 1L
  because no page direct-seats, only a hand-made request, which then shows the
  seated identity to the organization; the oracle allows closing by ruling
  alone

### L1065 — Gate the PII PUT on a live identity document

- Rank: 1L · I · C1; verdict Open; action promote; from Later work to Critical
  functionality path, position 7; article 5, abomination 9.
- Evidence: api/routes.ts postIdentityPiiDocumentOp writes the pair with no
  read of the identities/:id head; the identities/:id/pii select reads only
  the PII head; tests/drift-identities.test.ts still seeds an orphan slot by
  fixture
- Depends on: none
- Notes: RECONCILED: -> Critical functionality (C1 gate fix) | ANALYST: Only a
  hand-made PUT by a caller the identity fence admits can mint the orphan; the
  downstream deriveIdentityPiiRows filter is the internal defense this would
  retire

### L1079 — A DOM-free server universe

- Rank: 4 · I · C1; verdict Open; action keep; from Later work to Later work,
  position 50; article 0, abomination 0.
- Evidence: deno.json compilerOptions lib is still es2024, dom, dom.iterable,
  deno.ns; tests/browser-fence.test.ts checks an isolated file and fences
  nothing under api/
- Depends on: none
- Notes: AGENTS.md One type universe says the same fence is absent; the bullet
  AGENTS.md says TODO carries for a browser fence may be a sibling of this one

### L1088 — The gate consumes the declared header states

- Rank: 4 · III · C2; verdict Open; action keep; from Later work to Later
  work, position 93; article 1, abomination 0.
- Evidence: api/request-headers.ts header comment still says product code
  never imports it and the gate decides; tests/request-header-states.test.ts
  holds declarations to the gate by derivation
- Depends on: pins for route-existence and refusal order, which the entry
  names as prerequisites
- Notes: No stated harm while open; the work changes behavior and risks a
  route-existence oracle, so it is a refactor whose payoff is internal only

### L1125 — An RFC 7009 revocation endpoint for OAuth clients

- Rank: 3 · II · C2; verdict Open; action keep; from Later work to Later work,
  position 33; article 18, abomination 0.
- Evidence: No authentication/revocation route in api/routes.ts; revocation is
  only identities/:id/tokens/:jti/revocation and
  identities/:id/token-revocations/:rid; no token_type_hint anywhere in api/
  or shared/
- Depends on: none
- Notes: None

### L1147 — Physical PII erasure

- Rank: 3 · II · C3; verdict Open; action rewrite; from Later work to Later
  work, position 38; article 6, abomination 0.
- Evidence: No fa_eraser in api/ or server/; tests/api-pii-tombstone.test.ts
  'deleted PII remains in superseded pairs; login is 401' still asserts the
  remaining pairs; ARCHITECTURE.md KNOWN seams lists removed PII persisting
- Depends on: 1174 points at DELETE cascade (line 2402) and the Gone bullet
  (line 657); a tenant contract or jurisdiction trigger
- Notes: RECONCILED: doc: name its KNOWN seam ("Removed PII persists as
  superseded pairs in the owner-only ledger") so 3999 can leave; item 0f refs
  -> spec path; "its bullet below" -> title | ANALYST: References the shipped
  item 0f six times; 'its bullet below' points at another entry by position

### L1193 — The reporter

- Rank: 3 · II · C2; verdict No-oracle; action decide; from Later work to
  Later work, position 34; article 6, abomination 0.
- Evidence: No fa_reporter anywhere in api/ or server/; the entry says nothing
  about it is defined and gives no oracle, only an activation trigger
- Depends on: the first worker that needs reports (item 12 is the nearest
  candidate)
- Notes: RECONCILED: no oracle; doc: "product-path item 0f" -> spec path |
  ANALYST: References the shipped item 0f; strongest case against: the
  activation trigger is a kind of start condition, not a done condition

### L1199 — The cross-party delegation ledger ('api/authentication.ts:1199-1204'

- Rank: 3 · II · C2; verdict No-oracle; action decide; from Later work to
  Later work, position 35; article 0, abomination 0.
- Evidence: api/authentication.ts still holds DELEGATION POLICY comment
  'self-delegation ONLY (subject === actor)' and refuses cross-party exchange;
  the entry is a heading plus citations with no oracle and no harm
- Depends on: none
- Notes: No stated harm; cited line numbers have drifted
  (authentication.ts:1199 is now near 1184)

### L1207 — Passkey, provider-IdP, and corporate-OIDC ceremonies …

- Rank: 3 · II · C3; verdict No-oracle; action decide; from Later work to
  Later work, position 39; article 0, abomination 0.
- Evidence: api/authentication.ts postAuthorize still answers 501 for passkey,
  provider, and oidc; the entry is a heading plus citations with no oracle
- Depends on: none
- Notes: No stated harm; three ceremonies of different scope in one line

### L1210 — Per-client multi-audience, DPoP 'cnf', jti reuse detection …

- Rank: 3 · II · C2; verdict Partly; action decide; from Later work to Later
  work, position 36; article 6, abomination 0.
- Evidence: Refresh-chain jti reuse detection has shipped:
  api/authentication.ts revokes the whole chain on a rotated-away or unknown
  jti ('refresh token reuse or unknown'); shared/access-token-decode.ts still
  says cnf is present and unenforced, and aud is a single string
- Depends on: none
- Notes: RECONCILED: Partly (refresh-chain reuse detection shipped) and no
  oracle | ANALYST: No oracle and no stated harm; the shared/types.ts comment
  still lists jti reuse-detection as remaining, so the entry may mean
  access-token jti reuse, which has not shipped

### L1213 — Cryptographically signed ledger

- Rank: 4 · II · C3; verdict No-oracle; action decide; from Later work to
  Later work, position 82; article 10, abomination 0.
- Evidence: pairRootHex is called from shared/ledger-statement.ts and no
  product reader under api/, server/, client/, or web-app/ recomputes a hash;
  the entry asks for a brainstorm and gives no oracle
- Depends on: item 6 (its full check is the first reader)
- Notes: Strongest case against: item 6 may carry the oracle this one lacks;
  the entry cites a dated spec

### L1226 — A pure-TypeScript scrypt would retire the last product-process 'node:' …

- Rank: 4 · VIII · C1; verdict Open; action keep; from Later work to Later
  work, position 121; article 0, abomination 0.
- Evidence: server/scrypt-hash.ts still imports scrypt from node:crypto;
  deno.json names no scrypt package
- Depends on: an audit of the candidate package's supply chain
- Notes: Work fault: it trades a platform primitive Deno ships for a
  third-party package, against Article 8, as the entry admits; the oracle
  (byte-identical digests) already passes for the measured candidate, so it
  cannot tell the swap is done

### L1244 — Objective lifecycle history compares two clocks

- Rank: 2 · I · C1; verdict No-oracle; action decide; from Later work to Later
  work, position 2; article 10, abomination 0.
- Evidence: client/objectives.ts still mints at with nowUtc() for both
  revision writes, and web-app/app/presenters/project-score-history.ts
  #definitionAt still throws 'objective definition missing'
- Depends on: none
- Notes: No Oracle line; the fault itself is still present, so a reader may
  call it Open with an implied oracle (the History modal opens)

### L1254 — 'subscribeOnce' guarantees "never two" live subscriptions, not "always …

- Rank: 2 · I · C1; verdict No-oracle; action decide; from Later work to Later
  work, position 3; article 4, abomination 0.
- Evidence: client/channels.ts subscribeOnce still unsubscribes before fn
  runs, so a bell between teardown and re-arm is dropped
- Depends on: none
- Notes: No oracle and no chosen fix; the entry rejects its own fix (a pending
  flag) as shared state, so the work is undecided

### L1261 — The records list's steady-state subscribe is fire-and-forget

- Rank: 2 · I · C1; verdict Open; action keep; from Later work to Later work,
  position 4; article 7, abomination 13.
- Evidence: web-app/records/index.ts still calls subscribeRecordChanges(async
  () => { … await getRecords … }) with no catch, while its empty path uses
  subscribeOnce with handlePageLoadError
- Depends on: none
- Notes: Cited lines drifted (118-127 is now about 154)

### L1270 — A 'fusion-angle:data' bell during './bin/test' re-enters the ideas list …

- Rank: 4 · I · C1; verdict Open; action keep; from Later work to Later work,
  position 51; article 7, abomination 0.
- Evidence: web-app/ideas/index.ts still re-inits through subscribeOnce and
  requires #ideas-list; web-app/app/page-loader.ts still logs 'page failed to
  init'; not re-witnessed here, since no test may run
- Depends on: none
- Notes: The entry itself asks to re-witness first;
  tests/worker-name-prefix.ts may already have removed the cross-file path,
  leaving only the same-worker case unproven

### L1289 — The refresh lock 'fusion-refresh', the peer channel …

- Rank: 4 · I · C1; verdict Open; action keep; from Later work to Later work,
  position 52; article 12, abomination 6.
- Evidence: client/session-refresh-mutex.ts still names REFRESH_LOCK
  'fusion-refresh' and REFRESH_CHANNEL 'fusion-angle:refresh' as constants,
  and client/session-storage-keys.ts STORAGE_KEY_AUTHORIZATION is unscoped
- Depends on: none
- Notes: No product path builds two clients in one document, so nothing a user
  sees today

### L1306 — Stamp parameters stay text until Postgres parses them

- Rank: 4 · I · C1; verdict Open; action keep; from Later work to Later work,
  position 53; article 0, abomination 14.
- Evidence: api/backend-postgres.ts still binds
  ${responseAt}::text::timestamptz (about line 1007, not 737);
  tests/backend-postgres.test.ts 'append casts the response stamp to
  timestamptz' pins the text, and no pg test writes a microsecond stamp twice
  and reads it back
- Depends on: none
- Notes: Missing pin only; the guard is in place, so harm needs a future edit
  that drops the cast

### L1320 — A same-node double-click can move the node by the camera's pan

- Rank: 1 · VI · C1; verdict Open; action promote; from Later work to Critical
  functionality path, position 4; article 0, abomination 5.
- Evidence: web-app/app/presenters/flow-designer.ts withPanelOpen still writes
  vb.x, vb.y, vb.w, vb.h into the shared interaction viewBox in place;
  web-app/flows/detail.ts panel callback still commits withPanelOpen(open)
  before the gesture
- Depends on: item 11 lists the in-place viewBox writes among its debts
- Notes: RECONCILED: -> Critical functionality (C1); item 11 lists the
  in-place writes among its debts, so 11 would also close it | ANALYST: Tier 1
  by the letter (a node's stored position lands wrong through the page) though
  undo restores it; removing item 11's in-place writes would likely close this
  too, which argues Duplicate

### L1361 — Four panel doors are unpinned

- Rank: 2 · I · C1; verdict Open; action keep; from Later work to Later work,
  position 5; article 0, abomination 0.
- Evidence: web-app/flows/detail.ts still writes isPanelOpen: false by hand
  (about line 588) and closes inline outside closePanel();
  web-app/app/flow-designer-actions.ts applyPanelTransition still returns null
  under Auto Fit
- Depends on: none
- Notes: The fault is read from code, not reproduced, as the entry says; cited
  lines drifted

### L1391 — A double-click's second press under an open panel re-fits the camera …

- Rank: 2 · IV · C1; verdict Open; action keep; from Later work to Later work,
  position 15; article 0, abomination 0.
- Evidence: web-app/flows/detail.ts: the `(open) =>` panel callback and the
  request-update callback both still call reconcileFitFromDom();
  FLOW-CANVAS.md `## Camera rules` still holds the MUST NOT beside the "Every
  other update" sentence and says TODO.md files the conflict; TEST-PLAN F13
  still reads "Auto Fit must be off"
- Depends on: none
- Notes: Cited lines drifted (the panel callback is near 1150, not 1110-1117).
  The entry mixes a long trace with its oracle; the second case it asks for
  (the id-rule press) is named but has no oracle sentence of its own.

### L1427 — A flow loaded with Auto Fit off does not fit on first paint

- Rank: 2 · IV · C1; verdict Open; action keep; from Later work to Later work,
  position 16; article 0, abomination 0.
- Evidence: withCanvasSize in web-app/app/presenters/flow-designer.ts fits
  only under isAutoFit; reconcileFitFromDom in web-app/flows/detail.ts returns
  at once when Auto Fit is off;
  docs/superpowers/plans/2026-08-23-test-plan-run-four-remediation.md line 265
  still promises the "explicit first fit"
- Depends on: none
- Notes: One branch of the oracle only edits a dated plan, which is
  Record-not-debt work. Strongest reason it might not be Open: if a flow saved
  with Auto Fit off should keep the camera it was saved with, the code is
  right and the only work is the plan correction. No harm stated.

### L1440 — The Flow Designer page overflows sideways at 800x700

- Rank: 2 · I · C1; verdict Open; action keep; from Later work to Later work,
  position 6; article 0, abomination 0.
- Evidence: tests/browser/flow-canvas-box.test.ts TWO_ROW_WINDOWS still marks
  800x700 `designerFits: false`, with a comment that the designer header
  outgrows its page there and its canvas runs past the window
- Depends on: none
- Notes: No document faults found.

### L1452 — A press's stamp is the wall clock

- Rank: 2 · IV · C1; verdict Open; action keep; from Later work to Later work,
  position 17; article 0, abomination 0.
- Evidence: web-app/app/flow-interactions.ts still stamps four presses with
  Date.now(); web-app/app/flow-fsm-reduce.ts isSecondPressNear and the node
  and edge same-element checks still compare now minus time with DBLCLICK_MS;
  tests/browser/canvas-gestures.test.ts has no clock-set-back case
- Depends on: none
- Notes: toastWithCooldown at the top of flow-interactions.ts also compares
  Date.now() and is not named; a fix that misses it leaves the same fault
  class. Harm needs a clock change between two presses, so it is rare.

### L1467 — A Meta double-click opens the panel with nothing selected

- Rank: 2 · IV · C1; verdict Open; action keep; from Later work to Later work,
  position 18; article 0, abomination 0.
- Evidence: nextSelectionForNodeClick in web-app/app/flow-fsm-reduce.ts still
  toggles a Meta-pressed node out (an empty set becomes kind none); the
  same-element isDbl path does not look at the selection;
  tests/flow-fsm-scenarios.test.ts has one Meta scenario, and its first press
  lies outside the double-click window, so the oracle's pair is untested
- Depends on: a decision on which behavior is right, which the entry leaves to
  an unnamed brainstorm
- Notes: "the brainstorm's" names no brainstorm, spec, or owner.

### L1486 — The first click after a page reload only focuses the window

- Rank: 4 · I · C1; verdict Partly; action decide; from Later work to Later
  work, position 54; article 0, abomination 0.
- Evidence: Shipped half: tests/test-plan-apple-menu.test.ts pins the
  selectors in I7/I9/I28, I11/I14/I15, B2/B3, and C5. Open half: no file under
  tests/browser clicks once after a reload (the four files that reload are
  status-refresh, flow-stats-pan-zoom, member-strengths, dashboard-objectives;
  none is about focus)
- Depends on: none
- Notes: RECONCILED: Partly: selectors pinned by
  tests/test-plan-apple-menu.test.ts; the Layer 2 half may be unwritable under
  CDP (it could never fail) | ANALYST: The open half may be unwritable as a
  real test: headless Chrome driven over CDP has no focusing click and no
  Apple menu, so the test would pass today and could never fail. That argues
  the entry is Shipped and the remaining sentence should go. No harm stated.

### L1501 — The walk's stop path still has gaps a FAIL can slip through

- Rank: 4 · V · C1; verdict Open; action keep; from Later work to Later work,
  position 109; article 0, abomination 20.
- Evidence: TEST-PLAN.md J2 still says the master "tears the stack down out of
  band" with no method; K8's already-exited branch scores J1 FAIL and leaves
  K8 unscored; J1 still names only "a detached launch (A3)", still says EPERM
  "is FAIL if the harness stop itself fails", and still reads "ends with
  `Terminated: 15`, then" the Removed lines
- Depends on: none
- Notes: Cited TEST-PLAN lines drifted (8521 is now 8641, 7583 is in K8 near
  7679). Edits the same K8 text as line 1519; one commit could do both, but
  neither entry's change satisfies the other.

### L1519 — Walk wording left over from 'walk-b2-j1'

- Rank: 4 · V · C1; verdict Open; action keep; from Later work to Later work,
  position 110; article 0, abomination 20.
- Evidence: TEST-PLAN.md step 2 still puts the background-task launch after
  "Red anywhere aborts the walk" and quotes the deploy command twice; step 5
  still ends "Wait for `Removed` before any relaunch."; K8 still says "do not
  continue K8 by hand" with no why, and its Pin still says
  "wipe/bootstrap/restore ceremony"
- Depends on: none
- Notes: Cites drifted (:84 is now 91, :6746 is now 7699). Related to line
  1501 (same K8 text). Names a past branch, `walk-b2-j1`, which a reader
  cannot find on master.

### L1531 — No browser type fence exists

- Rank: 4 · I · C2; verdict Open; action keep; from Later work to Later work,
  position 73; article 5, abomination 0.
- Evidence: bin/test still runs one `deno check --frozen api client shared
  server tests web-app` (line 116; the entry cites 95); deno.json lib still
  holds deno.ns; server/scrypt-hash.ts still imports node:crypto; AGENTS.md
  `### One type universe, no browser fence` restates the gap and defers to
  this entry
- Depends on: none
- Notes: Two jobs of very different cost in one entry; the oracle covers only
  the process half, and the Deno.* half has none. Harm needs a second fault
  (someone writes process or Deno in page code) and Layer 2 catches it on
  exercised paths. The 104-error measurement is undated.

### L1561 — The measure visualizer's client mirrors have no test binding them to …

- Rank: 4 · I · C1; verdict Open; action keep; from Later work to Later work,
  position 55; article 0, abomination 0.
- Evidence: web-app/app/measure-viz.ts vizClientScript() returns a
  hand-written client string under the comment "Client reimplements
  rank/format to match pure core"; no test file references vizClientScript;
  tests/measure-viz-core.test.ts tests only the core
- Depends on: none
- Notes: The proposed test evaluates a template string with Function, which is
  close to Cleverness; the claimed count of seventeen mirrors was not checked.
  Line 2437's fix would also need its mirror changed.

### L1577 — Untested by design

- Rank: 4 · I · C1; verdict No-oracle; action decide; from Later work to Later
  work, position 56; article 0, abomination 0.
- Evidence: Names four arms that exist today (onEmpty in web-app/records,
  projects, and flows index.ts; loadInto's retry in
  web-app/app/loading-states.ts; the archival walk in client/objectives.ts)
  and gives no oracle; "by design" records a choice, not work
- Depends on: none
- Notes: No harm stated. Strongest reason it might be Open: each arm has an
  obvious oracle (a test that pins it), but the entry says they stay untested
  on purpose, so it reads as a record that belongs in the tests' own comments,
  not in TODO.md.

### L1582 — GPU flag in the Layer 2 launcher

- Rank: 4 · I · C1; verdict Open; action keep; from Later work to Later work,
  position 57; article 9, abomination 0.
- Evidence: launchChrome in web-app/app/cdp-client.ts passes no --disable-gpu;
  no hit for that flag in tests, web-app, or bin
- Depends on: two machines disagreeing (a trigger, not an entry)
- Notes: Conditional work: the oracle measures the trigger (green on two
  machines), not the change, and nothing says whether a second machine has run
  it. Arguably No-oracle. No harm stated.

### L1589 — No error-message allowlist

- Rank: 4 · I · C2; verdict Open; action keep; from Later work to Later work,
  position 74; article 7, abomination 13.
- Evidence: server/postgres-gate.ts safeErrorMessage still takes an allowlist
  and a fallback; seedErrorMessage in server/seed.ts falls back to 'seed
  failed', bootErrorMessage to 'boot failed', and server/postgres-wipe.ts the
  same way; no test feeds the adapter a driver fault with a known password
- Depends on: none
- Notes: Cites drifted (safeErrorMessage now near line 189). Operator-facing
  only; the entry rightly orders "check the driver's messages first" before
  removing the filter.

### L1615 — Serve's build proof swallows git's failures and waits on git forever

- Rank: 2L · I · C1; verdict Open; action keep; from Later work to Later work,
  position 31; article 7, abomination 15.
- Evidence: server/git-sha.ts readWorktreeCommit still wraps both gitLog calls
  in a bare catch that answers undefined; gitLog runs `git log` through
  Deno.Command with no timeout or signal; resolveRunningCommit takes undefined
  as no log and runs on FA_GIT_SHA alone
- Depends on: none
- Notes: FINAL: tier 2L (round 4: an outage after a second fault is 2L) | Harm
  needs a second fault (a broken or hanging git); a hang is a boot outage the
  operator sees, so a tier of 2 is arguable. Also removes Swallowed Failures
  (13).

### L1630 — The top-bar bell keeps its invitation count after a refused accept …

- Rank: 2 · I · C1; verdict Open; action keep; from Later work to Later work,
  position 7; article 4, abomination 0.
- Evidence: web-app/invitations/index.ts repaintChanged updates the page's own
  list and toasts but notifies no subscriber, so
  web-app/app/invitations-indicator.ts keeps its count; the comment there says
  the pending-only list drops the row on the next read
- Depends on: none
- Notes: The entry explains why it was left (a notify would drop V10's row)
  but proposes no way through; the two oracle clauses pull against each other.

### L1636 — The Add-Member dialog keeps its AI model across a reopen

- Rank: 2 · I · C1; verdict Open; action keep; from Later work to Later work,
  position 8; article 0, abomination 0.
- Evidence: clearAddMemberFields in web-app/members/index.ts resets ten fields
  and not #ai-model (now lines 486-497; the entry cites 406-415)
- Depends on: none
- Notes: Cite drifted.

### L1642 — Unpinned but pinnable

- Rank: 4 · V · C3; verdict Partly; action rewrite; from Later work to Later
  work, position 120; article 0, abomination 14.
- Evidence: Now pinned (my check of about 65 of 123 members): C2 by
  tests/nav-items.test.ts; F8/F40/AA26, F9/F21, F10, F73, AA30 by
  tests/flow-graph-golden.test.ts (byte-for-byte golden SVG); G12 Layer 1 half
  by tests/sidebar-member.test.ts
- Notes: verify-C1.tsv and verify-C2.tsv absent at reconciliation; strike the
  pinned members once the full check lands; British "colour" x3 and "centred";
  citers: TEST-PLAN.md x6

### L2263 — SP-6 sign-up ('web-app/auth/index.ts:642-655')

- Rank: 3 · II · C3; verdict No-oracle; action decide; from Later work to
  Later work, position 40; article 0, abomination 0.
- Evidence: A title and a cite only. web-app/auth/index.ts still shows
  "Sign-up is not available" and the coming-soon toast TEST-PLAN B11 pins;
  item 5 (TODO.md line 41) says a stranger creating an organization "stays its
  own bullet (SP-6)"
- Depends on: item 5 (line 41)
- Notes: No harm, no oracle. The cite 642-655 is stale (the sign-up comment
  now sits near line 595); no SP-6 spec exists under docs/superpowers/specs.

### L2264 — Billing ('web-app/billing/')

- Rank: 3 · I · C3; verdict No-oracle; action decide; from Later work to Later
  work, position 32; article 0, abomination 0.
- Evidence: A title and a path only; web-app/billing/index.ts is one line, an
  empty init()
- Depends on: none
- Notes: No harm, no oracle, no scope. The empty billing page ships today.

### L2265 — Table migrations

- Rank: 4 · X · C3; verdict Open; action rewrite; from Later work to Later
  work, position 132; article 18, abomination 0.
- Evidence: No migrate verb under server/; api/ledger-root.ts sets ROOT_PATH
  '/migrations/' and holds only the root; ensureTable in
  api/backend-postgres.ts still applies fixed DDL; the entry itself says wipe
  and reseed stays the only upgrade
- Depends on: item 6 (line 62) for the full check; item 13 (line 309) for the
  declared digest set
- Notes: RECONCILED: doc: "item 0g's", "Item 0f's" -> spec paths; trigger:
  tier becomes 1L once a tenant's data exists | ANALYST: Wait-on-trigger: no
  tenant data yet, so no harm today; it becomes 1L (data lost to a forced
  wipe) once a tenant's data exists. References shipped items 0f and 0g, which
  no longer appear in TODO.md. The cited commit "Settle migrate's one
  transaction and owner jobs" is not found by `git log --all --grep`, while
  docs/superpowers/specs/ledger-migrations-design.md is still in the tree, so
  "in the history of" misleads.

### L2336 — Seed through the API

- Rank: 4 · III · C2; verdict Open; action keep; from Later work to Later
  work, position 94; article 18, abomination 0.
- Evidence: api/ledger-seed.ts withoutRequest still zeroes the stored request
  and withoutRequestIdLine still strips the request-id line and throws without
  one; rehearse and rehearseMockData (api/mock-data.ts) still run beneath
  handleRequest; SCHEMA.md entry 12 still says "A seed pair stores one"
- Depends on: none
- Notes: Two jobs: the SCHEMA.md sentence is a one-commit doc fix that could
  land alone and now. Its own words say the cost is unmeasured (2,553 rows
  through the gate). The second oracle branch lets SCHEMA.md bless the
  exception, so the entry can close with no code change.

### L2389 — Immutable document types

- Rank: 1L · VI · C2; verdict Open; action keep; from Later work to Critical
  functionality path, position 14; article 0, abomination 0.
- Evidence: api/routes.ts postFlowWorkOrderDocumentOp and
  postFlowRecordDocumentOp land their pair through runWrite with attemptFor,
  which runs an If-Match or unlatched pair as in-order or blind; no
  family-level immutable declaration exists
- Depends on: none
- Notes: Only a hand-made or If-Match PUT replaces a join, and the ledger
  keeps the old pair, so tier 2 or 3 is arguable. "the physical-erasure
  bullet" points at another entry by description, not by line.

### L2402 — DELETE cascade

- Rank: 2 · X · C3; verdict Open; action keep; from Later work to Later work,
  position 29; article 3, abomination 0.
- Evidence: The four refusals exist: lastAdminRefusal in api/memberships.ts,
  and the record-type, attribute, and work-order placement RESTRICTs in
  api/routes.ts, each a read before the write; no table of cross-document
  references exists
- Depends on: none
- Notes: FINAL: tier 2 (round 4: an outage after a second fault is 2L) |
  RECONCILED: not promoted: its live 1L harm (a racing delete) is Critical
  functionality 415's oracle; the remainder, a policy table, is design (C3);
  1147 depends on it | ANALYST: "Consider" is a proposal, not a decision; harm
  needs a racing write between the read and the delete. "admin membership"
  names the membership type, which is allowed.

### L2420 — The memory backend's sort coerces 'response_at' with '?? ''' on a NOT …

- Rank: 4 · I · C1; verdict Open; action keep; from Later work to Later work,
  position 58; article 5, abomination 8.
- Evidence: byResponseAtThenId in api/backend-buffer-tx.ts still reads
  String(l['response_at'] ?? '') and the same for the right side
- Depends on: none
- Notes: "examination report" is no locatable citation. Also Internal Defense
  (9).

### L2426 — Roster map mints '{ deleted: true }' before the PII fill

- Rank: 4 · IV · C1; verdict Open; action keep; from Later work to Later work,
  position 99; article 0, abomination 7.
- Evidence: buildHumanMemberMap in client/members.ts still builds each
  HumanMember with { deleted: true } for its PII; getHumanMemberMap and
  client/members-union.ts then replace it
- Depends on: none
- Notes: RECONCILED: tier 4 (analyst): both fills use Promise.all, so a
  tombstoned map never escapes a failed fill | ANALYST: The stated harm does
  not happen at today's callers: both fill with Promise.all, which rejects
  whole, so a tombstoned map never escapes a failed fill. The debt is the
  sentinel itself, not a visible fault.

### L2433 — './bin/measure' harvests error-page timings

- Rank: 4 · IV · C1; verdict No-oracle; action decide; from Later work to
  Later work, position 100; article 9, abomination 0.
- Evidence: page:ready (MEASURE_PAGE_READY in web-app/app/page-performance.ts)
  carries no status; harvestReady in web-app/app/browser-drive.ts takes it
  when present; web-app/app/app-boot.ts records ready only when initPageModule
  did not throw
- Depends on: none
- Notes: No oracle, no harm stated. Premise half-holds: a page whose init
  throws is already not harvested; only a page that renders an in-page error
  state still records ready.

### L2437 — A trend candle's box can overtop its whisker

- Rank: 4 · IV · C1; verdict Open; action keep; from Later work to Later work,
  position 101; article 0, abomination 0.
- Evidence: trendAxisMax in web-app/app/measure-viz-core.ts still takes each
  point's y, its candle's max, and the budget, never mean plus sigma;
  tests/measure-viz-core.test.ts has no box-versus-whisker case
- Depends on: an amendment to the measure-candles spec
- Notes: The entry calls it rare and cosmetic. The client mirror in
  vizClientScript must change too (see line 1561).

### L2454 — I21's walk probe reads the page at the first paused …

- Rank: 4 · IV · C1; verdict Open; action decide; from Later work to Later
  work, position 102; article 0, abomination 0.
- Evidence: TEST-PLAN.md I21 (and its Driving notes twin, "Probe for the
  skeleton before fetches settle") still query the skeleton at the first
  Fetch.requestPaused on /api/organizations/*; web-app/app/layout.ts calls
  mutateHeaderInfo, whose loadOrganizationOptions and getDashboardStats
  (ideas, projects, flows) read under that pattern before the page's own read
- Notes: RECONCILED: owner call among three choices | ANALYST: Its action is
  an owner decision among three choices, one of which is retiring the bullet;
  the oracle names the step to change, not the result that proves it done. No
  harm stated beyond a latent walk race.

### L2474 — The advisory-lock module holds no lock the product takes

- Rank: 4 · IV · C1; verdict Open; action keep; from Later work to Later work,
  position 103; article 0, abomination 14.
- Evidence: api/advisory-lock.ts still exports advisoryKey and
  ADVISORY_KEY_HEX_DIGITS; their only callers are tests/advisory-lock.test.ts
  and tests/pg-races.test.ts 'two first-writers: one 201, not a double
  insert', which takes pg_advisory_xact_lock; no product file calls
  advisoryKey
- Notes: Cited line numbers drifted (test now at :637). No user harm stated;
  it is test honesty.

### L2485 — The If-Match race holds a row the product never locks

- Rank: 4 · IV · C1; verdict Open; action keep; from Later work to Later work,
  position 104; article 0, abomination 14.
- Evidence: tests/pg-races.test.ts 'If-Match race: one 200, one 412' still
  takes SELECT ... FOR UPDATE on the flow head and waits delay(300); the
  product locks only the organization row (api/schema-postgres.ts FOR SHARE /
  FOR UPDATE on ORGANIZATION_ROW_BODY)
- Notes: A timer that hopes for an interleaving is the false-prophet test the
  Office of Verification names; no user harm.

### L2499 — Undo restores a graph the flow write law never sees

- Rank: 1 · I · C1; verdict Open; action promote; from Later work to Critical
  functionality path, position 2; article 5, abomination 0.
- Evidence: api/routes.ts postFlowUndoOp calls runStateWrite with no
  tx.holdOrganization and no assertLiveFlowGraphWriteLaw; its caller only
  resolves the target; the flow PUT and create still run both; no test pins an
  undo to a graph naming a removed agent
- Notes: RECONCILED: -> Critical functionality; tier 1 not 2: the write law is
  the product's own definition of a valid graph, and undo through the page
  stores a graph that law refuses, with no other fault | ANALYST: Reachable
  from the product's own undo with no other fault: a flow can land naming a
  removed agent seat or a gone program, so the flow reads back inconsistent
  with the roster; arguably tier 1. What a refused undo answers is left to the
  owner, so the fix has one open decision.

### L2516 — The no-bypass guard names sites, not calls

- Rank: 4 · I · C1; verdict Open; action keep; from Later work to Later work,
  position 59; article 0, abomination 14.
- Evidence: tests/ledger-writers.test.ts APPEND_SITES keys each site by file
  and receiver with no occurrence count; 'every product append is a named
  site' matches by receiverAt, so a second tx.append in
  api/store-history-entity.ts or a destructured append passes
- Notes: A bypassed append would reopen the flow write law's race, so the
  guard protects tier-1 data, but only after a second fault (a new bypassing
  writer).

### L2533 — The fail-closed oracle reads a file's literals, not what its spawns are …

- Rank: 4 · II · C1; verdict Open; action keep; from Later work to Later work,
  position 78; article 6, abomination 0.
- Evidence: tests/fail-closed-spawn.test.ts still holds guarded names by
  REACHES_RENDER_LITERAL; its sentinel cases cover a direct spawn, a computed
  command, a constant handed to /bin/bash, and runInReplica with a literal
  name, but none of the three shapes the entry names (constant from a
  non-spawning module, a name built from a bin/ listing, a shell snippet)
- Notes: Harm needs a second fault: a test written in one of the three shapes
  that reaches Render with an ambient token.

### L2559 — The genesis tolerance trusts any organization PUT

- Rank: 4 · I · C1; verdict Open; action keep; from Later work to Later work,
  position 60; article 5, abomination 0.
- Evidence: api/organization-hold.ts ownOrganizationDocumentsOf adds every PUT
  at ORGANIZATIONS_PATH; api/backend-memory.ts #apply and
  api/backend-postgres.ts takeOrganizations excuse a roster row whose
  organization is in that set without asking whether the PUT creates the
  genesis
- Notes: The entry itself says no live writer composes the two today and no
  flow can name such an organization, so the oracle is conditional ("when a
  live writer first composes the two"); it could be called No-oracle until
  then.

### L2576 — Three names spell the organizations path

- Rank: 4 · III · C1; verdict Open; action keep; from Later work to Later
  work, position 83; article 16, abomination 22.
- Evidence: api/organization-hold.ts ORGANIZATIONS_PATH,
  api/derive-organizations.ts ORGANIZATIONS_PREFIX, api/derive-states.ts
  ORGANIZATIONS_PATH_PREFIX all still exist, and api/routes.ts forms
  canonicalPath(undefined, '/organizations/')
- Notes: Four sites meet the third-instance rule, so generalizing is earned.

### L2587 — The hold's program path parse takes any organization

- Rank: 4 · I · C1; verdict Open; action keep; from Later work to Later work,
  position 61; article 5, abomination 0.
- Evidence: api/organization-hold.ts programOrganizationOf returns
  segments[2]! with no isIdentifier check, while rosterOrganizationsOf's
  membership branch parses with parsedMembershipName
- Notes: The entry says a bad segment already fails loud at the lock, so the
  harm is a less precise error, not a silent fault.

### L2596 — A race pin's probe cap leaves its requests in flight

- Rank: 4 · I · C1; verdict Open; action keep; from Later work to Later work,
  position 62; article 7, abomination 25.
- Evidence: tests/pg-races.test.ts racedUnderPausedFlow throws at PROBE_LIMIT,
  and its finally releases the seam and ends flowSql and probe without
  awaiting flowAnswer or rosterAnswer; the paused-take runner has the same
  shape
- Notes: Red-only noise, as the entry says.

### L2607 — The paused-flow seam pauses one read

- Rank: 4 · I · C1; verdict Open; action keep; from Later work to Later work,
  position 63; article 0, abomination 0.
- Evidence: tests/pg-races.test.ts pausedAfterRosterRead wraps only
  getCollectionHeadPairsBatch, and racedUnderPausedFlow throws 'the flow write
  answered ... before its roster read' when the seam never trips
- Notes: Harm is hypothetical: a future law that reads the roster another way.
  Coupling a test seam to one read method is testing how the sausage is made.

### L2616 — The organization fixture would PUT over a deleted one

- Rank: 4 · I · C1; verdict Open; action keep; from Later work to Later work,
  position 64; article 0, abomination 0.
- Evidence: tests/root-admin-fixture.ts seedOrganizationDocument still skips
  only when deriveOrganizations lists the id live, then forms a blind PUT
- Notes: No test does it today (the entry says so); the fault is latent in a
  fixture.

### L2625 — The ledger root's body is JSON

- Rank: 4 · III · C1; verdict Open; action keep; from Later work to Later
  work, position 84; article 0, abomination 0.
- Evidence: api/ledger-root.ts rootBind still writes a 64-character hex body
  (ZERO_SHA) with content-length 64 and no content-type
- Notes: Title states the goal as if done ("is JSON"), which reads like a
  shipped claim; no user reads the root, so no harm is stated.

### L2639 — Test ids are identifiers

- Rank: 4 · III · C2; verdict Open; action keep; from Later work to Later
  work, position 95; article 5, abomination 0.
- Evidence: tests/adapters-authentication.test.ts and
  tests/adapters-identity-providers.test.ts still mint devToken('anonymous');
  tests/api-authentication-token.test.ts mints devToken('agent-7'); no test
  sweeps stored ids through isIdentifier
- Notes: The oracle's walk of every id the suite stores is a large test of its
  own; cost may be higher than it looks.

### L2658 — The code's word 'erased' became 'deleted' with the ledger fence (the …

- Rank: 4 · III · C1; verdict Open; action keep; from Later work to Later
  work, position 85; article 16, abomination 20.
- Evidence: grep finds 'erase' at client/identities.ts and 'erasure' in
  comments at api/derive-identity-spine.ts (four), client/invitations.ts,
  shared/types.ts; commits ffe4384e6 'Rename erased to deleted' and 2c3c74c38
  'Rename the erase action to remove' did the rest
- Notes: Oracle points at "the eraser bullet's own words", another entry (line
  1152 area, fa_eraser) by description, not by name. Comment-only work.

### L2676 — Collection reads call 'db.messagePairs.getCollectionHeadPairs' directly

- Rank: 4 · I · C2; verdict Open; action keep; from Later work to Later work,
  position 75; article 15, abomination 12.
- Evidence: db.messagePairs.getCollectionHeadPairs is still called directly in
  api/derive-identity-tokens.ts, api/head-reads.ts,
  api/organization-requests.ts, api/routes.ts (four sites),
  api/document-family.ts; api/message-store.ts MessageStore offers
  getCollection and no getCollectionHeads
- Notes: Title is a fragment ("Collection reads call"). The oracle says what
  passes, but "./bin/test validate green" is not a sign the seam is used.

### L2693 — The app reads the server

- Rank: 4 · I · C1; verdict Open; action keep; from Later work to Later work,
  position 65; article 15, abomination 12.
- Evidence: web-app/app/presenters/ai-member-detail.ts and
  presenters/member.ts import api/provider-models.ts;
  web-app/records/record-panel.ts imports api/authorization.ts
- Notes: The count "four modules" has drifted: eight more api-documentation-*
  modules under web-app/app import api/, but none is reached from a page, so
  the oracle still holds the line. The browser bundle carrying server code is
  not shown to cause a fault.

### L2712 — Idea-create toasts an incomplete submit

- Rank: 2 · III · C1; verdict No-oracle; action decide; from Later work to
  Later work, position 12; article 0, abomination 0.
- Evidence: web-app/ideas/create.ts still calls showToast and
  web-app/ideas/convert.ts still sets btn.disabled = !isReady; the entry calls
  it a design call, not a defect, and states no oracle
- Notes: The D6 mitigation stub may count as its tracker, making this a second
  record of one question. Might be Open if "one validation voice" is read as
  the oracle.

### L2720 — 'render.yaml' Blueprint as a second source of truth for the dashboard …

- Rank: 4 · III · C1; verdict Open; action keep; from Later work to Later
  work, position 86; article 0, abomination 0.
- Evidence: no render.yaml in the tree and git log has no commit touching one
- Notes: No harm stated. Work fault: it adds a second source of truth for the
  service by its own wording, which the Church's one-source doctrine argues
  against; the case for it (the dashboard as an unreviewed source) is not
  made.

### L2724 — The client hands the app three shapes

- Rank: 4 · III · C2; verdict Open; action keep; from Later work to Later
  work, position 96; article 0, abomination 0.
- Evidence: client/members.ts putHumanMember returns Promise<void>;
  client/objectives.ts postObjectiveCreation and postObjectiveRevision return
  Promise<void>; the aggregates named still drop their messages
- Notes: The oracle names "every client read verb" while the void verbs it
  cites are writes, so the oracle would not catch them; AGENTS.md already
  carves the aggregates out by pointing at this bullet. Long, mostly a
  description of the current state.

### L2751 — Profile as its own document, 'identities/:id/profile', 404 = no profile

- Rank: 3 · VII · C2; verdict Open; action keep; from Later work to Later
  work, position 47; article 3, abomination 7.
- Evidence: the human profile still rides the identity document
  (tests/api-identity-document.test.ts 'Task 51: fold human profile onto the
  person identity'; shared/types.ts HumanProfile); no identities/:id/profile
  route exists in api/routes.ts
- Depends on: 142
- Notes: RECONCILED: stale if item 7 puts the profile on the membership; deps
  142 | ANALYST: Terse: no harm, no reason, and its oracle is a parenthesis
  ("404 = no profile"). Item 7 (line 142) moves the profile to an
  organization-side document per membership; if it lands that way this entry
  is Stale, and if it picks a nested facet it may satisfy both, so this could
  be a Duplicate.

### L2754 — Store the 'default-organization' singleton as PII is stored

- Rank: 4 · III · C1; verdict Open; action keep; from Later work to Later
  work, position 87; article 0, abomination 0.
- Evidence: api/derive-default-organization.ts defaultOrganizationPrefix is
  still '/identities/<id>/default-organization/' with name '', while PII is
  ('/identities/<id>/', PII_DOCUMENT_NAME 'pii') in api/message-pair.ts
- Depends on: 2765
- Notes: One change to the stored split could serve this and line 2765
  together; kept separate because each oracle names one document. No harm
  stated. "after wipe" assumes a reseed.

### L2765 — Store 'client_registration' as PII is stored

- Rank: 4 · III · C1; verdict Open; action keep; from Later work to Later
  work, position 88; article 0, abomination 0.
- Evidence: api/derive-identity-spine.ts reads
  '/identities/<id>/registration/' and api/routes.ts's registration
  WRITE_RESPONSE_SPECS entry still has name ''
- Depends on: 2754
- Notes: Same shape as line 2754; could be one commit series with it. No harm
  stated.

### L2777 — CRUD verbs out of names, comments, and test titles

- Rank: 4 · III · C3; verdict Open; action keep; from Later work to Later
  work, position 98; article 16, abomination 24.
- Evidence: api/routes.ts still has RecordWriteBody and
  validateRecordWriteBody; tests/api-records-write.test.ts exists;
  api/message-pair.ts still exports StateWrite, formStateWrite,
  landStateWrite, runWrite, runStatement; api/ledger-statement.ts
  runLedgerStatement
- Notes: WriteAnswer's new name is still unruled, so the audit has an open
  decision; each rename its own commit makes this several commits plus an
  audit.

### L2816 — JEV joins the list of available AI agents, and that list becomes one

- Rank: 3 · III · C2; verdict Open; action keep; from Later work to Later
  work, position 44; article 0, abomination 0.
- Evidence: api/provider-models.ts PROVIDER_MODELS has no JEV and no TypeSafe
  AI; api/mock-data/ai-members.ts still spells Claude Opus 4.8, Claude Sonnet
  4.6, GPT-5.5, Grok 4.3 as names
- Notes: Bundles two concerns (one catalog, then a new entry); api_name must
  be supplied by someone outside, so it is blocked on an input not in the
  tree. Cited TEST-PLAN line numbers will drift.

### L2845 — Cachability — the static server serves hashed names under …

- Rank: 2 · XII · C2; verdict Open; action rewrite; from Later work to Later
  work, position 30; article 9, abomination 0.
- Evidence: api/api.ts has no HEAD case, its 405 arms send no Allow header
  (only api/system-status.ts does); no If-None-Match read on GET and no 304
  constant; server/http-server.ts already handles HEAD and Allow for static
  files
- Depends on: 2890
- Notes: RECONCILED: absorbs 2890: carry /api/status (systemStatusResponse)
  and the uptime-monitor harm | ANALYST: Bundles four concerns: a measured
  cache-header win, API HEAD, Allow on 405, and 304 revalidation. The HEAD
  part is line 2890 whole. The measurement-first oracle honors Article 9.

### L2890 — Every GET-only route refuses 'HEAD'

- Rank: 2 · IV · C1; verdict Duplicate; action close; from Later work to
  closed; article 18, abomination 0.
- Evidence: api/system-status.ts systemStatusResponse refuses every method but
  GET; api/api.ts method switch has no HEAD case; line 2845 already proposes
  API HEAD with the same oracle (an API HEAD answers its GET's status and
  headers with no body)
- Depends on: 2845
- Notes: RECONCILED: Duplicate of 2845, whose oracle names every API HEAD; its
  harm sentence moves into 2845 (my round-2 overturn withdrawn: I argued
  mechanism, the verdict is about the oracle) | ANALYST: It names the
  uptime-monitor harm that 2845 does not, so it may be worth keeping as the
  reason while 2845 holds the work; if 2845 is split, this becomes the HEAD
  part.

### L2901 — A 401 omits 'WWW-Authenticate'

- Rank: 2 · IV · C1; verdict Open; action keep; from Later work to Later work,
  position 19; article 18, abomination 0.
- Evidence: git grep -i www-authenticate over api/, server/, shared/ finds
  nothing; unauthorizedBearerResponse (api/request-auth.ts, now at :87 and
  called from the bearer gate in api/api.ts) still returns JSON and a status
  with no challenge.
- Depends on: none
- Notes: Voice: "the grant refusal" uses grant as a noun outside the RFC 6749
  exceptions; say the token-endpoint refusal. No harm stated beyond the RFC
  MUST.

### L2911 — The not-found page answers 200

- Rank: 2 · IV · C1; verdict Open; action keep; from Later work to Later work,
  position 20; article 18, abomination 0.
- Evidence: serveMiss (server/http-server.ts) returns serveStatic of
  not-found/index.html, which answers 200;
  tests/http-static-directory-index.test.ts 'a document navigation to a
  leftover path serves not-found HTML' still asserts 200.
- Depends on: none
- Notes: Cited line numbers drifted slightly; harm is stated (crawler or
  monitor reads a live page).

### L2927 — One strong 'etag' serves projections that differ by reader

- Rank: 4 · IV · C1; verdict Open; action keep; from Later work to Later work,
  position 105; article 18, abomination 0.
- Evidence: servedResponse and projectedBody (api/served-response.ts) and
  identityKindJoin (api/invitations-domain.ts) exist; git grep -i vary under
  api/ finds nothing; Vary is written only in server/http-server.ts
  (STATUS_VARY, Accept-Encoding).
- Depends on: 2845
- Notes: Harm is latent: the edge sets no-store and no conditional GET answers
  304 today, so nothing observable until Cachability (2845) lands; says
  "Cachability above", a position pointer.

### L2953 — A write carrying both 'If-Match' and 'If-None-Match' is refused 412 …

- Rank: 2 · IV · C1; verdict Open; action rewrite; from Later work to Later
  work, position 21; article 18, abomination 0.
- Evidence: preconditionRefusal (api/api.ts) still returns 412 'If-Match and
  If-None-Match cannot both hold' when both headers are present.
- Depends on: none
- Notes: RECONCILED: "No test sends both" is false:
  tests/request-header-states.test.ts pins both as 412, and that pin flips
  with the fix | ANALYST: Fact fault: "No test sends both" is false;
  tests/request-header-states.test.ts pins both as 412 /cannot both hold/, and
  that pin must flip with the fix.

### L2962 — An origin timeout is answered 504

- Rank: 2 · IV · C1; verdict Open; action rewrite; from Later work to Later
  work, position 22; article 18, abomination 0.
- Evidence: statusOf (api/errors-postgres.ts) returns HTTP_GATEWAY_TIMEOUT for
  every isTimeout fault and TIMEOUT_CODES lists '57014';
  tests/errors-postgres.test.ts 'timeout and connection loss are 504' stands.
- Depends on: none
- Notes: RECONCILED: doc: "Item 0f already records" -> spec path | ANALYST:
  Cites "Item 0f", which no entry in TODO.md carries today: a reference to an
  item number that has left.

### L2975 — A unique violation other than succession is a 500, and the buffer's 412 …

- Rank: 4 · VIII · C1; verdict Open; action keep; from Later work to Later
  work, position 122; article 0, abomination 9.
- Evidence: mapStatementError (api/ledger-statement.ts) maps only
  fa_message_pairs_succession; api/api.ts still answers UniqueConstraintError
  412; api/backend-buffer-tx.ts still throws it; api/db.ts says no table
  declares a unique column.
- Depends on: none
- Notes: The title states a user-facing harm (a 500) that the body then
  concludes is correct for a duplicate id; the lasting harm is only the dead
  412 catch and throw.

### L3006 — 422 is declared and never sent

- Rank: 4 · VIII · C1; verdict Partly; action rewrite; from Later work to
  Later work, position 123; article 0, abomination 0.
- Evidence: api/http-status-documents.ts no longer lists a 422 document (codes
  run 410, 411, 412, 413, 415, 428, 429); HTTP_UNPROCESSABLE_ENTITY still
  lives at shared/http-errors.ts:70 and is re-exported from api/api.ts's
  export block, and nothing sends it.
- Depends on: none
- Notes: RECONCILED: Partly: the 422 status document is gone; the constant and
  its re-export remain | ANALYST: Strongest reason I might be wrong: the 422
  status document might have moved under another name; git grep for 422 and
  Unprocessable across api/ found only the constant and its re-export.

### L3016 — The flow gate's create-and-archive refusal rests on two orderings no …

- Rank: 4 · I · C1; verdict Open; action keep; from Later work to Later work,
  position 66; article 5, abomination 0.
- Evidence: The gate (api/validators.ts, 'exactly one Create node and exactly
  one Archive node') holds; tests/api-flow-create-archive.test.ts sends no
  stale If-Match; tests/api-flow-document.test.ts 'flow PUT with a stale
  If-Match is 412' sends a valid graph; every undo test in
  tests/api-flows-undo-redo-relations.test.ts keeps one Create and the shared
  ARCHIVE node.
- Depends on: none
- Notes: No user harm stated; pins only.

### L3041 — ACL-editing UI for record attributes ('read_roles' / 'write_roles')

- Rank: 3 · II · C2; verdict Open; action rewrite; from Later work to Later
  work, position 37; article 6, abomination 0.
- Evidence: web-app reads readRoles and writeRoles only to decide visibility
  (web-app/app/presenters/record-detail.ts, web-app/records/record-panel.ts);
  no page sends read_roles or write_roles (git grep in web-app hits only API
  documentation samples).
- Depends on: none
- Notes: DOC FAULT per analyst notes | Voice: the oracle says "an admin edits
  an ACL", bare admin for a person; say organization admin. No harm stated; no
  closing period.

### L3048 — Attribute drag-reorder (TEST-PLAN R8)

- Rank: 3 · V · C2; verdict No-oracle; action decide; from Later work to Later
  work, position 46; article 0, abomination 0.
- Evidence: The entry is one line, "Attribute drag-reorder (TEST-PLAN R8)";
  TEST-PLAN R8 still pins the absence of .drag-handle on each attribute row
  and calls drag-reorder later work.
- Depends on: none
- Notes: RECONCILED: no oracle; TEST-PLAN R8 pins only the absence of a drag
  handle | ANALYST: No oracle and no stated harm. Strongest reason I might be
  wrong: R8's PASS line implies an inverse oracle (a .drag-handle that
  reorders and persists).

### L3049 — The default-organization client still says the PUT must name a live …

- Rank: 4 · V · C1; verdict Open; action keep; from Later work to Later work,
  position 111; article 0, abomination 20.
- Evidence: client/identity-default-organization.ts:9 still says "must name a
  live seat"; tests/api-identity-default-organization.test.ts:162-163 still
  says "the seat"; seedSeat remains in tests/root-admin-fixture.ts.
- Depends on: none
- Notes: The oracle leaves the seedSeat fixture name, which itself names a
  seat document that does not exist.

### L3061 — Comments name absent code

- Rank: 4 · V · C1; verdict Open; action keep; from Later work to Later work,
  position 112; article 0, abomination 20.
- Evidence: git grep finds appendMessagePairOnce/Always in api/api.ts,
  api/derive-documents.ts, api/message-pair.ts, api/routes.ts (two) and three
  tests; sendWriteResponse at tests/pair-write-coverage.test.ts:55;
  MEMBERS_WIRING in api/routes.ts and api/validators.ts;
  client/flow-mutations.ts:506-507 "the gate's own fast / path";
  api/postgres-client.ts:2-3 still names advisory locks.
- Depends on: none
- Notes: Overlaps 3139's one-pass cleanup of comments that describe past code;
  one pass could take both. Many cited lines drifted.

### L3114 — The 2026-09-15 examination report still describes a tree this one …

- Rank: 4 · V · C1; verdict Record-not-debt; action close; from Later work to
  closed; article 0, abomination 20.
- Evidence: docs/superpowers/specs/2026-09-15-one-table-examined-report.md
  still has 39 message_pairs hits, names lockRequest at :643, and carries no
  historical marker.
- Depends on: none
- Notes: RECONCILED: Record-not-debt once 3982 leaves and 309 drops its
  citation; 3407 cites the report as evidence, not authority | ANALYST:
  Strongest reason I might be wrong: TODO.md's ## Sequencing still feeds this
  report's findings into items 6, 9, 11, and 13, so the dated report is live
  planning input and the fix may reach TODO.md too.

### L3139 — Stale-history comment cleanup as one pass

- Rank: 4 · V · C2; verdict No-oracle; action decide; from Later work to Later
  work, position 118; article 0, abomination 20.
- Evidence: Sampled comments still stand: web-app/app/measure-cli.ts:2 "Node
  harness", web-app/app/page-request-profile.ts:20 "No-op in Node",
  states.postEvent in api/routes.ts (:374, :1109, :1145, :1186) and
  api/mock-data.ts:891, web-app/app/root-redirect.ts:6-7 esbuild and ./build.
  The entry says its list is derived by reading and gives no test of done.
- Depends on: none
- Notes: Overlaps 3061. Strongest reason I might be wrong: the sampled hits
  give a partial grep oracle, and the work is plainly open.

### L3155 — Reword the exact-read plan's regex constraint

- Rank: 4 · V · C1; verdict Record-not-debt; action close; from Later work to
  closed; article 0, abomination 20.
- Evidence: docs/superpowers/plans/2026-09-15-exact-read-folds.md:83 still
  says "No regex" over the ledger's paths.
- Depends on: none
- Notes: RECONCILED: Record-not-debt: only TODO.md cites the plan | ANALYST:
  Strongest reason I might be wrong: the axiom may be cited by live docs,
  making the over-claim more than record.

### L3168 — The message-plane spec cites a TODO.md line

- Rank: 4 · V · C1; verdict Open; action rewrite; from Later work to Later
  work, position 113; article 0, abomination 20.
- Evidence: docs/superpowers/specs/2026-09-23-message-plane-design.md:177
  still cites TODO.md:1580.
- Depends on: none
- Notes: RECONCILED: living citer: Critical functionality 508 and 743 cite the
  message-plane spec as current authority; the oracle must cover all five
  TODO.md line cites (:135, :136, :177, :274, :885), not one | ANALYST: The
  same spec also cites TODO.md lines at :135, :136, :274, and :885, which the
  oracle leaves. Strongest reason I might be wrong: none; it only corrects a
  dated spec.

### L3176 — './bin/measure --record' writes the literal ''unknown'' as 'cpuModel' …

- Rank: 4 · V · C1; verdict Open; action keep; from Later work to Later work,
  position 114; article 0, abomination 8.
- Evidence: web-app/app/measure.ts:999 writes cpuModel: 'unknown';
  web-app/app/measure-core.ts:49 types cpuModel as string;
  web-app/app/measure-viz.ts:1052 reads m.cpuModel with an empty-string
  fallback.
- Depends on: none
- Notes: Counts drifted: measurements/history.jsonl now holds 6 rows, all
  "unknown", where the entry says twelve of sixteen. measure.ts line moved to
  :999.

### L3188 — The seed landing probe has drifted from the ledger, and no gate sees it

- Rank: 4 · I · C1; verdict Open; action keep; from Later work to Later work,
  position 67; article 0, abomination 0.
- Evidence: measurements/probes/seed/landing.ts:112 binds row.secret;
  shared/ledger-statement.ts carries requestSecrets and responseSecrets;
  run_check in bin/test checks api client shared server tests web-app, not
  measurements.
- Depends on: none
- Notes: None beyond drift.

### L3202 — TEST-PLAN.md's Pin lines lag their pins

- Rank: 4 · V · C1; verdict Open; action keep; from Later work to Later work,
  position 115; article 0, abomination 20.
- Evidence: TEST-PLAN.md:8185 says RecordDetailEditPresenter carries no CLI
  test though tests/presenter-record-detail.test.ts builds it; :868 says
  bindAddMemberDialog has no browser test; :6497 and :6525 expect "No
  outstanding invitations." where tests/presenter-invitation-list.test.ts
  asserts "No pending invitations."; :6528 says the badge is claimed by
  nothing.
- Depends on: none
- Notes: RECONCILED: my round-2 Partly was wrong: "No outstanding
  invitations." still stands, wrapped across lines, at TEST-PLAN.md:6496-6497
  and :6524-6525 | ANALYST: Cited lines drifted (7185 to 8185, 639 to 868,
  5560 to 6497).

### L3215 — Four phrases of the double-click text leave a reader to guess

- Rank: 4 · V · C1; verdict Open; action keep; from Later work to Later work,
  position 116; article 0, abomination 20.
- Evidence: FLOW-CANVAS.md:147-148 still says "keeps its own path" and :154
  "chains from the second, on the same element"; TEST-PLAN F13 and ### Scoring
  still say "closed or names another node".
- Depends on: 3239
- Notes: None.

### L3239 — The double-click spec and plan keep texts the branch replaced

- Rank: 4 · V · C1; verdict Record-not-debt; action close; from Later work to
  closed; article 0, abomination 20.
- Evidence:
  docs/superpowers/specs/2026-10-07-double-click-under-panel-design.md still
  says "starts no gesture" (:65, :110, :140), "against the Camera rules"
  (:409), and "than 4 px apart" (:384).
- Depends on: 3215
- Notes: RECONCILED: Record-not-debt: only TODO.md cites the spec and plan;
  the living half is 3215 | ANALYST: Strongest reason I might be wrong: none;
  the action only corrects a dated spec and plan.

### L3259 — The small bipolar gauge's 'display' text has no legend or caption

- Rank: 2 · V · C1; verdict Open; action keep; from Later work to Later work,
  position 25; article 0, abomination 20.
- Evidence: Both small callers
  (web-app/app/presenters/dashboard-objective-aggregates.ts and
  dashboard-objective-projects.ts) pass display '' and labels Baseline and
  Actual to buildBipolarGaugeSvg(..., 'small');
  web-app/app/presenters/gauge.ts renders no text, title, or aria label for
  either arc; only the large card's #renderLegend shows label and display.
- Depends on: none
- Notes: Premise is worded off: the small gauge carries no display text at
  all, so the gap is unnamed arcs and no number. No harm stated.

### L3262 — 'schema-svg.ts''s 'parseStores' still carries a dead …

- Rank: 4 · VIII · C1; verdict Open; action keep; from Later work to Later
  work, position 124; article 0, abomination 0.
- Evidence: parseStores in web-app/app/schema-svg.ts still runs the
  /StateStore/ regex loop; DbStores in api/db.ts holds only messagePairs:
  EntityStore.
- Depends on: none
- Notes: None.

### L3268 — 'documentLifecycleEvents' ('api/derive-documents.ts:190') keeps an 'if …

- Rank: 4 · VIII · C1; verdict Open; action keep; from Later work to Later
  work, position 125; article 0, abomination 9.
- Evidence: documentLifecycleEvents (api/derive-documents.ts) keeps the
  DELETE_METHOD continue at :190; its only callers are in api/derive-flows.ts,
  and the 'organizations/:id/flows/:id' route in api/routes.ts is a
  conditional document write.
- Depends on: none
- Notes: I did not open the route table's method list beyond its spec; that
  the flow route has no DELETE rests on the entry and the spec.

### L3275 — TODO.md and TEST-PLAN.md still spell British

- Rank: 4 · III · C1; verdict Open; action decide; from Later work to Later
  work, position 89; article 16, abomination 0.
- Evidence: The entry's grep finds TODO.md:1871, :1872, :2009, :2171 plus the
  entry itself, and 25 lines in TEST-PLAN.md.
- Depends on: none
- Notes: RECONCILED: the American-spelling rule is stated nowhere but this
  entry; TODO.md's own half is fixed here only if the operator rules it |
  ANALYST: Count drifted (22 to 25 lines). The oracle can pass only once the
  entry is removed, as it says.

### L3287 — Test-only list oracles

- Rank: 4 · IV · C2; verdict Open; action keep; from Later work to Later work,
  position 108; article 18, abomination 4.
- Evidence: documentCollectionGetHandler and documentGetHandler
  (api/document-family.ts) and GetHandler (api/routes.ts) remain; git grep -nw
  finds them in 16 test files.
- Depends on: none
- Notes: None.

### L3295 — Deno-only tooling modules still live under 'web-app/app/'

- Rank: 4 · VIII · C2; verdict Open; action keep; from Later work to Later
  work, position 127; article 17, abomination 0.
- Evidence: All eight files exist under web-app/app/ (measure.ts,
  generate-api-documentation.ts, compose.ts, generate-schema-svg.ts,
  cdp-client.ts, measure-viz.ts, tool-duration.ts, hash-static.ts).
- Depends on: 1531
- Notes: Says the move is the exclusion "the Deno.* fence still needs", but
  AGENTS.md says no fence exists; the work serves 1531. Interacts with 3305
  (the exists() duplicates live in five of these files). Move and content
  change must be separate commits.

### L3305 — The 'exists()' helper is duplicated five times, byte for byte, all …

- Rank: 4 · IX · C1; verdict Open; action keep; from Later work to Later work,
  position 129; article 0, abomination 0.
- Evidence: function exists(path) still defined five times:
  web-app/app/compose.ts, generate-api-documentation.ts, measure-viz.ts,
  cdp-client.ts, measure.ts; no shared module imports it.
- Depends on: 3295
- Notes: Where the shared definition lives depends on 3295, which moves these
  same tooling files out of web-app/app/; land the move first or the new
  module moves twice. No harm stated (internal only).

### L3311 — Genericity — DRY, even once (the indulgence)

- Rank: 4 · IX · C2; verdict Open; action decide; from Later work to Later
  work, position 131; article 0, abomination 0.
- Evidence: Sites still present: putRecordInstance sends ctx.PATCH
  (client/record-instances.ts); canvasFocusOf (web-app/flows/detail.ts);
  #noteMutation (flow-designer.ts); api/flow-graph-diff.ts ports
  buildSaveEvents/buildRevivals from client/flow-mutations.ts; ??
  DEFAULT_ATTRIBUTE_ACL_ROLES (client/record-attributes.ts); handleSpace
  passes isFormFocused: false (web-app/app/flow-interactions.ts); key-set
  comment in api/validators.ts; REVEAL_HEADER in bin/postgres-lib beside
  SEED_REVEAL_HEADER in server/seed.ts.
- Depends on: product-path item 11
- Notes: RECONCILED: work fault: "DRY, even once" contradicts Commandment IX;
  api/flow-graph-diff.ts sanctions its two-instance copy on that ground |
  ANALYST: Work fault: "DRY, even once" contradicts Commandment IX (below
  three, duplicate without shame), and api/flow-graph-diff.ts explicitly
  sanctions its two-instance copy on that ground. It bundles about ten
  unrelated concerns (a naming lie, redundant reads, a default, keyboard
  handling) under one heading. Points at the numbered "product-path item 11".
  Claim drifted: the reveal header is now guarded indirectly
  (tests/postgres-gun-cli.test.ts and tests/deploy-render-cli.test.ts feed
  SEED_REVEAL_HEADER through the shell's reveal printer). Cited line numbers
  have drifted. No harm stated.

### L3338 — One gate for the write

- Rank: 4 · VIII · C3; verdict Open; action keep; from Later work to Later
  work, position 128; article 1, abomination 12.
- Evidence: runWrite( still called 37 times in api/routes.ts plus once each in
  authentication.ts, invitations-domain.ts, organization-requests.ts (40);
  runStateWrite 12 in routes.ts; landStateWrite still in authentication.ts and
  routes.ts; runLedgerStatement in api/ledger-statement.ts.
- Depends on: product-path item 11
- Notes: Points at the numbered "item 11". No harm stated. runStateWrite count
  in routes.ts is now 12, not 13.

### L3351 — Simulated latency by environment

- Rank: 4 · XII · C1; verdict Open; action keep; from Later work to Later
  work, position 134; article 9, abomination 0.
- Evidence: api/latency.ts has the log-normal sampler and the comment "both
  presets pass a no-op today"; no FA_LATENCY or FA_ENVIRONMENT is read
  anywhere under api/, server/, shared/.
- Depends on: none
- Notes: No harm stated; the purpose (realistic medians in ./bin/measure) is
  implied, not said. DEFAULT_LATENCY_CONFIG already fixes mu at ln 60, so the
  work is an environment switch over an existing sampler.

### L3365 — One rehearsal per test process

- Rank: 4 · XII · C1; verdict Partly; action rewrite; from Later work to Later
  work, position 135; article 9, abomination 0.
- Evidence: Shipped: per-file seeding, seededMockDb() and sharedMockDb() in
  tests/mock-seed.ts, pinned by tests/mock-seed.test.ts. Still open: direct
  postMockDataLoad or rehearseMockData calls in tests (17 lines across about
  ten files) and the replay stages in web-app/app/api-documentation-replay.ts.
- Depends on: the synchronous digest entry under ## Critical functionality
  path
- Notes: RECONCILED: Partly: per-file seeding shipped; the 41-rehearsal
  remainder is the debt | ANALYST: Most of the text is a dated record of what
  shipped and its timings; only the 41-rehearsal remainder is debt. Strongest
  reason I may be wrong: the oracle names only the remainder, so a reader
  could count it Open. Points at another entry by section, not line.

### L3395 — The memory backend copies its whole table for every bare statement …

- Rank: 4 · XII · C1; verdict Open; action keep; from Later work to Later
  work, position 136; article 9, abomination 0.
- Evidence: api/backend-memory.ts still copies with const copy =
  [...this.#rows] in the bare-statement path (and buffer copies at two other
  sites).
- Depends on: none
- Notes: Correctly gated on measurement. Cost cited is tens of milliseconds
  over a whole run; likely to fail its own earn test. Cites a script not kept.

### L3407 — 'selectHead' filters on method after the index

- Rank: 4 · XII · C1; verdict Open; action keep; from Later work to Later
  work, position 145; article 9, abomination 0.
- Evidence: selectHead and selectHeadPair in api/backend-postgres.ts still
  filter method IN ('PUT', 'DELETE') against fa_message_pairs_document (path,
  name, response_at, id), which has no method column;
  fa_message_pairs_succession is partial on method but ordered by supersedes.
- Depends on: 3463
- Notes: No user-visible harm stated; a measurement alternative is offered,
  which fits Article 9.

### L3423 — 'selectAll', behind 'getAll()', is a test oracle the product backend …

- Rank: 4 · I · C1; verdict Open; action keep; from Later work to Later work,
  position 68; article 1, abomination 0.
- Evidence: selectAll still in api/backend-postgres.ts, called from its
  getAll(); getAll() on api/backend-buffer-tx.ts and
  api/store-history-entity.ts; api/db.ts declares getAll; api/db-backed.ts
  comment keeps it for tests.
- Depends on: none
- Notes: Interface Segregation: a test-only read on the product contract. No
  harm stated beyond surface area; the read is kept off every view.

### L3438 — Contention and a table-per-entity baseline are unmeasured

- Rank: 4 · XII · C2; verdict Open; action keep; from Later work to Later
  work, position 146; article 9, abomination 0.
- Evidence: No overlapping-writer probe and no table-per-entity schema under
  measurements/probes/; measurements/ledger/ does not exist.
- Depends on: 3463
- Notes: Says "The ledger sweep, below": an entry pointing at another by
  position. Work question: building a schema the product will not run only to
  compare is measurement for argument's sake unless a decision waits on it;
  none is named. No harm stated.

### L3451 — Growth: bytes per pair with two wire messages stored, heap against …

- Rank: 4 · XII · C2; verdict Open; action keep; from Later work to Later
  work, position 147; article 9, abomination 0.
- Evidence: measurements/ledger/ does not exist; no committed pg_dump size or
  autovacuum figures.
- Depends on: 3463; numbered item 6
- Notes: Refers to the numbered "item 6". No harm stated. Its oracle rides the
  sweep's JSON, so it is a facet of 3463 rather than its own change, but 3463
  as written names neither pg_dump size nor autovacuum.

### L3456 — Dependency-warm Docker layer

- Rank: 4 · XI · C1; verdict Open; action keep; from Later work to Later work,
  position 133; article 9, abomination 0.
- Evidence: Dockerfile builder stage still runs COPY . . before ./bin/build,
  so every source change refetches dependencies and denort.
- Depends on: none
- Notes: Entry itself says cold-build reliability is not a problem and gates
  the work on a measured bottleneck: correct per Article 9, but no harm is
  stated, so it may never activate.

### L3463 — The ledger sweep, a mode of './bin/measure' as './bin/deploy' has modes

- Rank: 4 · XII · C3; verdict Open; action keep; from Later work to Later
  work, position 143; article 9, abomination 0.
- Evidence: No ledger mode in bin/measure or web-app/app/measure.ts; no
  measurements/ledger/ directory.
- Depends on: none
- Notes: Sized as several specs. No harm stated; it is the measurement 3407,
  3438, 3451, 3571 wait on.

### L3485 — Request statistics in './bin/measure', with visualizations

- Rank: 4 · XII · C2; verdict Open; action keep; from Later work to Later
  work, position 139; article 9, abomination 0.
- Evidence: handleRequest still in api/api.ts; budgets.json keyed by page
  only; no latency histogram or per-route percentiles in
  web-app/app/measure.ts or measure-viz.ts (only per-route request counts
  under --profile).
- Depends on: 949
- Notes: Builds on the ./bin/measure api entry at line 949, referred to by
  name only. The probe figures are from a throwaway run. No harm stated.

### L3510 — The slowest pages' content fetches

- Rank: 4 · XII · C2; verdict Open; action keep; from Later work to Later
  work, position 140; article 9, abomination 0.
- Evidence: No recorded finding for any of the four questions; flow-stats
  still the slowest page in measurements/history.jsonl (72.6 ms at 48cd52f).
- Depends on: none
- Notes: Evidence drifted: the last history line is now 48cd52f (commit
  be56647ba), not 3869450; the slowest three now read flow-stats, projects,
  records, and record-detail is no longer a page. Mostly dated record; the
  questions should be re-asked against the current run. No harm stated.

### L3559 — Filtering other collections by a body field

- Rank: 4 · XII · C2; verdict Open; action keep; from Later work to Later
  work, position 148; article 9, abomination 0.
- Evidence: BODY_INDEXED_PATH is still '/invitations/' in
  api/schema-postgres.ts and fa_message_pairs_body is partial on it;
  objectives serve versions only per document via documentVersionsSelectRoute.
- Depends on: 3463
- Notes: No reader today filters another collection by body, so this is a
  capability seeking a caller; no harm stated.

### L3571 — Collections page, and their order is the caller's to ask

- Rank: 3 · XI · C2; verdict Open; action keep; from Later work to Later work,
  position 144; article 18, abomination 0.
- Evidence: Collection reads still answer every part in one multipart response
  in server order; no page or order parameter in api/routes.ts collection
  routes.
- Depends on: 3463
- Notes: Leaves a design question ("this bullet's to settle") open inside the
  entry. No harm stated.

### L3581 — Flow stats read every work order's 'versions/', one collection read per …

- Rank: 4 · XII · C2; verdict Open; action keep; from Later work to Later
  work, position 149; article 9, abomination 0.
- Evidence: web-app/app/flow-stats.ts still calls getWorkOrderVersions(ctx,
  id) once per joined work order under Promise.allSettled.
- Depends on: 3463
- Notes: Measurement-first, correctly. Related to 3559 (collection-wide
  versions view) but not one change. No harm stated.

### L3590 — Fewer body decodes

- Rank: 4 · XII · C2; verdict Open; action keep; from Later work to Later
  work, position 141; article 9, abomination 0.
- Evidence: Body.toValue() and HttpMessage.body() still decode afresh
  (shared/http-message/); comparators still decode inside sort in
  client/organizations.ts, client/objectives.ts, client/members.ts
  byAtThenIdentity, client/admin.ts toSorted; flowSaves subscriber decodes
  whole flow for id (client/flow-mutations.ts).
- Depends on: none
- Notes: Baseline rows drifted: 4a540f3 is no longer in
  measurements/history.jsonl, whose first line is 851adad; latest run reads
  projects 66.9 and records 65.9. Work risk: the proposed memo is a cache
  (Abomination 2); the entry rightly demands measurement first and a freeze or
  ruling-out.

### L3642 — Fewer JSON parse/stringify

- Rank: 4 · XII · C2; verdict No-oracle; action decide; from Later work to
  Later work, position 142; article 9, abomination 0.
- Evidence: The stated oracle is an activation trigger (a profile placing
  parse/stringify above noise), not a test of done; the content-coding
  comments in shared/http-message/body.ts and content-coding.ts are unchanged.
- Depends on: none
- Notes: RECONCILED: no oracle (its oracle is an activation trigger) |
  ANALYST: "byte-stream header setting, mechanical sympathy" is obscure: the
  work is not described. Strongest reason I may be wrong: "revise both
  comments when done" plus a profile could be read as a done test.

### L3653 — Replace 'npm:postgres@4.1.1' with 'jsr:@db/postgres' behind …

- Rank: 4 · I · C2; verdict Open; action keep; from Later work to Later work,
  position 76; article 15, abomination 0.
- Evidence: deno.json still maps postgres to npm:postgres@4.1.1; deno.lock
  holds only that npm specifier; api/postgres-client.ts is the adapter; spec
  docs/superpowers/specs/2026-08-21-deno-postgres-driver-design.md exists.
- Depends on: @db/postgres 1.0 (external)
- Notes: The entry argues against itself: keeping postgres.js costs one
  specifier behind an adapter, and the replacement is a bet on a 0.x driver.
  Gated on an outside release, so it may never activate.

### L3664 — A person identity is created only by its person

- Rank: 2 · II · C2; verdict Open; action decide; from Later work to Later
  work, position 41; article 5, abomination 0.
- Evidence: validateIdentityEntity in api/validators.ts still accepts kind
  'person'; IDENTITIES_WIRING routes POST identities/ to
  postIdentityDocumentOp in api/routes.ts, which writes the pair.
- Depends on: 2263 (SP-6); numbered item 5
- Notes: RECONCILED: no oracle; with SP-6 and item 5 | ANALYST: No Oracle
  line; route and status deferred to SP-6. Points at the numbered "item 5".

### L3671 — A person identity's genesis also creates that person's personal …

- Rank: 3 · VIII · C2; verdict Open; action decide; from Later work to Later
  work, position 48; article 0, abomination 0.
- Evidence: No personal-organization creation anywhere under api/ (no match
  for personal organization in code).
- Depends on: 2263 (SP-6); numbered item 5; 3664
- Notes: RECONCILED: no oracle; with SP-6 and item 5 | ANALYST: No Oracle line
  and an unresolved design question (the default organization, since PRIMARY
  takes the earliest join) inside the entry. No harm stated.

### L3678 — A members-page control to reinstate a removed member

- Rank: 3 · III · C1; verdict Open; action keep; from Later work to Later
  work, position 43; article 0, abomination 0.
- Evidence: web-app/members/ has a Former members view (getFormerMembers) and
  a Remove control (performRemove, human-member-detail.ts presenter) but no
  reinstate control.
- Depends on: none
- Notes: Clear oracle and capability gap.

### L3684 — Rewrite bare prose "admin" in the living docs as "organization admin" …

- Rank: 4 · III · C1; verdict Open; action rewrite; from Later work to Later
  work, position 90; article 16, abomination 20.
- Evidence: A crude grep for the word admin outside "organization admin" and
  quoted role strings still finds lines in README.md (1), ARCHITECTURE.md (7,
  e.g. line 617 "An admin reads"), API.md (7), TEST-PLAN.md (61), TODO.md
  (15).
- Depends on: none
- Notes: RECONCILED: TODO.md's own bare "admin" is fixed by this revision; the
  entry narrows to the other living docs | ANALYST: No Oracle line and "living
  docs" is not defined (does TODO.md count?). Some grep hits are role names in
  tables, not prose. No harm stated.

### L3686 — Move items and versions under 'memberships/', with …

- Rank: 4 · III · C2; verdict No-oracle; action decide; from Later work to
  Later work, position 97; article 18, abomination 0.
- Evidence: Does not say whose items and versions, what "under memberships/"
  means as a route, or how to tell it is done; identities/:id/organizations/
  still exists in api/routes.ts and identities/:id/memberships/ does not.
- Depends on: none
- Notes: No harm stated. Strongest reason I may be wrong: the subsumption half
  is checkable (identities/:id/memberships/ exists and
  identities/:id/organizations/ does not).

### L3689 — A derived map of every storage prefix, gated by '--check'

- Rank: 4 · V · C1; verdict No-oracle; action decide; from Later work to Later
  work, position 117; article 10, abomination 20.
- Evidence: Names neither the artifact, its source, nor which tool's --check;
  no such map or generator exists in the tree.
- Depends on: none
- Notes: No harm stated. Strongest reason I may be wrong: "gated by --check"
  implies a generator in the style of generate-schema-svg --check, which would
  be its own oracle once built.

### L3691 — Retire the leftover role-grant identifiers

- Rank: 4 · III · C1; verdict Stale; action close; from Later work to closed;
  article 16, abomination 20.
- Evidence: No code identifier spells roleGrant or role_grant under api/,
  client/, web-app/, shared/, server/: the hits are comments (api/api.ts,
  api/derive-identity-spine.ts "Role-grants RETIRED",
  api/flow-graph-relations.ts, shared/types.ts) and the retired-name pin
  'role_grants' in tests/db-table-names.test.ts, which must stay;
  ARCHITECTURE.md lists role grants as retired.
- Depends on: none
- Notes: RECONCILED: Stale: no code identifier remains; the hits are comments
  marking role grants retired and the do-not-resurrect pin, which stay |
  ANALYST: No oracle. Strongest reason I may be wrong: "identifiers" may mean
  the comment and test-name mentions (e.g. tests/mock-data-pairs.test.ts
  "role-grant pairs remain"), which are still present.

### L3692 — Delete a pending invitation after 'expires_at'

- Rank: 4 · IV · C1; verdict No-oracle; action decide; from Later work to
  Later work, position 106; article 10, abomination 0.
- Evidence: api/invitations-domain.ts refuses accepting an expired pending
  invitation (409 'the invitation expired at');
  web-app/app/presenters/invitation-list.ts already hides expired pending rows
  via omitExpiredPending and invitationIsExpired; nothing deletes one, and the
  entry says neither how nor how to tell it is done
- Notes: RECONCILED: no oracle; work fault: expiry is already derived from
  expires_at | ANALYST: No stated harm and no oracle. Work fault: expiry is
  derivable from expires_at, so a delete (or an appended state) duplicates
  what the read side already derives. Might be wrong: the API list may still
  return expired pending rows to a non-page client, which a delete would stop.

### L3693 — A whitespace-only name passes the members page check …

- Rank: 2 · I · C1; verdict Open; action keep; from Later work to Later work,
  position 9; article 5, abomination 0.
- Evidence: api/validators.ts validateServiceDocumentBody and
  validateAiAgentDocumentBody take name via pickString, which is asString
  (shared/json-assert.ts) and accepts ''; web-app/members/index.ts
  submitAIForm and submitServiceForm test the untrimmed name with !name and
  trim only after (trimStrings)
- Notes: Cited line numbers drifted (asString is at json-assert.ts:38).
  Whitespace-only name passes the page and lands as an empty name.

### L3700 — Membership reads make 1+N sequential identity head reads …

- Rank: 4 · XII · C1; verdict Open; action keep; from Later work to Later
  work, position 137; article 9, abomination 0.
- Evidence: api/derive-identity-spine.ts deriveIdentityKindsOf still awaits
  one getHeadPair per identity in a for loop inside one readTransaction; no
  Postgres measurement found
- Notes: Proposed work rightly measures before batching. Harm is latency only;
  no wrong answer.

### L3705 — 'buildShell' and the action-button builders are byte-identical in …

- Rank: 4 · IX · C1; verdict Open; action keep; from Later work to Later work,
  position 130; article 1, abomination 0.
- Evidence: buildShell is byte-identical in service-member-detail.ts:62,
  ai-member-detail.ts:75 and human-member-detail.ts:171 (diffed: no
  difference); buildReadonlyActionButtons and buildEditableActionButtons are
  identical in service and AI, and human differs only in adding
  buildRemoveAffordance
- Notes: Three instances meet the scripture's bar for generalizing. Human's
  readonly buttons carry a remove affordance, so one shared builder must allow
  that difference.

### L3712 — Tests: no client-verb pin that a second 'postAIMemberCreation' of one …

- Rank: 4 · I · C1; verdict Open; action keep; from Later work to Later work,
  position 69; article 0, abomination 0.
- Evidence: tests/adapters-ai-members.test.ts is the only test calling
  postAIMemberCreation and asserts no 409 on a repeat;
  tests/api-memberships.test.ts 'an AI or service member is never made an
  organization admin' asserts 409 and the seat head but never a pair count
- Notes: Test gap only; refusals are already asserted by status.

### L3718 — 'postServiceDocumentOp' ('api/routes.ts:2640-2657') and the AI op …

- Rank: 4 · IV · C1; verdict Open; action keep; from Later work to Later work,
  position 107; article 5, abomination 8.
- Evidence: api/routes.ts postServiceDocumentOp and postAiAgentDocumentOp take
  messagePair? optional and return the entity without writing when it is
  absent; tests/mock-data-pairs.test.ts comment addends sum to 2296 (2586 if
  work-order creates count three each), not EXPECTED_MESSAGE_PAIR_COUNT 2553
- Notes: Two separate fixes in one entry. The live route always supplies a
  pair, so no client sees the silent no-write.

### L3724 — Create a new record instance at its first Save

- Rank: 2 · I · C1; verdict Open; action keep; from Later work to Later work,
  position 10; article 0, abomination 0.
- Evidence: web-app/records/record-panel.ts handleNewInstance calls
  putRecordInstance(ctx, recordId, instanceId, []) on the click;
  record-instance-cancel-btn only sets pageState reading; no 'a cancelled new
  instance writes nothing' pin in tests
- Notes: Harm: an instance the person cancelled stays stored and listed; tier
  2 since no existing data is harmed.

### L3737 — Offer Remove PII only while the PII exists

- Rank: 2 · V · C1; verdict Open; action keep; from Later work to Later work,
  position 26; article 0, abomination 0.
- Evidence: web-app/app/presenters/identity-detail.ts mutateSlot for
  .identity-actions-slot draws buildRemoveButton on identity.isPerson() alone,
  ignoring view.pii.deleted; tests/presenter-identity-detail.test.ts has no
  'offered no Remove PII' pin

### L3749 — Inline the API elevation without its style block

- Rank: 4 · II · C1; verdict Open; action keep; from Later work to Later work,
  position 79; article 6, abomination 0.
- Evidence: web-app/app/generate-api-documentation.ts elevationTsOf still
  emits the style block: web-app/api-documentation/elevation.ts holds one
  <style; server/http-server.ts CSP has style-src 'self'; index.ts inlines it
  with setHtml
- Notes: Harm is a console CSP violation per load; nothing renders wrong.

### L3762 — Render a sent invitation's invited date in local time

- Rank: 2 · III · C1; verdict Open; action keep; from Later work to Later
  work, position 13; article 0, abomination 0.
- Evidence: web-app/app/presenters/invitation-list.ts sentInviteeSub formats
  invitedAt with formatCalendarDate while the invitee card uses formatDate;
  tests/tz/ holds only format-local and http-date tests
- Notes: Office of Time: an instant renders in local time for display.

### L3782 — Give the root redirect page an icon

- Rank: 4 · III · C1; verdict Open; action keep; from Later work to Later
  work, position 91; article 0, abomination 0.
- Evidence: web-app/index.html carries no icon link (grep 'icon' empty);
  server answers /favicon.ico with a JSON 404
- Notes: Several other web-app html files also lack rel=icon (component
  partials and some pages that may be composed); the oracle's 'opens <html>'
  filter decides which count.

### L3796 — Word a page's load failure for a person, not the wire

- Rank: 2 · V · C1; verdict Open; action keep; from Later work to Later work,
  position 27; article 16, abomination 24.
- Evidence: web-app/app/loading-states.ts loadInto paints
  extractErrorMessage(e, ...) into buildErrorState; LoadIntoConfig has no
  failure message field; tests/loading-states.test.ts has no 'failure copy'
  pin
- Notes: Wire text and request URL reach a person.

### L3817 — Offer the organization's Edit only to its organization admins

- Rank: 2 · V · C1; verdict Open; action keep; from Later work to Later work,
  position 28; article 0, abomination 0.
- Evidence: web-app/app/presenters/organization.ts
  OrganizationPresenter.buildPage always draws #org-edit-btn;
  api/authorization.ts '/organizations/:id' is ['GET','QUERY'] for members;
  the stale 'admin-only' comment remains in web-app/organization/index.ts; no
  'a member sees no organization Edit' pin

### L3839 — Scope the saved active organization to the identity that chose it

- Rank: 2 · IV · C1; verdict Open; action keep; from Later work to Later work,
  position 23; article 12, abomination 6.
- Evidence: client/session-storage-keys.ts names one key
  fusion-angle:active-organization-id; web-app/app/adapters/preferences.ts
  reads localStorage; client/credential-resolution.ts
  resolveBootOrganizationBranch prefers the persisted id when reachable with
  no identity check
- Notes: Code moved: the boot decision is now resolveBootOrganizationBranch,
  not resolveActiveOrganization. The other identity must be a member there, so
  no data leaks.

### L3859 — A mouse-focused 'select.input' glows at 0.3, not 0.2

- Rank: 2 · III · C1; verdict Open; action decide; from Later work to Later
  work, position 14; article 0, abomination 0.
- Evidence: web-app/app/styles/components-inputs.css has .input:focus with
  ring / 0.3 and no .input:focus-visible rule
- Notes: RECONCILED: owner call: keep 0.3 or split the rule | ANALYST: Oracle
  lets the owner keep 0.3 and delete the bullet: really a decision for the
  operator, not debt. Cited line numbers drifted (rule at :52).

### L3869 — DESIGN-SYSTEM.md:308 names the cascade's builder './build'

- Rank: 4 · III · C1; verdict Open; action keep; from Later work to Later
  work, position 92; article 0, abomination 0.
- Evidence: DESIGN-SYSTEM.md:308 still reads 'Cascade (`./build`; alpha within
  globs)'

### L3872 — Three dark-only changes no screenshot compared

- Rank: 4 · I · C1; verdict Open; action keep; from Later work to Later work,
  position 70; article 0, abomination 0.
- Evidence: TEST-PLAN.md has no case for the shimmer, the select glow, or the
  do/don't card borders (grep empty)
- Depends on: 3859
- Notes: 'the select glow above' points at another entry. The walk gates
  nothing, so the oracle makes a by-eye score the whole proof. No stated harm.

### L3878 — A two-way pair's return edge follows array order

- Rank: 2 · IV · C1; verdict Open; action keep; from Later work to Later work,
  position 24; article 0, abomination 0.
- Evidence: web-app/app/flow-cycle-edges.ts findCycleEdgeIds walks nodes and
  edges in given order with no sort; tests/flow-cycle-edges.test.ts has no
  shuffle pin
- Notes: Harm is a brief swapped dash after a local add until the save echo.

### L3887 — Declare and prove handler role narrowing

- Rank: 4 · II · C2; verdict Open; action keep; from Later work to Later work,
  position 81; article 6, abomination 20.
- Evidence: Narrowing still lives in handlers: api/invitations-domain.ts
  requireSelf, api/authorization.ts 'Self-only stays in the handler',
  api/organization-requests.ts; nothing declares them beside routes as
  api/request-headers.ts does for headers, and generate-api-documentation.ts
  names none

### L3896 — A machine-readable OpenAPI file, once body shapes exist as schemas

- Rank: 3 · III · C3; verdict Open; action keep; from Later work to Later
  work, position 45; article 18, abomination 0.
- Evidence: No OpenAPI file is tracked (git ls-files and grep empty); the
  catalog carries no body-shape schemas
- Notes: Depends on body shapes existing as schemas, which no TODO entry
  names, so the prerequisite is unowned.

### L3901 — Mark uncacheable what carries a reader's credential

- Rank: 4 · II · C1; verdict Partly; action rewrite; from Later work to Later
  work, position 80; article 6, abomination 0.
- Evidence: server/http-server.ts withApiResponseDefaults sets Cache-Control
  no-store on every /api answer without one (no api/ handler sets its own),
  and staticCacheControl gives HTML no-store, pinned by
  tests/http-server.test.ts 'HTML is no-store and hashed assets are
  immutable'; the live layer does not exist, nor a test tied to
  credential-carrying responses
- Notes: RECONCILED: Partly: /api answers and HTML already default to
  no-store; the dedicated test waits on the live layer | ANALYST: A guard for
  a feature not built; no live-layer entry in TODO. Might be wrong: once the
  live layer lands a new route or asset could carry a credential with another
  header, so the dedicated test still has value.

### L3909 — './bin/worktree-add' cuts every branch from the main checkout's HEAD

- Rank: 4 · I · C1; verdict Open; action keep; from Later work to Later work,
  position 71; article 0, abomination 0.
- Evidence: bin/worktree-add accepts exactly one argument and runs worktree
  add -b SLUG from the main checkout's HEAD

### L3925 — Other routes into a stuck canvas gesture

- Rank: 2 · I · C1; verdict Open; action keep; from Later work to Later work,
  position 11; article 7, abomination 0.
- Evidence: web-app/app/flow-interactions.ts bindInteractions registers
  pointerup only (no pointercancel or lostpointercapture anywhere under
  web-app/app/flow-*), and its pointerup handler returns when liveSvg() finds
  none
- Notes: Read, not demonstrated, as the entry says; the Layer 2 test is the
  right first step.

### L3942 — Back into '/' after a header switch has no Layer 2 pin

- Rank: 4 · I · C1; verdict Open; action keep; from Later work to Later work,
  position 72; article 0, abomination 0.
- Evidence: web-app/app/adapters/location.ts skipViewTransitionsIntoRoot
  checks only the destination; tests/browser/organization-in-page-url.test.ts
  has no Back test (no history navigation in any browser test but
  api-documentation)

### L3954 — 'claimedByName' is a dead field

- Rank: 4 · VIII · C1; verdict Open; action keep; from Later work to Later
  work, position 126; article 0, abomination 7.
- Evidence: web-app/app/presenters/workbox-inbox.ts declares claimedByName at
  :98 and :200 and sets it null at :487;
  tests/presenter-workbox-pills.test.ts, presenter-workbox-inbox.test.ts and
  workbox-next.test.ts still build it

### L3961 — The Workbox flow-pill test fails now and then

- Rank: 4 · I · C2; verdict Open; action keep; from Later work to Later work,
  position 77; article 9, abomination 0.
- Evidence: tests/browser/workbox-pills.test.ts 'pressing a flow pill narrows
  both lists...' unchanged since 0c5e7cdd6; its final until 'today's lists'
  wait remains
- Notes: A flaky test is a false prophet. The rate is unmeasured; measuring it
  is the first task.

### L3982 — The examination report …

- Sequencing bullet; verdict Partly; action close.
- Evidence: Read
  docs/superpowers/specs/2026-09-15-one-table-examined-report.md. For 6, true:
  its "two clocks" finding (The stamps, honestly) is item 6's
  one-request-clock part. For 13, mostly stale: the lock findings concern
  lockRequest and lockDocument, advisory locks with no caller today, and no
  growth finding exists. For 9, false: the report puts pg_notify out of scope
  (its intro). For 11, weak: only the finding that flows and work-orders GETs
  re-derive the body touches it, and that is no oracle for processes. The
  report itself says it "Closes: TODO.md ## Critical product path item 1", so
  it shipped; it gates nothing.
- Notes: RECONCILED: the report shipped as old item 1 and gates nothing; its
  live finding (two clocks) is already item 6's | ANALYST: The bullet states a
  document as a predecessor; a shipped report cannot block. Its live content
  for these items is one finding (two clocks), already copied into item 6.

### L3985 — 0d is shipped

- Sequencing bullet; verdict False; action close.
- Evidence: States no dependency: it is a shipped record (commits 6f4c75508
  "Scope admins to their organization" and d4ef5913b "Close 0d and file the
  follow-up lines"). Nothing in items 5-14 waits on it.
- Notes: RECONCILED: a shipped record, not a dependency | ANALYST: Belongs out
  of Sequencing (Close protocol removes shipped lines). "an organization's
  admin" is close to bare "admin"; the voice rule wants "organization admin".

### L3987 — 6 → 13 (item 4 shipped

- Sequencing bullet; verdict True; action rewrite.
- Evidence: Item 13 consumes item 6: its Postgres standby and rehearsed
  failover build on 6's backup and restore drill, and two replicas need 6's
  alerting and single request clock. The dependency is real.
- Notes: RECONCILED: true arrow, wrong reason: 6 -> 13 for backup, restore
  drill, and alerting; add 9 -> 13 (LISTEN per process) | ANALYST: The stated
  reason, "item 4 shipped: health, then per process", explains item 4 → 13, a
  shipped item, not 6 → 13; the real reason (backup, restore, alert) goes
  unsaid. Item 13 also consumes 9 and no bullet says 9 → 13.

### L3988 — 14 (item 0i shipped

- Sequencing bullet; verdict Partly; action rewrite.
- Evidence: The 0i half is satisfied (wipe and reseed shipped 2026-12-02,
  intro), so it is no longer a dependency. The "Table migrations" half is
  conditional and doubtful: that entry (line 2265) activates "on the first
  change to the table or the fence", and item 14 moves documents inside the
  ledger, changing neither the table nor the fence; one of item 14's two
  options keeps the collections and moves no storage at all. Item 14's own
  text names the old routes' retirement and EXPECTED_MESSAGE_PAIR_COUNT, not
  Table migrations.
- Notes: RECONCILED: drop the 0i half; say what is true: Table migrations
  covers table and fence changes only, and item 14 carries the owner call |
  ANALYST: The bullet names no predecessor arrow, only a parenthesis. If 5-7
  land a pilot tenant before 14, a document move then needs a data migration
  that the Table migrations entry does not cover.

### L3992 — 6 → Table migrations (item 6 builds the full check that "Table …

- Sequencing bullet; verdict True; action keep.
- Evidence: The Table migrations entry (line 2265) says "The full check item 6
  builds, with its check verb, gains seed and migrate as callers"; item 6 says
  "'Table migrations' reuses it". Both ends agree, and the check does not
  exist yet (no check verb in server/main.ts).
- Notes: RECONCILED:  | ANALYST: None.

### L3994 — 7 → 11, 12 (the designer roster and AI seats read the profile)

- Sequencing bullet; verdict False; action decide.
- Evidence: The designer roster (web-app/app/presenters/flow-designer-view.ts)
  reads only h.pii().name from each HumanMember, never the profile; item 11's
  text names no profile or title; item 12's assembly list is record
  definition, attribute values, node instructions, and chat, with no profile.
  Only item 7's own text asserts the need.
- Notes: RECONCILED: False in code (the designer roster reads only the name);
  remove the arrow unless the operator wants 11 or 12 to show the membership
  profile | ANALYST: At most an ordering preference. If a designer roster
  should show the membership's title, item 11 must say so for the dependency
  to be real.

### L3996 — 9 → 10 → 11 → 11a → 12 (the bell, then chats, then processes, then the …

- Sequencing bullet; verdict Partly; action rewrite.
- Evidence: 9 → 10 true (item 10: "updates ride item 9"); 10 → 11 true but
  loose (a chat per record and work order is one Includes of 11); 11a → 12
  true (an AI seat's workbox is only its assigned work); 9 and 10 → 12 true
  (bell, chat channel). 11 → 11a false: 11a's oracle is a member outside the
  current node's memberIds, which today's work orders already carry
  (postWorkOrderClaimOp would only need to read them), so 11a can land on
  today's workbox before the rewrite.
- Notes: RECONCILED: 9 -> 10 -> 11; 11a -> 12; 9, 10 -> 12; 11a may land
  before 11 | ANALYST: Landing 11a first would make item 11 keep it; item 11's
  "Kept: all-see-all" must change either way.

### L3999 — Items 6, 9, and 13, and the later-work XSS, password-rotation, and …

- Sequencing bullet; verdict False; action close.
- Evidence: States no dependency; it is a closing rule. Its mapping is
  accurate against ARCHITECTURE.md ## KNOWN seams: 6 closes the throttle seam,
  9 Stale-until-navigation, 13 Single mint process; the XSS refresh cookie,
  Render login password rotation, and removed-PII seams have later-work
  closers.
- Notes: RECONCILED: not a dependency; each closer names its seam once 6 and
  1147 are rewritten; "item 0f rewords two" is a shipped record | ANALYST:
  Belongs in ## Close protocol, not Sequencing. "item 0f rewords two and
  closes none" is a record of a shipped item.

### L4006 — The claim-expiry event, succeeding 'isClaimUnlapsedAt''s request-stamp …

- Sequencing bullet; verdict True; action keep.
- Evidence: isClaimUnlapsedAt still judges against received.requestAt
  (postWorkOrderClaimOp, api/routes.ts), which is the receiving process's
  nowUtc(); two processes would each decide the boundary by their own clock.
  Item 13 says "record the expiry decision as its own event first"; item 12
  says a second process is "item 13's precondition ... arriving early".
- Notes: RECONCILED:  | ANALYST: None.

## The "Unpinned but pinnable" catalog

Two checkers judged all 123 members: Pinned (the member
leaves), Partly (rewritten to name only what is still
unpinned), Unpinned (stays). The spec's author confirmed
each of the 11 Pinned verdicts by reading its assertion.

### C1648 — Unpinned

- Member: A real `./bin/build` run — its exit code, the ZIP it writes,
- Evidence: Searched tests for a spawn of bin/build that succeeds:
  build-commit.test.ts, clean-tree-cli.test.ts, test-cli.test.ts,
  server-zip-metafile.test.ts and deploy-cli.test.ts run bin/build only to a
  refusal (dirty tree, no commit SHA) or read its source text;
  build-commit.test.ts 'the build records its full sha' runs
  write_build_record alone. No test reads a built artifact's files,
  assets/app.<hash>.js, asset-manifest.json, fonts or page directories.
- Notes: Premise holds. hash-static.test.ts, http-server.test.ts and
  status-page.test.ts name asset-manifest but against a composed fixture, not
  a real build.

### C1664 — Unpinned

- Member: The mock-data reveal's 12 printed lines carry `demo@example.
- Evidence: tests/pg-seed.test.ts 'mock-data seed prints every human sign-in'
  still asserts only 12 tab-bearing lines and SEED_REVEAL_HEADER.
  postgres-gun-cli.test.ts and deploy-render-cli.test.ts check a synthetic
  SIGN_IN line. Searched tests for sarah.chen@company.com and demo@example.com
  beside a mock-data reveal: none.
- Notes: Premise holds.

### C1671 — Unpinned

- Member: The live root redirect — exactly one transition, and a navig
- Evidence: Searched tests/browser for a navigation to the bare origin root
  (baseUrl + '/', a '/' path): none. landing.test.ts 'unsigned landing stays
  and signs in' opens /landing/index.html; status-refresh.test.ts opens
  /status.
- Notes: Premise holds.

### C1678 — Unpinned

- Member: No console error and no 501 during a real unauthenticated pa
- Evidence: Searched tests/browser for Runtime.consoleAPICalled,
  Log.entryAdded and 501: none. The only exception collector,
  organization-in-page-url.test.ts assertHeaderSwitchSurfacesNoFault, listens
  for Runtime.exceptionThrown during a signed-in organization switch, not an
  unauthenticated load, and reads no network log.
- Notes: Premise holds.

### C1681 — Unpinned

- Member: Create Project stays disabled while only SOME active objecti
- Evidence: tests/presenter-idea.test.ts 'conversionIsReady requires a
  baseline for every active objective' uses one objective; the
  IdeaConversionPresenter Scores test uses two objectives both scored (6/6,
  data-ready true). No fixture has two or more objectives with some unscored.
- Notes: Premise holds; an .every to .some swap in conversionIsReady survives
  every test.

### C1688 — Partly

- Member: The Add-Member dialog's Kind toggle, default-Human selection
- Evidence: tests/browser/member-create.test.ts 'adding a service member
  toasts success and lists it' clicks the Kind toggle's Service radio and
  asserts #add-member-service-form becomes visible; 'adding a human member
  toasts success and stays (AA5)' submits the Human form without touching the
  toggle and asserts the 'Member added' toast, which fails unless Human is the
  default.
- Notes: Unpinned: the switch to AI showing the AI form, and the
  disabled-until-Model Create gate (submitAIForm toasts 'Model is required';
  no test drives it). The member's 'driven only for a human submit' is stale:
  the service path is driven too.

### C1695 — Unpinned

- Member: The live membership-derived roster and the Ideas list's memb
- Evidence: Searched tests for the Stark roster names (Jessica Park, Marcus
  Johnson, Emily Rodriguez) and for idea-title lists against sharedMockDb:
  members-search.test.ts uses Emily Rodriguez for search only;
  mock-data-two-organizations.test.ts asserts ideas.length >= 1. Nothing
  asserts which humans or which idea titles land on Stark.
- Notes: Premise holds.

### C1700 — Unpinned

- Member: The Projects list count after a live idea-to-project convers
- Evidence: tests/adapters-ideas.test.ts 'postIdeaConversion commits project,
  idea, and N baseline rows in one atomic batch' reads the new project back by
  id; no test chains a conversion into getProjects().length against the seeded
  16.
- Notes: Premise holds.

### C1705 — Partly

- Member: The flow designer's toolbar and header chrome — Undo, Redo,
- Evidence: tests/presenter-misc.test.ts 'buildToolbar leaves undo, redo, and
  delete enabled when their actions are available' asserts the undo, redo and
  delete-selected buttons exist. Browser tests click [data-action=zoom-in]
  (canvas-pan.test.ts), #flow-auto-fit-switch and #flow-auto-layout-switch
  (canvas-gestures.test.ts) and #flow-lock-switch (flow-stats.test.ts), so a
  missing control fails them.
- Notes: Unpinned: the visible labels, Zoom out, the trash icon, and the
  header placement of the three switches. A click proves presence, not the
  chrome as specified.

### C1709 — Unpinned

- Member: Every member unassigned on a brand-new node, the `memberIds:
- Evidence: tests/flow-designer-actions.test.ts 'applyAddNode appends a node
  with defaults' asserts id, name, position, isCreate and isArchive but not
  memberIds; tests/flow-operations.test.ts 'performAddNodeAtPosition: returns
  node, edge, selectId and centers on the point' asserts edge, selection and
  position only. The presenter-misc fixture builds memberIds: [] itself.
- Notes: Premise holds.

### C1714 — Unpinned

- Member: The 800 ms auto-save debounce timing itself (AA29, AA40) — L
- Evidence: tests/debouncer.test.ts 'schedule waits the delay; the last
  scheduled save wins the burst' pins that a Debouncer(800) fires at 800 ms,
  but with a literal it passes itself. web-app/flows/detail.ts SAVE_DELAY_MS =
  800 is read by no test; no browser test times an edit-to-PUT delay.
- Notes: The mechanism is pinned; the product's 800 ms choice is not.

### C1717 — Pinned

- Member: A renamed node's own name surviving a save and reread (AA29,
- Evidence: tests/flow-designer-open.test.ts 'with Auto Layout off, boot
  paints the positions the designer left (F30)': withNodeNamed renames Panel B
  to 'Panel B F30' (which queues a save), enqueueFlowSave drains it,
  bootDesigner rereads, and assertEquals compares each node's name and
  position.
- Notes: A rename that did not persist would fail it. The member's proposed
  site, adapters-flow-mutations.test.ts 'putFlow persists every FlowSaveShape
  field', still asserts flow.name only.

### C1722 — Pinned

- Member: The Create-node edge group's deliberate lack of a `data-edge
- Evidence: tests/flow-graph-golden.test.ts 'buildGraphSvg emits the pinned
  designer SVG' compares buildGraphSvg byte for byte to
  tests/fixtures/flow-graph-golden-{locked,unlocked}.svg, where the Create
  edge renders as <g data-edge-ref="ca" aria-hidden="true"> with no
  data-edge-id.
- Notes: Adding data-edge-id to the Create edge group breaks the golden in
  both variants.

### C1728 — Unpinned

- Member: The auth form's client-side validation messages — "Email is
- Evidence: Searched tests for 'Please enter a valid email address', 'at least
  6 characters', validateEmail and validatePassword: none. validateEmail and
  validatePassword are still unexported in web-app/auth/index.ts. The one
  'Email is required' match, tests/browser/toasts.test.ts, is the invite
  dialog's toast, not the auth form.
- Notes: Premise holds.

### C1733 — Unpinned

- Member: The exact rejection string "Invalid email or password." (B9)
- Evidence: tests/browser/sign-in.test.ts 'a wrong password stays on auth with
  the inline error' still asserts error.length > 0 only. Searched tests for
  'Invalid email or password': none.
- Notes: Premise holds.

### C1737 — Unpinned

- Member: The Sign Up mode toggle's title, field, and button changes,
- Evidence: Searched tests for toggle-mode, toggle-prompt and 'coming soon':
  none. The only 'Sign Up' assertions, tests/landing-hero.test.ts, are about
  the landing hero, not the auth mode toggle.
- Notes: Premise holds.

### C1740 — Unpinned

- Member: `resolveOrganizationGate(nonEmpty, <a gated page other than
- Evidence: tests/boot-organization-gate.test.ts 'invitations page keeps an
  empty organization list' asserts (empty, dashboard) gives null, (empty,
  invitations) gives empty, and (one, invitations) gives one. No call passes a
  non-empty list with a page other than invitations; no other test calls
  resolveOrganizationGate.
- Notes: Premise holds.

### C1745 — Unpinned

- Member: A header landmark and a main-content region rendering on `da
- Evidence: Searched tests/browser and tests/*.test.ts for header and main
  landmarks (<header, <main, role=banner, role=main): none on the dashboard.
  sidebar.test.ts asserts sidebar width and headings only.
- Notes: Premise holds. TEST-PLAN C1 still marks header and main exploratory.

### C1750 — Partly

- Member: The sidebar's 12 links in the stated order, labeled (C2) — L
- Evidence: tests/nav-items.test.ts 'sidebar links sit under their headings in
  order' assertEquals the full sequence of five headings and twelve
  data-page-link keys from buildSidebarNavItemsHtml.
- Notes: Unpinned: the links' visible labels (the helper reads data-page-link,
  not link text). The member's 'never the order or the full set' is stale:
  both are pinned now.

### C1755 — Partly

- Member: The header's search bar and stats tiles, and the retired gre
- Evidence: tests/header-organization.test.ts 'stat tiles follow the
  organization control' asserts the header-stat-item tiles, a value, the Ideas
  label and header-stat-divider after the organization control; 'one
  organization renders the name as text' asserts no <select> for a
  one-organization member.
- Notes: Unpinned: the search bar (only clicked, in
  flow-stats-pan-zoom.test.ts) and the retired greeting's absence. Stale part:
  the org <select> is no longer retired; for two or more organizations it
  renders by design ('two organizations render the switcher').

### C1760 — Unpinned

- Member: The visual order of the four dashboard surfaces and the pain
- Evidence: tests/browser/dashboard-objectives.test.ts reads spark dots only.
  Layer 1 pins the arc markup: presenter-misc.test.ts 'GaugePresenter derives
  a kebab-case id from the title' (outer and inner arcs) and
  presenter-gauge.test.ts on buildBipolarGaugeSvg. Nothing checks the four
  surfaces' visual order or a painted arc.
- Notes: Premise holds for the Layer 2 claim the member makes.

### C1763 — Unpinned

- Member: Each sidebar link's click actually navigating to its target
- Evidence: Searched tests/browser for clicks on .sidebar-nav-item or
  [data-page-link]: none.
- Notes: Premise holds.

### C1767 — Unpinned

- Member: The sidebar staying fixed while the main content scrolls (C6
- Evidence: Searched tests/browser for a sidebar bounding rect read across a
  scroll, and tests for a sidebar position: fixed or sticky CSS pin: none.
- Notes: Premise holds.

### C1770 — Unpinned

- Member: The mock seed's per-org and global entity and roster counts
- Evidence: Searched mock-data-*.test.ts and
  adapters-dashboard-mock-seed.test.ts for entity and roster counts:
  mock-data-two-organizations.test.ts 'each org owns at least one of every
  org-scoped' asserts >= 1 of each; mock-data-valid.test.ts asserts > 0. No
  bound near 6 ideas, 16 projects, 4 flows, 6 humans or 4 AIs.
- Notes: Premise holds. (mock-data-objectives.test.ts's 16 counts actual-score
  rows, not projects.)

### C1777 — Unpinned

- Member: The six conversational prompt labels on the create form — "G
- Evidence: Searched tests for 'Give your idea a clear title' and 'How would
  you solve this?': none. presenter-idea.test.ts's IdeaCreatePresenter tests
  assert the submit state and the 'New Idea' heading; browser
  idea-create.test.ts fills fields by id.
- Notes: Premise holds.

### C1783 — Unpinned

- Member: The read-mode Problem & Solution card's exact field set and
- Evidence: presenter-idea.test.ts still declines IdeaPresenter.renderShell by
  comment and tests buildCard only. Searched tests for 'Problem & Solution'
  and an idea read-mode em-dash: none.
- Notes: Premise holds.

### C1790 — Partly

- Member: The Edit → editable-inputs toggle and Cancel restoring the o
- Evidence: tests/browser/ideas.test.ts 'an open edit form keeps its idea when
  another card is clicked' clicks #idea-edit-btn, waits for #idea-save-btn,
  and asserts #idea-edit-title holds 'Keep me': Edit gives editable inputs.
- Notes: Unpinned: Cancel restoring the original. 'a repaint that takes the
  focused control leaves focus on the panel' presses #idea-cancel-btn and
  waits for Edit to return, but nothing was typed, so a Cancel that kept edits
  passes. The member's 'driven by nothing' is stale.

### C1794 — Unpinned

- Member: The composed header action-button SET per idea state — Send
- Evidence: Searched tests for the idea action set (#approval-approve-btn with
  a Send Back, idea-save-btn with Cancel) asserted together per state: none at
  Layer 1. Browser tests click #approval-approve-btn and #idea-edit-btn singly
  but never assert the set.
- Notes: Premise holds.

### C1803 — Unpinned

- Member: A `promoted` idea's badge label reading exactly "Promoted",
- Evidence: Searched tests for 'Promoted' as a label and for
  IDEA_STATE_CONFIG: none.
- Notes: Premise holds.

### C1809 — Unpinned

- Member: The convert page's error states (D35) — Layer 1; `web-app/id
- Evidence: Searched tests for the convert page's error states:
  buildErrorState in web-app/ideas/convert.ts has no test caller.
  tests/browser/ideas.test.ts 'an idea whose read fails offers Try Again in
  the panel' is the ideas panel, not convert.
- Notes: Premise holds.

### C1815 — Unpinned

- Member: The "New Idea" button and the create-form Cancel — each a cl
- Evidence: Searched tests/browser for a New Idea click and an idea-create
  Cancel click: none. presenter-idea.test.ts asserts the 'New Idea' heading
  text only.
- Notes: Premise holds.

### C1818 — Partly

- Member: A live drag on any list but projects — the ideas list (D36,
- Evidence: tests/drag-reorder.test.ts 'nextPosition appends one POSITION_GAP
  past the last integer entry' pins the position a new objective takes
  (web-app/organization/index.ts calls nextPosition), the K2 placement at
  Layer 1.
- Notes: Unpinned: a live drag on the ideas list and on an objective row.
  list-reorder.test.ts still drags [data-project-card] only; ideas.test.ts and
  projects.test.ts use the handle's arrow keys, not a drag.

### C1823 — Unpinned

- Member: The org-scoped projects list count landing at its stated low
- Evidence: tests/browser/projects.test.ts asserts no card count;
  tests/browser/list-reorder.test.ts asserts order.length >= 3. Nothing waits
  for and asserts the ~16 lower bound.
- Notes: Premise holds.

### C1827 — Unpinned

- Member: The per-metric absent-placeholder rule — which of Time, Cost
- Evidence: Searched tests for project-metric-grid and per-metric em-dash:
  none. presenter-projects-organization.test.ts 'ProjectDetailPresenter
  renders the absent placeholder for zero-valued cost baseline' still searches
  the whole shell for DISPLAY_ABSENT.
- Notes: Premise holds.

### C1837 — Partly

- Member: The live status-badge click and its active/pressed styling (
- Evidence: tests/browser/projects.test.ts 'a filter that hides the open
  project leaves it open' presses #status-badges [data-state=under_review],
  asserts the approved project leaves the list, presses again, and asserts the
  list comes back.
- Notes: Unpinned: the badge's active or pressed styling.

### C1839 — Partly

- Member: A modified click on a project card's title opening a new tab
- Evidence: tests/presenter-projects-organization.test.ts
  'ProjectPresenter.buildCard links its title to the Projects page naming the
  project' pins the href a modified click follows.
- Notes: Unpinned: the live modified click on a project title. ideas.test.ts
  'a modified click on a card's title is left to the link' covers ideas, not
  projects.

### C1842 — Unpinned

- Member: The open project's dates and progress bar rendering with dat
- Evidence: Searched presenter-project*.test.ts and
  presenter-projects*.test.ts for dates and progress-bar markup on
  ProjectDetailPresenter: fixtures carry start_date, but no assertion reads a
  rendered date or progress bar.
- Notes: Premise holds.

### C1846 — Unpinned

- Member: The absence of a Team card in the project panel (E5) — Layer
- Evidence: Searched project presenter tests for 'Team': none.
- Notes: Premise holds.

### C1849 — Unpinned

- Member: The "Flow creation limited to approved projects only" and "N
- Evidence: Searched tests for 'No flows yet' and 'Flow creation limited':
  none. presenter-projects-organization.test.ts 'ProjectDetailPresenter offers
  a New Flow button for approved projects and a gating message otherwise'
  asserts 'New Flow' and 'Approve to add flows' only.
- Notes: Premise holds.

### C1854 — Unpinned

- Member: The New Flow dialog's fields — Flow Name input, Create / Can
- Evidence: Searched tests/browser for the New Flow dialog and a navigation
  into the designer after Create: none. The only 'New Flow' assertion is the
  presenter button text.
- Notes: Premise holds.

### C1858 — Pinned

- Member: Edit then Cancel restoring the original, unmodified data (E1
- Evidence: tests/browser/projects.test.ts 'Cancel shows what another tab
  saved meanwhile': with 'Half typed' in #project-edit-title, it presses
  #project-cancel-btn and waits until the panel reads the stored name 'Renamed
  Elsewhere'. A Cancel that kept the edit fails it.
- Notes: The stored data it restores was changed by another tab first, but the
  Cancel-discards-the-edit covenant is the same. The member's 'mutating a
  module-level state' rationale for Layer 2 is now met.

### C1863 — Unpinned

- Member: `#project-review-actions` and `#project-lifecycle-actions` c
- Evidence: Searched tests for project-review-actions and
  project-lifecycle-actions: none.
- Notes: Premise holds.

### C1867 — Unpinned

- Member: The drop indicator's appearance and the card following the p
- Evidence: Searched tests for a drop indicator and mid-drag card position on
  lists: none. list-reorder.test.ts asserts only the order before and after.
- Notes: Premise holds.

### C1871 — Pinned

- Member: Which node kind wears which colour, the Archive node's red 3
- Evidence: tests/flow-graph-golden.test.ts 'buildGraphSvg emits the pinned
  designer SVG' compares byte for byte: Create stroke hsl(var(--success)),
  regular hsl(var(--primary)), Archive hsl(var(--error)) stroke-width 3,
  Create and Archive labels centred at x 80 y 38, '0 attributes' subtitles,
  and the cycle edge in hsl(var(--warning)).
- Notes: A colour swap, a border change or a lost subtitle breaks the golden.
  The member's 'asserted nowhere' for WARN is stale.

### C1881 — Pinned

- Member: The cycle edge's rendered `stroke-dasharray` and `url(#flow-
- Evidence: tests/flow-graph-golden.test.ts 'buildGraphSvg emits the pinned
  designer SVG': the golden's two-way cycle edge 'ba' renders
  stroke-dasharray="6 3" and marker-end="url(#flow-arrow-warn)".
- Notes: Pinned in both the locked and unlocked variants.

### C1884 — Partly

- Member: `canShowPort`'s three-way rule and the port's `<title>` copy
- Evidence: tests/flow-graph-golden.test.ts 'buildGraphSvg emits the pinned
  designer SVG': unlocked, the regular nodes carry a port with the full
  <title> copy and the wired Create and Archive nodes carry none; locked,
  flow-graph-golden-locked.svg has no data-connect-port at all.
- Notes: Unpinned: the unwired special node (Create with no outgoing edge)
  showing its port, the third branch of canShowPort.

### C1888 — Unpinned

- Member: A second press that lands on a node centering slid under the
- Evidence: tests/browser/canvas-gestures.test.ts 'a double-click on a second
  node under an open panel keeps the panel on it (F13)' still aims away from
  the visible centre, as the member says. Searched for a browser test aiming
  the second press at a node slid under the first: none.
- Notes: The Layer 1 pointer path is pinned (flow-fsm-scenarios.test.ts '...
  neither selects nor drags it (F13)'), as the member already notes; the focus
  path is not.

### C1905 — Unpinned

- Member: The connect preview's markup — the "New State" ghost card, t
- Evidence: Searched tests for buildConnectPreview, flow-connect-preview
  content, 'New State' and the gesture-render module: none. The golden renders
  kind none, so the preview group is empty.
- Notes: Premise holds.

### C1909 — Unpinned

- Member: Auto Fit's refusal on the zoom BUTTONS (`withZoomedIn` / `wi
- Evidence: Searched tests for the 'Disable Auto-Fit to change the view' toast
  after a zoom button: canvas-pan.test.ts asserts it for Space only.
  flow-designer-presenter.test.ts calls withZoomedIn only with Auto Fit off.
- Notes: Premise holds.

### C1920 — Unpinned

- Member: The pixel-identical position restore across an undo (F34) —
- Evidence: tests/api-flows-get-reassembly.test.ts 'after undo GET ... returns
  the target (undone) graph' deep-equals the graph, but every node sits at 0,0
  in both saves, so a lost position passes. Searched undo tests for moved
  positionX or positionY: none.
- Notes: Premise holds.

### C1923 — Unpinned

- Member: Backspace as a delete chord — `reduceDesignerShortcut` handl
- Evidence: Searched tests for Backspace: only api-documentation.test.ts and
  the browser key table. tests/flows-detail-shortcuts.test.ts has no Backspace
  chord.
- Notes: Premise holds.

### C1929 — Unpinned

- Member: The Delete toolbar button's `disabled` attribute under lock
- Evidence: presenter-misc.test.ts 'buildToolbar disables undo, redo, and
  delete buttons when their actions are unavailable' passes canDelete false
  itself; no test drives FlowDesignerPresenter #canDelete under lock. Searched
  for prop-node-attribute-picker with disabled: the only match,
  presenter-misc.test.ts, asserts it is present and filtered, unlocked.
- Notes: Premise holds.

### C1935 — Partly

- Member: The canvas itself changing after each Undo, as distinct from
- Evidence: tests/browser/canvas-gestures.test.ts 'plain port-drag on an
  auto-layout flow adds a node and Undo restores (F37b)' clicks
  [data-action=undo] and waits for the canvas's node count to return.
- Notes: Unpinned: the canvas reverting after each of several Undos (the F45
  rename walk) and after leaving and reopening the designer (F46).

### C1938 — Unpinned

- Member: Pan mode surviving a second drag in one session (F49) — Laye
- Evidence: tests/browser/canvas-pan.test.ts 'Space toggles pan mode and a
  drag pans the viewBox' drags once, then toggles pan off. Searched for a
  second pan drag in one session: none.
- Notes: Premise holds.

### C1940 — Unpinned

- Member: The `if (ke.repeat) return` auto-repeat guard (F50) — Layer
- Evidence: Searched tests for ke.repeat, repeat: true and F50: none.
- Notes: Premise holds.

### C1943 — Unpinned

- Member: The node panel's members fieldset — the alphabetical orderin
- Evidence: Searched tests for the Members legend and member ordering in
  buildNodePanel: presenter-misc.test.ts 'buildNodePanel for a regular node
  lists the member checkboxes grouped Humans / AIs' uses one human and one AI,
  so order is untested, and reads no <legend>.
- Notes: Premise holds.

### C1947 — Unpinned

- Member: The Create and Archive panels' shape — no `#prop-node-member
- Evidence: presenter-misc.test.ts 'buildNodePanel renders the start node with
  its display label, not its stored name' asserts no 'State Properties';
  'buildNodePanel renders the complete node as Archive' asserts the label.
  Neither asserts the absence of prop-node-members or
  prop-node-attribute-picker.
- Notes: Premise holds.

### C1952 — Pinned

- Member: The rendered hazard badge — `<g class="flow-node-danger">` /
- Evidence: tests/flow-graph-golden.test.ts 'buildGraphSvg emits the pinned
  designer SVG': assertStrictEquals of buildGraphSvg output against
  tests/fixtures/flow-graph-golden-{unlocked,locked}.svg, which hold <g
  class="flow-node-warning"> with <title>Single member assigned (no
  backup)</title> and <g class="flow-node-danger"> with <title>Members
  required</title>.
- Notes: The byte-for-byte golden test now pins the rendered badge and its
  title copy, not only the predicate. The member's premise ("only the
  predicate is pinned") no longer holds.

### C1956 — Pinned

- Member: The Workbox page's title, subtitle, and tab shell text (WB1)
- Evidence: tests/presenter-workbox-inbox.test.ts 'workbox index.html holds
  the pills, the lists, and the box, no subtitle': it asserts the page
  includes Workbox, the pills group with aria-label "Filter work orders", the
  order pills, lists, box, and the absence of 'Your work order inbox',
  'workbox-tabs', 'tab-archive', 'Active</', 'Archive</'. Also
  tests/presenter-workbox-pills.test.ts and
  tests/browser/workbox-transition.test.ts 'the workbox shows the pills and
  the claimed list above the available list'.
- Notes: The premise has moved: WB1 now says no subtitle and no tab shell, and
  the test pins those absences. The title check is a loose
  includes('Workbox').

### C1959 — Pinned

- Member: `emptyStateFor`'s rendered copy (WB2) — Layer 1; it is unexp
- Evidence: tests/presenter-workbox-inbox.test.ts 'available empty copy is No
  work orders available to me', 'claimed empty copy is No work orders claimed
  by me', 'archived-by-me empty copy is No work orders archived by me', 'each
  list keeps its heading when empty'.
- Notes: emptyStateFor no longer exists anywhere in web-app or tests. The copy
  moved into the exported presenter in web-app/app/presenters/workbox-inbox.ts
  and is pinned there.

### C1961 — Unpinned

- Member: The seeded completed-work-order count, 129 of the 145 across
- Evidence: I searched tests for 129 and for completed counts in
  mock-data-lead-to-close, drift-work-orders, mock-data-pairs, and
  mock-data-objectives. The 145 total is pinned
  (tests/drift-work-orders.test.ts derived.length 145;
  tests/mock-data-pairs.test.ts new Set(ids).size 145). 'Lead-to-Close
  work-order count lies in [MIN, MAX]' asserts only a range of
  completed+incomplete.
- Notes: TEST-PLAN.md no longer contains 129 anywhere, and WB3 is now the
  Archived by Me pill case. The member's covenant has no TEST-PLAN case left
  behind it.

### C1968 — Unpinned

- Member: The NOT READY row — its subtitle copy and `aria-disabled` (L
- Evidence: I searched tests for 'needs attention'/'need attention' (only
  presenter-flow-panel's 'states need attention', a different surface), for
  aria-disabled, and for the data-flow-id guard. The copy lives only in
  web-app/workbox/index.ts (lines 872-873).
- Notes: TEST-PLAN WB4 and WB4a still mark both exploratory.

### C1973 — Unpinned

- Member: The relative-timestamp formatting, a newly created work orde
- Evidence: I searched tests for 'ago'/'just now' (no hits), and for
  ArrowLeft/ArrowRight in workbox tests (none).
  tests/browser/workbox-box.test.ts 'the History tab keeps typed values and
  stays through rows' clicks the tabs but asserts no timestamp, no new-order
  tab, and no keys.
- Notes: No Left/Right key handler exists under web-app/workbox at all (the
  only key handler is the search box's Escape), so the key part may describe
  absent behaviour. #relativeTime in workbox-detail.ts is private and
  untested.

### C1976 — Pinned

- Member: The message plane's append-only invariant — no app code path
- Evidence: Postgres suite (bin/test-postgres runs it): tests/pg-fence.test.ts
  'oracle: api reads the twelve, nothing more' runs UPDATE fa_message_pairs,
  DELETE FROM fa_message_pairs, TRUNCATE, and SELECT ... FOR UPDATE as the
  fa_api login and asserts each is refused with 42501.
- Notes: The product connects as fa_api, so the database refuses any mutation
  of a stored pair. The memory backend has no such refusal test.

### C1981 — Unpinned

- Member: Workbox data surviving a page navigation (WB17) — Layer 2
- Evidence: I searched tests/browser for history.back, goBack, and back
  navigation (only api-documentation uses one). 'loading the page with an id
  opens that work order' pins the ?id= reopen, not data persisting across
  Back.
- Notes: TEST-PLAN WB17 still marks persistence exploratory.

### C1983 — Partly

- Member: The second tab's rendered read-only, already-claimed view (W
- Evidence: tests/browser/workbox-box.test.ts 'a claim another member took
  leaves no button' asserts the 'Failed to claim work order' toast, the box
  reading 'Claimed by <holder>', #work-order-claim-btn absent, and the row
  leaving the lists.
- Notes: Pinned: the already-claimed view (holder named, no button). Not
  pinned: that the form inputs or transition are read-only (disabled) under
  another member's claim. TEST-PLAN WB18 no longer names read-only.

### C1985 — Unpinned

- Member: The client-side 412 recovery in the workbox's work order box
- Evidence: I searched tests for conflictNotice, 'changed underneath', and
  INSTANCE_CONFLICT_NOTICE. tests/presenter-workbox-detail.test.ts declares
  conflictNotice in its fixture helper but no test passes a value or asserts
  it. No browser test exercises the re-GET, notice, toast, or no-retry.
- Notes: Only the server 412 is pinned (api-work-order-transition-instance).

### C1992 — Unpinned

- Member: AI-only-member and zero-member node visibility in the inbox
- Evidence: I read partitionInboxItems
  (web-app/app/presenters/workbox-inbox.ts) and tests/workbox-inbox.test.ts
  fixtures. The only node with members lists the viewer (DEMO). No fixture
  places a work order on a zero-member or AI-only node.
- Notes: The premise has shifted: partitionInboxItems reads no node memberIds
  at all, and TEST-PLAN WB20 now says available is 'any node'. The covenant
  holds by construction, and no test pins it.

### C1995 — Unpinned

- Member: Archive-tab visibility being independent of which members th
- Evidence: tests/workbox-inbox.test.ts 'this member's archive transition is
  archived-by-me' and 'another member's archive is omitted' key on the
  transition's member. The archive node has memberIds [] in every fixture, so
  nothing varies the node's members.
- Notes: The premise has shifted: archivedByMe is decided by
  wo.transition.memberId alone. There is no Archive tab now, only the Archived
  by Me pill.

### C1998 — Unpinned

- Member: The stats page shell's absences — no left toolbar, no slide-
- Evidence: tests/presenter-flow-stats.test.ts 'buildShell contains required
  structural elements' asserts presence only. 'emits an svg with role=img and
  no editor affordances' asserts no role=button, tabindex, data-connect-port,
  aria-current, or animate in the SVG, but not toolbar, props panel, or
  marquee. I searched tests for marquee, toolbar, props-panel, and cursor in
  stats tests: no hits.
- Notes: TEST-PLAN FS1 still marks these exploratory.

### C2004 — Unpinned

- Member: The live Stats-button and back-button navigation and the pre
- Evidence: I searched tests/browser for #flow-stats-back clicks and
  projectId. flow-stats.test.ts only locates the back button by rect.
  tests/browser/flows.test.ts 'the panel's Statistics button opens the flow's
  statistics' pins the flows-index panel button, not flows/detail's Stats
  button or the back handler.
- Notes: The back handler with projectId is still inline in
  web-app/flows/stats.ts.

### C2007 — Unpinned

- Member: The painted border and tint ramp — yellow/red hot, cool teal
- Evidence: tests/browser/flow-stats-paint.test.ts 'node text holds 4.5:1
  across the ramp' reads computed fills only to check text contrast and a 2px
  stroke. No test asserts a hue, and no test covers the Create or Archive
  borders. I searched tests for heat-t, --heat, and heat colours.
- Notes: No further note.

### C2011 — Unpinned

- Member: The mouse-out wiring that hides the stat card (Layer 2, inli
- Evidence: tests/browser/flow-stats.test.ts 'a hovered stats node keeps its
  card open' asserts the card shows and stays. No test moves the pointer out
  and expects it hidden ('a drag pans and does not pin' hides it during a pan,
  a different path). buildCard tests in tests/presenter-flow-stats.test.ts
  assert no absence of input or a Save button.
- Notes: No further note.

### C2015 — Unpinned

- Member: Review's card subtitle naming its two seeded reviewers (FS4)
- Evidence: I searched tests for assignmentLabel. Only hand-built fixtures
  exist (presenter-flow-stats 'Sarah Chen, Mike OBrien'; flow-stats-aggregate
  'Alex, Bea, Cy'). tests/mock-data-stats-window.test.ts asserts only
  completed work inside the window.
- Notes: No further note.

### C2020 — Partly

- Member: The live click-to-pin, click-to-unpin, and re-pin transition
- Evidence: tests/browser/flow-stats-pan-zoom.test.ts 'a pinned card follows
  its node': it presses and releases on a node, hovers away, and asserts the
  card stays shown, then shown again after a pan.
- Notes: Pinned: click-to-pin. Not pinned: click on empty canvas unpinning,
  and clicking another node re-pinning to it.

### C2024 — Unpinned

- Member: Data Capture's two seeded members with an outgoing edge — th
- Evidence: I searched tests for 'Data Capture'.
  tests/workbox-step-times.test.ts finds the seeded step by name but asserts
  nothing about its memberIds. tests/mock-data-flow-relations.test.ts compares
  derived graphs to authored ones, not member counts.
- Notes: No further note.

### C2034 — Partly

- Member: The live click advancing the stepper, the lit path's normal
- Evidence: tests/browser/flow-stats.test.ts 'the bar's hover text follows the
  selected path' clicks [data-stepper="next"], waits for the label 'Path 2
  of', and asserts the title changed.
- Notes: Pinned: the live click advancing the stepper. Not pinned: the lit
  path's painted paint and the dimmed ~30% opacity (the presenter test pins
  only the data-dim and data-on-path attributes).

### C2037 — Unpinned

- Member: The painted contrast of the hover card's text (FS8) — Layer
- Evidence: tests/browser/flow-stats-paint.test.ts holds one test, and it
  covers node text on the tints only. No test reads the card's computed
  colours.
- Notes: No further note.

### C2040 — Unpinned

- Member: The redirect to `flows/index.html` when `flowId` is absent (
- Evidence: I searched tests for flows/stats with no flowId and for a
  redirect. tests/flow-stats-subscribe.test.ts calls init({ flowId }) with an
  id. currentlyHere is asserted only in flow-stats-aggregate on its own
  fixture, never against Workbox counts.
- Notes: No further note.

### C2045 — Unpinned

- Member: The Organization stat grid's "Next Billing" cell, and the Pr
- Evidence: tests/presenter-projects-organization.test.ts
  'OrganizationPresenter.buildPage renders overview stats and usage bars...'
  asserts /Projects/ and /Ideas/ unscoped, plus Active People and a 12 / 50
  bar. 'Next Billing' appears in no test (it is in
  web-app/app/presenters/organization.ts:164).
- Notes: No further note.

### C2051 — Unpinned

- Member: The Organization edit form's prefill — the two inputs carryi
- Evidence: 'OrganizationEditPresenter.buildPage renders editable name/domain
  inputs and Save/Cancel actions' asserts data-org-field="name" and "domain"
  exist and makes no value= assertion. No browser test reads data-org-field.
- Notes: No further note.

### C2058 — Partly

- Member: The sidebar member chip's click-to-profile navigation (G12)
- Evidence: tests/sidebar-member.test.ts 'the identity chip opens
  identity-detail' asserts sidebarMemberNavigation returns ['identity-detail',
  { identityId }]. 'the chip no longer opens member-detail' scans the source.
- Notes: Pinned: the destination. Not pinned: the live click
  (mutateSidebarMember's listener calling navigateTo). No browser test clicks
  .sidebar-member. The member's claim that sidebar-member.ts carries no test
  is stale.

### C2062 — Partly

- Member: The search match-fields — humans on name, email, title, or d
- Evidence: tests/api-memberships-query.test.ts: 'matches a human by a typo in
  the name', 'matches a human by email', 'a member cannot match a profile
  title; an admin can' (title 'lighthouse keeper' and department 'maritime'
  for an organization admin), 'matches an AI by description'.
- Notes: Search is now the server members QUERY, not
  HumanMember.matchesSearch. Pinned: human name, email, title, and department,
  and AI description. Not pinned: AI name, skill focus, and model id. The
  member's 'NOT provider or model' contradicts TEST-PLAN G13, which now says
  AIs match on model id.

### C2067 — Unpinned

- Member: The AI dialog's "Model is required" toast-then-no-POST gate
- Evidence: I searched tests for 'Model is required' (no hits) and
  submitAIForm (no hits). tests/browser/member-create.test.ts covers human and
  service creation only.
- Notes: No further note.

### C2070 — Pinned

- Member: A Model-field edit persisting (G24b) — Layer 1; `aiDraft()`
- Evidence: tests/api-ai-agents.test.ts 'an AI PUT rewrites the four fields;
  GET returns them' seats the agent with the second provider model (asserting
  it differs from the first), PUTs agentFields with firstProviderModel, and
  asserts written.model === body.model and the GET equals the written body.
- Notes: Pinned at the API layer, not through the client verb putAIMember.
  'putAIMember updates the agent document' still never changes the model.

### C2074 — Unpinned

- Member: An event's `jti`, `parentJti`, `action`, and `at` reaching t
- Evidence: I searched tests for getTokenChainsFor. Only
  tests/adapters-identity-roster.test.ts calls it, and only to assert a 403
  for a membership-less identity. No test asserts a successful mapping. The
  presenter tests hand-build TokenEvent fixtures.
- Notes: The adapter test TEST-PLAN G25 cites ('getTokenChainsFor groups one
  identity's tokens') no longer exists in tests/.

### C2081 — Unpinned

- Member: The Remove PII button absent for a service (G45) — Layer 1;
- Evidence: tests/presenter-identity-detail.test.ts: the service fixtures
  ('named service detail shows its name and Service badge...', 'nameless
  service detail redacts...') assert no Credentials and no Personal
  Information, but none asserts data-identity-action="remove" or Remove PII
  absent.
- Notes: No further note.

### C2086 — Partly

- Member: The sent invitation row's "Invited {date}" sub-line (`buildS
- Evidence: tests/presenter-invitation-list.test.ts 'a sent invitation shows
  the invitee name and email' asserts /Invited Jan 1, 2026/ and /expires in
  \d+ days/ on a pending sent row.
- Notes: Pinned: the Invited sub-line. Not pinned: the pending sent row's own
  state badge. The sent filter chips also render Pending, so an unscoped match
  would not tell the row badge from a chip.

### C2092 — Unpinned

- Member: The not-found page's rendered message and link (H2) — Layer
- Evidence: I searched tests for not-found. tests/fusion-angle-display.test.ts
  checks the file says Fusion Angle. tests/http-server.test.ts 'the not-found
  page names the build' checks the build sha. Neither checks the message or
  link. No browser test navigates to an unknown route.
- Notes: No further note.

### C2094 — Partly

- Member: `initState` hydrating a VALID stored `fusion-angle:sidebar-c
- Evidence: tests/browser/projects.test.ts 'beside the list and the collapsed
  sidebar at 1072 wide, a narrow panel stacks its parts' (via openPanelAt)
  collapses the sidebar, does a fresh load, and asserts sidebar-collapsed is
  true. tests/state-init.test.ts tests only the corrupt value.
- Notes: Pinned: a valid stored value surviving a page load, through
  web-app/app/sidebar-restore.ts and the shared reader. Not pinned:
  initState's own hydration of isSidebarCollapsed, and the storage-event
  listener in initListeners (I28).

### C2100 — Unpinned

- Member: `.mobile-header` going hidden again after the viewport is re
- Evidence: tests/browser/viewport.test.ts 'below 768px the drawer replaces
  the desktop sidebar' still re-checks only #desktop-sidebar after
  setViewport(1280, 800). I searched tests for .mobile-header: other hits
  measure it at phone width only.
- Notes: No further note.

### C2104 — Unpinned

- Member: The whole mobile drawer — hamburger open, backdrop and nav-l
- Evidence: I searched tests for initMobileDrawer, #mobile-sheet, and
  #mobile-sidebar-open. They appear only in tests/test-plan-apple-menu.test.ts
  (a TEST-PLAN text check) and in static placement checks.
- Notes: No further note.

### C2110 — Partly

- Member: The command palette's Cmd+K / Ctrl+K binding, Escape close,
- Evidence: tests/browser/command-palette-search.test.ts: openPalette
  dispatches Ctrl+K and waits for listbox items (every test fails if it does
  not open). 'closing before the pause sends no QUERY' closes it with Ctrl+K
  again.
- Notes: Pinned: Ctrl+K open and toggle-close. Not pinned: Cmd+K (metaKey),
  Escape close, and the arrow-key and Enter navigation.

### C2115 — Partly

- Member: The toast's top-center position and its ~6-second auto-dismi
- Evidence: tests/toast-pause.test.ts 'a toast pauses its auto-dismiss under
  the pointer and resumes with the remainder on leave' uses FakeTime: 4000 ms,
  pause, then not closing at +1999 ms and closing at +2000 ms. That pins a
  6000 ms dismiss.
- Notes: Pinned: the ~6-second auto-dismiss, at Layer 1. Not pinned: the
  top-center computed position.

### C2118 — Unpinned

- Member: The newest-on-top `prepend` order and the specifically OLDES
- Evidence: tests/browser/toasts.test.ts 'the stack caps at five toasts'
  raises identical 'Email is required' toasts and asserts only count 5. I
  searched tests for prepend, oldest, and newest-toast order.
- Notes: No further note.

### C2123 — Unpinned

- Member: The skip link's tab order and its focus destination on Enter
- Evidence: I searched tests for main-content, skip-link, and <main. No hits.
- Notes: No further note.

### C2127 — Unpinned

- Member: The wildcard `::view-transition-group(*)` and `::view-transi
- Evidence: tests/base-css-motion.test.ts checks only
  ::view-transition-old(page-content), ::view-transition-new(page-content),
  and animation: none. I searched tests for view-transition-group: no hits.
  tests/browser/reduced-motion.test.ts clamps transition-duration, a different
  mechanism.
- Notes: No further note.

### C2132 — Unpinned

- Member: The objectives presenter's render ORDER — the active list in
- Evidence: tests/presenter-organization-objectives.test.ts 'renders active
  section with each active objective' and 'renders archived section under
  active' still use unscoped html.includes(...) and never compare positions.
- Notes: No further note.

### C2138 — Unpinned

- Member: `postObjectiveRevision`, the rename write (K3) — Layer 1; no
- Evidence: I searched tests for postObjectiveRevision: no hits. It is called
  only from web-app/organization/index.ts.
- Notes: No further note.

### C2140 — Unpinned

- Member: Reactivation returning an objective to the active list as a
- Evidence: tests/adapters-objectives.test.ts 'getObjectiveLifecycleEvents
  streams dated transitions oldest-first' and 'a reactivation on the archival
  answer lands' assert lifecycle event kinds and If-Match tags. Neither reads
  the active list or archived ids after reactivation.
- Notes: No further note.

### C2144 — Unpinned

- Member: The `sent_back` branch of baseline-slider editability (K9) —
- Evidence: tests/presenter-project-objectives.test.ts builds
  ProjectObjectivesPresenter only for under_review, approved, declined, and
  archived. No test passes sent_back.
- Notes: 'baseline sliders enabled while under_review' is itself loose: its
  regex /class="baseline-slider"\s*disabled/ cannot see a disabled attribute
  that follows other attributes.

### C2147 — Partly

- Member: The project action bar's per-state button set — Decline and
- Evidence: tests/presenter-project-action-bar.test.ts 'lifecycle actions
  empty on under_review' asserts buildLifecycleActions is empty there, so View
  history is absent at under_review.
- Notes: Not pinned: Decline and Send back on sent_back (that test asserts
  only no Score and Approve present). Not pinned: View history present on
  approved or archived (data-action="view-history" appears in no test). Not
  pinned: no Score at under_review (the Score absence is asserted only for
  submitted and sent_back).

### C2157 — Partly

- Member: Dirty-tracking resetting after Save and staying reset across
- Evidence: tests/browser/projects.test.ts 'scores saved in the panel repaint
  it in place': Save starts disabled, is enabled after typing -44 into an
  actual slider, and is disabled again after Save with the slider reading -44.
- Notes: Pinned: the Save button disabling again after a save (actual sliders
  on an approved project). Not pinned: that a re-render happened. The wait
  cannot tell a repaint from the typed value staying in the input.

### C2160 — Partly

- Member: The no-payload-save guard — an unmoved slider never calls `p
- Evidence: tests/browser/projects.test.ts 'scores saved in the panel repaint
  it in place' asserts Save is disabled before any slider moves.
- Notes: Pinned: the disabled Save with nothing moved (actual sliders). Not
  pinned: that no baseline-score write happens. postProjectBaselineScoring is
  never called with an empty payload, and the baseline (under_review) path is
  not driven.

### C2162 — Unpinned

- Member: The actual slider's own `value` attribute pre-filling with t
- Evidence: 'shows latest actual with sign' in
  tests/presenter-project-objectives.test.ts still searches the whole blob for
  −10 or -10. The browser slider value check after save cannot tell pre-fill
  from the typed value.
- Notes: No further note.

### C2168 — Unpinned

- Member: The absent visible text label on the column header (K24) —
- Evidence: tests/presenter-projects-list-column.test.ts asserts column
  values, sort order, and the sort chip label. No test asserts the header's
  text.
- Notes: No further note.

### C2170 — Unpinned

- Member: Green-for-positive and red-for-negative on the gauge (K28) —
- Evidence: tests/presenter-misc.test.ts 'GaugePresenter bipolar declares the
  red-amber-green tri-gradient stops' still matches the warning, error, and
  success stop-colours anywhere in one render of both halves. No test scopes a
  colour to a side's own linearGradient.
- Notes: No further note.

### C2176 — Unpinned

- Member: The always-present muted `gauge-arc-track` at every value, i
- Evidence: I searched tests for gauge-arc-track: no hits. 'GaugePresenter
  bipolar at zero/undefined renders no fill...' assert fill paths absent, not
  the track present.
- Notes: TEST-PLAN K28 now describes two concentric Baseline and Actual arcs,
  so the member's 'actual tick' wording is stale.

### C2181 — Unpinned

- Member: The production temporal-name resolver (K7, K30) — an inline,
- Evidence: The resolver is still an inline closure in
  web-app/projects/project-panel.ts (around line 904).
  tests/presenter-project-score-history.test.ts defines its own resolver and
  passes it in.
- Notes: No further note.

### C2186 — Partly

- Member: `RecordListPresenter` and `RecordPresenter` (`web-app/app/pr
- Evidence: tests/browser/records.test.ts 'a record is archived from the
  panel' asserts the 'Record archived' toast. 'the records page opens the
  first record beside the list' asserts Customer Profile is the first record,
  open with aria-current.
- Notes: Still no test imports record-list.ts. Not pinned: the sidebar Records
  entry and its click, Project Brief hidden, the list card reading Archived,
  the Archived chip beside Active, chips without counts, and the chip toggle
  hiding the card.

### C2196 — Partly

- Member: The whole record edit-mode form — name and description input
- Evidence: tests/browser/records.test.ts 'an open record form keeps its
  record' asserts #record-edit-name holds Customer Profile. 'after switching
  records one press adds one attribute' asserts one more
  .record-attribute-edit-row. 'saving in the panel renames the card'. The
  constraint picker kinds are pinned in tests/presenter-record-detail.test.ts.
- Notes: Pinned: the name input, add attribute, and the picker kinds. Not
  pinned: the description input, the type picker, the options textarea, the
  constraint editor, remove attribute, and the absent drag handle.
  recordDraftFromView and formatConstraint still have no test.

### C2206 — Unpinned

- Member: Returning to read mode after Save, and the rendered constrai
- Evidence: tests/records-detail-reduce.test.ts still holds only the two
  delete-target tests. 'saving in the panel renames the card' waits for the
  toast and the panel h2 name but never asserts the edit form closed. No test
  reads a constraint summary.
- Notes: No further note.

### C2211 — Unpinned

- Member: The toast-stack cap and the re-entrant-save guard for Record
- Evidence: I searched tests/browser/records.test.ts for toast counts, double
  presses, and in-flight saves. Its only press-count test is about adding
  attributes.
- Notes: TEST-PLAN R10a still marks both exploratory.

### C2215 — Unpinned

- Member: The flow header's painted "Record: Customer Profile" dropdow
- Evidence: I searched tests for flow-binding (the #flow-binding-select in
  web-app/flows/detail.ts): no hits. tests/presenter-misc.test.ts
  'bindableRecords drops archived records...' pins the option list, not the
  painted selection.
- Notes: Neighbouring: tests/browser/flows.test.ts 'the panel names the record
  its flow is bound to' pins the flows-index panel text 'Record: Customer
  Profile' (for Lead-to-Close), not the designer header dropdown.

### C2217 — Unpinned

- Member: The work order box's empty-required pre-check and its toast
- Evidence: I searched tests for 'Please fill all required' and
  hasEmptyRequiredAttribute: no hits. The function is still unexported
  (web-app/workbox/work-order-box.ts:768).
- Notes: No further note.

### C2222 — Unpinned

- Member: A radio-option submit recording the chosen value through a t
- Evidence: I searched tests for radio. The hits are presenter rendering,
  validators, and instance-value-validation 'radio value outside options
  fails...'. tests/adapters-record-transitions.test.ts has no radio case.
- Notes: No further note.

### C2229 — Unpinned

- Member: `instanceListItems` (`web-app/app/presenters/record-detail.t
- Evidence: I searched tests for instanceListItems: no hits.
- Notes: No further note.

### C2235 — Unpinned

- Member: The exact conflict-notice text (R17, R19) — Layer 1, importi
- Evidence: tests/presenter-record-instances.test.ts 'edit form surfaces 412
  conflict notice' builds its own literal, passes it in as conflictNotice, and
  asserts the output contains it. INSTANCE_CONFLICT_NOTICE is imported by no
  test.
- Notes: Changing the constant in record-detail.ts leaves the suite green.

### C2239 — Unpinned

- Member: `./bin/deploy`'s termination trap — a signal stopping the li
- Evidence: tests/deploy-cli.test.ts 'deploy INT TERM traps exit the park' and
  tests/deploy-render-cli.test.ts 'deploy --render traps INT and TERM' match
  trap lines in the source text. No test sends a signal to ./bin/deploy (the
  signal-sending tests are develop-cli and pg-boot).
- Notes: No further note.

### C2246 — Unpinned

- Member: The `Secure` cookie attribute (SV3) — Layer 1, one `assert.m
- Evidence: I searched tests for Secure: no hits.
  tests/api-authentication-token.test.ts 'token JSON has no refresh_token;
  Set-Cookie is HttpOnly' and
  tests/api-identity-token-revocations-self.test.ts assert HttpOnly, Path, and
  SameSite=Strict only.
- Notes: 'Secure' is set in refreshCookieAttributes (api/authentication.ts).

### C2250 — Partly

- Member: `localStorage` holding neither `fusion-angle:authorization`
- Evidence: tests/adapters-session-credentials.test.ts 'cookie-session stores
  access in memory, not localStorage' and 'cookie-session put does not write
  refresh_token' assert localStorage.getItem('fusion-angle:authorization') is
  null after putSessionCredentials in cookie mode.
- Notes: Pinned at Layer 1, on the client adapter. Not pinned: a live sign-in
  reading localStorage (no browser test reads either key), and a bare
  refresh_token key.

### C2254 — Pinned

- Member: `bootAuthGate`'s cookie-session branch (`cookieRefreshAndIns
- Evidence: tests/browser/two-jars.test.ts 'two contexts hold two identities
  on one origin': after a real form sign-in (the page client sets
  setCookieSession(true) in web-app/app/server-core.ts), A navigates to
  dashboard again, and the test asserts a.ready('dashboard') and the chip
  'Tony Stark'. A bounce to auth would fail it.
- Notes: It uses a fresh navigation, not Page.reload, but a new document runs
  the same boot path. Every withAdminPage navigation after sign-in exercises
  this branch.

### C2259 — Unpinned

- Member: The pre-navigation staleness itself (SV10) — Layer 2, a thir
- Evidence: tests/browser/two-jars.test.ts holds three tests: identities,
  shared-cookie sign-out, and sign-out in a view transition. The first creates
  an idea through the API and then navigates B to see it. Nothing asserts B's
  DOM unchanged before B navigates, and no stays() is used there.
- Notes: No further note.

