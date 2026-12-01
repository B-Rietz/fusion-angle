# AWS hosting and compliance

Branch `aws-hosting-compliance`. A proposal for the
operator and Tom; nothing here is built.

## Intent

Fusion Angle and its onboarding voice assistant run
where a strict buyer's security team, and a publicly
traded buyer's financial auditors, can say yes. That
means one AWS home in US regions, AI models called
inside that home, controls an auditor can test, and
independent audit reports to prove it.

Production runs on Render today. This spec proposes the
production home that replaces it once buyers need audit
reports, and the rules that apply from the first day.

## Recommendation

Run production for the Fusion Angle app and the
onboarding assistant in AWS, US regions only. Call both
Claude and Grok through Amazon Bedrock, not through the
providers' public APIs. Build change control, access
control and audit logging in from the start, and run
SOC 2 and SOC 1 audits together.

The assistant's realtime voice may need xAI directly.
If so, use an xAI enterprise agreement with zero data
retention and the US endpoint, and keep voice out of
every financial process.

## Why AWS and Bedrock

- Bedrock hosts both model families: Anthropic's Claude
  and xAI's Grok (4.3, 4.6 and 4.7), behind one API, one
  set of access controls and one audit trail. Use the US
  inference profiles (for example `us.xai.grok-4.7` and
  the matching `us.anthropic.` Claude profile), which
  keep processing in US regions. Never the `global`
  profiles, which can route outside the US.
- AWS lists Bedrock in scope for its SOC 1, SOC 2 and
  SOC 3 reports, and as HIPAA eligible under the AWS
  business associate agreement. Bedrock Marketplace is
  excluded, so use standard Bedrock models only.
- AWS states that model providers do not get access to
  the data sent to Bedrock. The models stay inside the
  audit boundary: a customer's auditors read AWS's
  reports instead of vetting each model provider.

## Building blocks

| Need | AWS service | Use |
|---|---|---|
| Environments | Organizations, Control Tower | Separate production, development, security and log-archive accounts |
| Sign-in | IAM Identity Center | Named people, hardware security keys, short-lived role sessions, no long-lived keys |
| Keys | KMS | Customer-managed keys; one data key per tenant, wrapped by KMS; deleting it makes that tenant's data unreadable |
| Database | RDS or Aurora PostgreSQL | KMS-encrypted, private subnets, automated backups with restore tests |
| Files | S3 | KMS-encrypted, public access blocked, lifecycle rules that enforce retention |
| Models | Bedrock (Claude, Grok) | A private VPC endpoint; invocation logging to a locked bucket |
| Audit log | CloudTrail, S3 Object Lock | Organization trail with log file validation, in the log-archive account |
| Monitoring | GuardDuty, Security Hub, Config | Threat detection, drift checks, auditor evidence |
| Secrets | Secrets Manager | Provider and service keys, rotated |
| Deploys | GitHub Actions with OIDC | Pull request, required approval, tests, then a separate deploy role |
| Reports | AWS Artifact | AWS's SOC reports and the business associate agreement |

The database stays PostgreSQL, so `./bin/deploy` gains
an AWS target beside `--render`; the app itself does not
change shape.

## Relation to the roadmap

TODO.md already plans much of this for Render. On AWS:

- Item 6 (Operable): the restore drill runs against RDS
  snapshots; the `fa_archiver` backup lands in a
  separate account's S3 bucket; private subnets and
  security groups replace the emptied `ipAllowList`;
  separate accounts give cross-environment blocking.
- Item 13 (two processes): two app tasks behind a load
  balancer, and a Multi-AZ database.
- Item 0f (database-level isolation), since shipped as
  the ledger fence: unchanged, and per-tenant KMS data
  keys add a second boundary.

No repository document sets security or compliance
requirements today. This spec is the first.

## Which model does what

One model layer in the code, over Bedrock. Each AI step
names its model and pinned version; every call is
logged; moving a step to another model is a change
under change control. Proposed split:

- Grok: the assistant's live conversation and voice.
- Claude: reading documents, checking them against
  rules, writing summaries and draft flows.

## What a strict buyer checks

- Where data lives: a named provider and country, in
  writing.
- Encryption at rest and in transit, with keys the
  vendor controls and can revoke per tenant.
- Who can open data: named people, approved, reviewed
  quarterly, removed on exit. At most two production
  roles; no standing access; every access logged. No AI
  agent reads production tenant data.
- AI providers: no training on tenant data, limited or
  zero retention, a security report.
- Retention and deletion: conversation transcripts on a
  short schedule (for example 90 days); financial
  records on the tenant's schedule (often 7 years);
  deletion within 30 days of a request.
