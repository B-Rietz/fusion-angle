# TEST-PLAN mitigation — I

- Section: I
- Cases: D16, G36; console observation on
  organization switches, walk of `2b31729b2`
- Pin:
  tests/browser/organization-in-page-url.test.ts
  'an organization switch from the header surfaces
  no fault';
  tests/browser/organization-in-page-url.test.ts
  'a switch made while the page is hidden surfaces
  no fault'
- Expected: an organization switch surfaces no
  fault on the way to the Dashboard: no toast
  naming a skipped view transition, and no uncaught
  exception in any document.
- Observed: in the walk, D16 logged five uncaught
  "InvalidStateError: Transition was aborted
  because of invalid state. ViewTransition opt-in
  disabled" exceptions across two switches, to
  Wayne by the header's select and back to Stark,
  each landing on the Dashboard. G36 logged none
  across two switches on a visible tab.
  At Layer 2 the fault is on a visible page. A
  switch made in the header's organization switcher
  raised one uncaught rejection in the `/` document:
  "InvalidStateError: Transition was aborted because
  of invalid state. ViewTransition opt-in disabled".
  No toast showed. The same switch on a hidden page
  raised nothing. The "switch organization" offer
  button reloads the page and raised nothing, hidden
  or visible. The cause the pin demonstrates
  accounts for one exception per move into `/`, so
  three of D16's five are unexplained.
- Suspected layer: UI
- Reproduced by:
  tests/browser/organization-in-page-url.test.ts
  'an organization switch from the header surfaces
  no fault' red at 2b8c6a875