- Paperwork: a security overview, a data processing
  agreement, a subprocessor list (AWS; xAI only if voice
  goes direct), a penetration test, an incident plan.
- Independent audit: SOC 2 Type II, and SOC 1 Type II
  once Fusion Angle touches financial reporting.
- Sector rules a pilot may bring: FERPA for student
  records, HIPAA for health data. Each needs its own
  agreement.

## What SOX adds

SOX concerns a public company's internal control over
financial reporting. Its auditors test Fusion Angle
wherever a flow touches money: vendor onboarding that
feeds payables, invoicing, approvals.

A SOC 1 Type II report is what those auditors rely on.
They also test IT general controls:

- Access: granted on approval, reviewed quarterly,
  removed the same day.
- Change management: every production change approved
  by an authorized person, tested, and deployed by a
  separate step. Approval lives in the pull request, not
  in chat. Work by AI agents follows the same path.
- Operations: tested backups, monitored jobs, logged
  incidents.
- Development: requirements, tests and sign-off kept as
  evidence. TEST-PLAN.md and `./bin/test` already
  produce much of it.

And controls inside the product:

- Separation of duties: nobody, person or AI member,
  approves their own work. Maker-checker is enforced by
  the app.
- A complete, uneditable audit trail of who did each
  step, when, and under which rule. The ledger already
  provides this.
- Reports used in a tenant's close are shown to be
  complete and accurate.
- AI steps are automated controls: pinned model
  versions, logged inputs, outputs and decisions, and a
  person's approval on key decisions (autonomy levels).
- Two documents per customer: the controls they run
  themselves, and a matrix from our controls to theirs.

## The onboarding assistant

Everything above applies to the assistant. Two rules
specific to it:

- It describes data handling only as it is in
  production at that moment: provider, country, roles,
  models, training, retention, audit status. It never
  claims a control or certification before it exists.
- Its transcripts are written in conversation order
  (by realtime item id), not in event arrival order,
  because reviewers, graders and auditors read them.

Development and coaching use made-up data only. Real
tenant data exists only in production.

## Order of work

Durations are rough estimates.

1. Decisions, and the xAI enterprise agreement if voice
   goes direct. About 1–2 weeks.
2. AWS accounts and the deploy pipeline, with protected
   branches, required approval, tests and a separate
   deploy role from day one. About 3–6 weeks.
3. Paperwork: security overview, data processing
   agreement, subprocessor list, retention policy,
   incident plan, penetration test.
4. SOC 2 and SOC 1 Type I. About 3 months.
5. SOC 2 and SOC 1 Type II after a 6–12 month evidence
   period.
6. For the strictest buyers: a private deployment in the
   customer's own AWS account.

Pilots before the reports exist run on sample or
de-identified data, outside a customer's
financial-reporting path or side by side with their
current controls.

## Verify before deciding

- The Grok and Claude versions wanted are standard
  Bedrock models with US inference profiles, on the AWS
  model cards.
- Whether Grok's realtime voice runs in Bedrock, or only
  through xAI.
- If voice goes direct: that xAI's zero data retention
  covers realtime voice, and whether xAI signs a
  business associate agreement for this use.
- Bedrock pricing against the providers' direct prices.
- Render's audit coverage, for the period before the
  move.

## Decisions

1. AWS, US regions, as the single production home.
2. Claude and Grok through Bedrock, with a written
   model-per-step rule; xAI direct only for voice.
3. Real tenant data only in production; development and
   coaching on made-up data.
4. Change control through pull requests with recorded
   approval and a separate deploy role, for people and
   AI agents alike.
5. SOC 2 and SOC 1 together, with a compliance tool and
   an auditor chosen.
6. Owners: the build, and the policies and audit
   evidence.

## Sources

- [Grok 4.7 on Amazon Bedrock](https://aws.amazon.com/blogs/machine-learning/grok-4-7-is-now-available-on-amazon-bedrock/)
- [Grok 4.6 on Amazon Bedrock](https://aws.amazon.com/blogs/machine-learning/xais-grok-4-6-is-now-available-in-amazon-bedrock/)
- [Claude on Amazon Bedrock](https://aws.amazon.com/bedrock/anthropic/)
- [AWS services in scope for SOC](https://aws.amazon.com/compliance/services-in-scope/SOC/)
- [AWS HIPAA eligible services](https://aws.amazon.com/compliance/hipaa-eligible-services-reference/)
- [Amazon Bedrock security](https://aws.amazon.com/bedrock/security-compliance/)
- [xAI API security FAQ](https://docs.x.ai/developers/faq/security)
- [xAI enterprise FAQ](https://x.ai/legal/enterprise/faq)
