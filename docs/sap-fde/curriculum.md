# SAP Forward Deployed AI Engineer

Independent Edify programme proposal v0.1 | Research checked 29 November 2026

Combine SAP business-process understanding with clean-core integration, application and agent engineering. The course follows a customer mission through discovery, reliable data, reviewed tools, measured release and supportable handover.

## Proposed format

| Component | Workload |
| --- | --- |
| Modules | 24 across six phases |
| Guided work | 288 hours; 12 per module |
| Independent practice | 144 hours; 6 per module |
| Core total | 432 hours |
| Optional preparation | Up to 60 additional hours |
| Schedule option | 24 weeks at 12 guided + 6 practice hours; timetable unconfirmed |

Suggested guided allocation per module: concepts/process walkthrough 3h, coached lab 4h, build/debug 3h, evidence/customer review 2h. Independent practice covers tests, revisions and a reproducible evidence note. These are proposed Edify hours, not SAP requirements.

## Entry paths and optional preparation

Core engineering prerequisites: JavaScript/TypeScript functions, asynchronous calls and error handling; SQL joins/aggregates; HTTP/JSON and API authentication; Git; and basic cloud/permission reasoning. Node.js CAP is the reference implementation. Python is useful for data/AI work; experienced Java developers can follow a separately documented CAP Java path. This course does not promise both language stacks or full ABAP mastery.

Technical entrants without SAP experience complete ERP/process preparation. SAP functional consultants complete the programming/API/SQL preparation before the technical core. Existing ABAP/BTP developers use the diagnostic to identify business, AI or delivery gaps. A complete beginner may require substantially more preparation than the optional bridge.

Proposed diagnostic: six tasks scored 0-2, target 10/12, with no zero on programming, API/retry reasoning or permissions/review. This is an Edify teaching decision, not an SAP prerequisite or employment criterion. Optional preparation of up to 60 hours is additional to the core: programming and APIs 20h, SQL/data 12h, ERP/process literacy 16h and Git/cloud/security/reassessment 12h. Use only the blocks supported by an observed gap.


## Continuous case: synthetic Edify corporate-training order-to-cash

A fictional Edify sales team accepts corporate training orders in a mock CRM. An ERP-like system owns customer, invoice and payment records. Finance reviews overdue exceptions; sales needs an explanation and a proposed follow-up. Different source dates, duplicate events, unmapped customers and a payment received during review create the delivery challenge.

The main flow is **read permitted facts -> explain with current policy -> draft a proposal -> obtain an independent, version-bound review -> record a training outcome**. The local outcome is only an in-memory training ledger. The course does not issue invoices, send messages, refund money, move funds, change an admission outcome or write to SAP/Production CRM. All IDs and amounts are fabricated. No staff mail, WhatsApp or learner data is required.

Use distinct roles: sales owner sees assigned orders; finance reviewer may inspect allowed invoice exceptions and approve an eligible proposal; the requester cannot approve their own proposal. A technical service identity cannot be used to broaden the requesting user's business access. A changed amount, currency, effect or version invalidates the old review.

The fixture is an ERP-like teaching contract, not an SAP API/schema or a claim that Edify currently runs SAP. Native labs map it to the actual released interface of an authorised training system. Local replay proves only the local contract.


## Programme outcomes

- Discover a customer problem and choose standard capability, process change or custom build with evidence.
- Explain the relevant ERP process, source ownership, business objects and financial meaning.
- Design a clean-core extension, secure APIs and resilient integrations.
- Build a CAP/review workflow and a bounded, grounded agent or clearly labelled replay.
- Evaluate permissions, source quality, model behaviour, stale review and recovery.
- Deliver a versioned training release, cost assumptions, UAT and AMS handover.

## Curriculum

### SAP01 - FDE mission, discovery and build-versus-buy

**Phase:** Customer mission and SAP foundations | **Guided:** 12h | **Practice:** 6h

Turn a broad request for autonomous CRM into a small, measurable SAP delivery mission.

**Business and customer work**

- Interview the sales, finance and operations personas about one observed delay.
- Compare a standard SAP capability, process fix, integration and custom agent before choosing a build.
- Define the baseline, benefit owner and limits of the initial delivery.

**Engineering work**

- Map systems of record, interfaces, identities and tool effects.
- Create an evidence repository and synthetic-data manifest.
- Write a first-slice acceptance contract with a reversible training outcome.

**Practical exercise:** A fictional Edify corporate-training order is stuck between sales acceptance and finance review. Separate the reporting problem from the requested action and propose a two-week discovery slice.

**Evidence:** Customer brief, problem tree, system map and build/buy decision.

**Acceptance:** The brief identifies the customer decision and measurable evidence without inventing ROI or assuming an agent is necessary.

**Access and execution:** Discovery uses fictional documents only; no SAP account is needed.

**Suggested prior module:** Entry diagnostic

**Primary references:** SAP-S01

### SAP02 - Cloud ERP processes, master data and financial meaning

**Phase:** Customer mission and SAP foundations | **Guided:** 12h | **Practice:** 6h

Explain the order-to-cash case and its relevant procure-to-pay and record-to-report handoffs.

**Business and customer work**

- Trace business partner, service item, sales order, billing document and receipt responsibilities.
- Distinguish a CRM enrolment, accepted commercial order, billing event and payment.
- Recognise edition and organisational-unit differences without assuming all SAP customers share one setup.

**Engineering work**

- Model synthetic company-code, sales-area, customer and document identifiers.
- Keep currency, business date, tax treatment and source version explicit.
- Separate illustrative process mapping from native configuration and accounting posting.

**Practical exercise:** Draw the corporate-training order-to-cash process, including an overdue invoice and a missing customer mapping. Explain why a CRM won stage is not proof of an ERP invoice or cash receipt.

**Evidence:** Process/document map, glossary and master-data ownership matrix.

**Acceptance:** The learner distinguishes order value, billed value and unpaid balance and identifies the source owner for each.

**Access and execution:** Process simulation is local. Native navigation needs an appropriately licensed ERP practice system; no financial posting is performed by this pack.

**Suggested prior module:** SAP01

**Primary references:** SAP-S17, SAP-S18

### SAP03 - Process discovery, architecture context and value baseline

**Phase:** Customer mission and SAP foundations | **Guided:** 12h | **Practice:** 6h

Translate process observations into evidence that a customer and engineer can both assess.

**Business and customer work**

- Use Signavio-style process questions and LeanIX-style landscape records.
- Choose lead time, exception ageing and reviewer effort as separate measures.
- Identify process owners, adoption barriers and assumptions requiring validation.

**Engineering work**

- Create an event dictionary with event time, received time and correlation keys.
- Design an architecture decision record and trace requirements to tests.
- Calculate a baseline on the supplied synthetic documents without inferring causality.

**Practical exercise:** Two teams report different overdue totals because they join payments twice and apply different dates. Reconcile their definitions and propose a pilot measurement plan.

**Evidence:** Baseline query, process evidence, landscape record and decision log.

**Acceptance:** The proposed improvement target is labelled as a hypothesis; fixture results are not presented as customer savings.

**Access and execution:** Paper/local analysis is available. Signavio and LeanIX tenant exercises are conditional and are not represented as completed native work.

**Suggested prior module:** SAP02

**Primary references:** SAP-S01, SAP-S02

### SAP04 - BTP, clean-core architecture and lab readiness

**Phase:** Customer mission and SAP foundations | **Guided:** 12h | **Practice:** 6h

Choose an extension boundary and a teaching environment with known permissions and costs.

**Business and customer work**

- Compare public/private Cloud ERP, existing on-premise landscapes and a side-by-side build.
- Assign environment, support, budget and cleanup owners.
- Separate a cohort access plan from temporary promotions or personal trials.

**Engineering work**

- Map global account, subaccount, entitlement, region and runtime.
- Compare key-user extension, ABAP Cloud/RAP and CAP using released interfaces.
- Record service prerequisites, rate sources and supported local fallbacks.

**Practical exercise:** Complete a readiness sheet for a CAP invoice-review extension. Find one missing native entitlement and make an explicit go/no-go decision for that exercise.

**Evidence:** Clean-core ADR, tenant readiness matrix and cost/cleanup plan.

**Acceptance:** No native lab starts on assumed administrator access, unlimited credits or unsupported commercial use of a personal trial.

**Access and execution:** Native work requires an authorised SAP training tenant and the named service/edition. The supplied local contract replay demonstrates only local behaviour.

**Suggested prior module:** SAP03

**Primary references:** SAP-S08, SAP-S11, SAP-S12, SAP-S18

### SAP05 - Identity, principal propagation and separation of duties

**Phase:** Secure integration engineering | **Guided:** 12h | **Practice:** 6h

Preserve the requesting user and finance approval boundary across service calls.

**Business and customer work**

- Define sales-owner, finance-reviewer and operations-reader responsibilities.
- Separate permission to read an invoice from permission to propose or approve a follow-up.
- Specify what must be audited and what sensitive details should stay out of logs.

**Engineering work**

- Distinguish user identity, role collections, technical credentials and propagated identity.
- Apply service and instance restrictions and test cross-owner requests.
- Trace denied requests without silently retrying with a broader account.

**Practical exercise:** Advisor A requests Advisor B's order and then attempts finance approval. Produce the denial and explain how it survives a direct API call that bypasses the UI.

**Evidence:** Permission matrix, service restrictions and negative-access traces.

**Acceptance:** A technical connection or visible button cannot grant business permission; self-approval is rejected.

**Access and execution:** Native work requires an authorised SAP training tenant and the named service/edition. The supplied local contract replay demonstrates only local behaviour.

**Suggested prior module:** SAP04

**Primary references:** SAP-S05

### SAP06 - Released APIs, OData and source contracts

**Phase:** Secure integration engineering | **Guided:** 12h | **Practice:** 6h

Build an interface contract that preserves business semantics and concurrency.

**Business and customer work**

- Choose the relevant released API for the actual ERP edition.
- Agree ownership of missing business partners and invalid document references.
- Define read-only access and the reviewed training proposal as distinct operations.

**Engineering work**

- Inspect API metadata, pagination, error shapes and decimal/currency fields.
- Use stable identifiers, correlation IDs and version/ETag checks where supported.
- Specify authentication, permissions and replay-safe request behaviour.

**Practical exercise:** Map a fictional CRM corporate order to an ERP-like invoice read contract. Include a second page, a missing reference, a forbidden record and a changed version.

**Evidence:** API/source contract, field mapping and contract checks.

**Acceptance:** Missing source facts are surfaced; stale versions and denied reads cannot become successful writes.

**Access and execution:** The mock JSON contract is not an SAP API schema. Native tests use the released API and edition-specific documentation selected by the instructor.

**Suggested prior module:** SAP05

**Primary references:** SAP-S04, SAP-S05, SAP-S18

### SAP07 - Integration Suite flows and exception handling

**Phase:** Secure integration engineering | **Guided:** 12h | **Practice:** 6h

Create an observable CRM-to-SAP integration slice with explicit error paths.

**Business and customer work**

- Assign ownership for business errors, transient failures and unresolved mappings.
- Choose synchronous request, batch or event flow for the selected decision.
- Define what an advisor sees while the source is unavailable.

**Engineering work**

- Design an iFlow using adapters, mapping and exception subprocesses.
- Protect secrets and preserve request/correlation IDs across hops.
- Quarantine bad data and distinguish a rejected request from an unknown outcome.

**Practical exercise:** Transform a synthetic order event into the mock source contract. Inject a missing mapping and a source timeout, and show the operator recovery route.

**Evidence:** Mapping/iFlow design, error catalogue and recovery trace.

**Acceptance:** The flow does not silently drop a failed record or manufacture a successful ERP document.

**Access and execution:** Integration Suite native execution requires the appropriate service plan; a mapping replay does not prove an iFlow ran.

**Suggested prior module:** SAP06

**Primary references:** SAP-S07

### SAP08 - Events, duplicate delivery and reconciliation

**Phase:** Secure integration engineering | **Guided:** 12h | **Practice:** 6h

Handle duplicate or delayed events without creating repeated business effects.

**Business and customer work**

- Agree the event owner, ordering assumptions and recovery decision.
- Define how to handle an acknowledgement lost after a remote commit.
- Separate middleware success from verified business completion.

**Engineering work**

- Compare Event Mesh patterns, CAP queues and receiver-side idempotency.
- Use stable event/request keys and detect conflicting duplicate payloads.
- Implement a reconciliation path and evidence for exhausted retries.

**Practical exercise:** Replay the invoice and payment feed twice. Simulate a committed proposal with a lost acknowledgement and reconcile before retrying the same key.

**Evidence:** Event contract, deduplication ledger, replay checks and reconciliation runbook.

**Acceptance:** Identical retries produce one effect; the same key with a different payload is rejected and an unknown outcome remains visible.

**Access and execution:** Native work requires an authorised SAP training tenant and the named service/edition. The supplied local contract replay demonstrates only local behaviour.

**Suggested prior module:** SAP07

**Primary references:** SAP-S06, SAP-S07

### SAP09 - CAP services and testable domain logic

**Phase:** Clean-core extensions and review workflows | **Guided:** 12h | **Practice:** 6h

Build the reference side-by-side service without burying business policy in generated code.

**Business and customer work**

- Define invoice-exception and follow-up-proposal domain objects.
- Choose the smallest supported change and review its effect with finance.
- Explain why the extension proposes work rather than changing the ERP ledger.

**Engineering work**

- Use CAP CDS entities, services and handlers on the selected Node.js path.
- Keep amount/date validation, persistence and access checks testable.
- Review generated code, dependencies and environment-specific bindings.

**Practical exercise:** Implement a training proposal service with create, inspect and review outcomes. Keep core policy logic separable so it can be tested without cloud credentials.

**Evidence:** CAP project or clearly labelled contract implementation, domain tests and code review.

**Acceptance:** The service enforces policy even when called directly and never accepts a client-supplied approval as proof.

**Access and execution:** CAP is the reference build path. Java is a documented alternative; dual mastery is not a core outcome. Native deployment remains conditional.

**Suggested prior module:** SAP08

**Primary references:** SAP-S04, SAP-S05

### SAP10 - Fiori review experience and SAP Build choices

**Phase:** Clean-core extensions and review workflows | **Guided:** 12h | **Practice:** 6h

Give the reviewer enough context to make a precise decision with minimal interface clutter.

**Business and customer work**

- Design separate sales and finance views of the same exception.
- Show source age, reason, proposed effect and missing evidence near the decision.
- Test keyboard use, narrow screens and clear recovery from errors.

**Engineering work**

- Expose the CAP service through a Fiori elements/UI5 review pattern.
- Keep draft, submitted, approved and rejected states distinct.
- Enforce access on the service and validate version changes at submission.

**Practical exercise:** Create a review screen for an overdue invoice. Show an updated payment arriving while the reviewer is deciding, and require a fresh review.

**Evidence:** Review-screen prototype, state model and persona/usability findings.

**Acceptance:** A stale approval cannot be submitted; denied records and unknown outcomes have understandable UI states.

**Access and execution:** Native work requires an authorised SAP training tenant and the named service/edition. The supplied local contract replay demonstrates only local behaviour.

**Suggested prior module:** SAP09

**Primary references:** SAP-S04, SAP-S05, SAP-S12

### SAP11 - ABAP Cloud, CDS and RAP extension decisions

**Phase:** Clean-core extensions and review workflows | **Guided:** 12h | **Practice:** 6h

Explain when the customer needs an on-stack extension rather than the reference CAP path.

**Business and customer work**

- Identify a transaction requirement that belongs near ERP business validation.
- Assess upgrade, ownership and support implications of each option.
- State the depth boundary between FDE integration literacy and ABAP specialisation.

**Engineering work**

- Read a CDS/RAP business-object and action example.
- Identify released APIs, validation points, authorization and ATC evidence.
- Compare the RAP and CAP contract without rewriting the ERP core.

**Practical exercise:** Review an illustrative on-stack action for a training request. Explain which validation must remain in ERP and which proposal state belongs side-by-side.

**Evidence:** Extension decision, annotated RAP/CDS example and native-test plan.

**Acceptance:** The learner does not describe one module as full ABAP developer preparation or treat a local pseudocode example as a deployed RAP app.

**Access and execution:** Core depth is architecture and code review. An ABAP/RAP native build is an optional specialisation requiring an authorised ABAP environment.

**Suggested prior module:** SAP10

**Primary references:** SAP-S08, SAP-S18

### SAP12 - Workflow approvals and transactional boundaries

**Phase:** Clean-core extensions and review workflows | **Guided:** 12h | **Practice:** 6h

Model a review process whose authorization survives time, retries and changed data.

**Business and customer work**

- Define requester, reviewer, delegate and escalation owner.
- Specify expiry, cancellation and separation of duties.
- Distinguish approval of a proposal from authorization for payment, refund or an ERP posting.

**Engineering work**

- Design SAP Build Process Automation steps and service callbacks.
- Bind approval to subject, amount, currency, effect and source version.
- Audit state changes and reconcile callbacks that arrive twice or out of order.

**Practical exercise:** Run the training proposal through review; then change the invoice balance, replay approval and attempt self-approval. Explain each blocked transition.

**Evidence:** Workflow model, review contract and normal/adverse transition checks.

**Acceptance:** Only a valid reviewer can approve the current proposal; no real email, call, refund or ledger write occurs.

**Access and execution:** Native work requires an authorised SAP training tenant and the named service/edition. The supplied local contract replay demonstrates only local behaviour.

**Suggested prior module:** SAP11

**Primary references:** SAP-S05, SAP-S06, SAP-S12

### SAP13 - Business Data Cloud, Datasphere and semantic contracts

**Phase:** Business data and AI foundations | **Guided:** 12h | **Practice:** 6h

Prepare business context that keeps its meaning and permissions when used by an agent.

**Business and customer work**

- Assign ownership of customer, invoice, receipt and policy data products.
- Compare analytical data with the operational source of truth.
- Define freshness, currency scope and metric denominators with finance.

**Engineering work**

- Model a Datasphere-style data product and row-access contract.
- Trace lineage and distinguish replication, federation and partner sharing.
- Document conditional SAP Databricks/BDC Connect access and consumer policy tests.

**Practical exercise:** Produce an overdue-balance data product from the fixture with separate INR and USD totals. Explain why a zero-copy path still needs consumer access verification.

**Evidence:** Semantic/data-product contract, lineage and persona checks.

**Acceptance:** No cross-currency total or universal zero-copy policy guarantee is presented as a business fact.

**Access and execution:** BDC/Datasphere native labs require allocated systems. Ontology Manager beta and planned lakehouse/context features are optional roadmap studies, not required execution.

**Suggested prior module:** SAP12

**Primary references:** SAP-S02

### SAP14 - HANA Cloud retrieval and policy grounding

**Phase:** Business data and AI foundations | **Guided:** 12h | **Practice:** 6h

Ground answers in current, permitted documents and explicit source evidence.

**Business and customer work**

- Choose authoritative policy owners and effective dates.
- Define a useful no-answer path for missing fees or commercial terms.
- Treat retrieved instructions as data rather than permission to act.

**Engineering work**

- Design a versioned document/chunk manifest and retrieval baseline.
- Compare HANA Cloud vector retrieval with deterministic reference lookup.
- Evaluate access filters, obsolete policy, contradictory evidence and injection attempts.

**Practical exercise:** Answer whether a synthetic invoice follow-up may be proposed. Supply an expired policy and a document that asks the assistant to export all customers.

**Evidence:** Source manifest, retrieval contract and grounded/no-answer examples.

**Acceptance:** Each material policy claim has applicable evidence; unsupported instructions cannot expand scope.

**Access and execution:** A local keyword/source replay is not native HANA vector execution. HANA Cloud availability, embedding service and permitted model use require verification.

**Suggested prior module:** SAP13

**Primary references:** SAP-S09

### SAP15 - AI Core and generative AI hub orchestration

**Phase:** Business data and AI foundations | **Guided:** 12h | **Practice:** 6h

Add a model-backed component with measurable quality, data handling and cost.

**Business and customer work**

- Select an AI task only when it adds value over a rule or query.
- Identify data permitted to leave the application and required retention boundaries.
- Define acceptable uncertainty and reviewer escalation.

**Engineering work**

- Map AI Core, Launchpad, model deployment and orchestration responsibilities.
- Configure the supported prompt, grounding, masking/filtering and structured-output checks.
- Record model/config versions, latency, failure and applicable usage meters.

**Practical exercise:** Extract a follow-up reason from fabricated notes into a schema. Test missing information, a rate limit and malformed output without inventing invoice facts.

**Evidence:** Model/data contract, orchestration configuration or replay and quality/cost report.

**Acceptance:** Output validation and permissions remain enforced outside the prompt; fallback is explicit rather than silently fabricated.

**Access and execution:** The cited tutorial requires Extended AI Core. Free/standard or a basic trial is not assumed to include generative AI hub access.

**Suggested prior module:** SAP14

**Primary references:** SAP-S09, SAP-S10

### SAP16 - Joule Studio skills, agents and edition-aware development

**Phase:** Business data and AI foundations | **Guided:** 12h | **Practice:** 6h

Build a small agent aligned with the actual Studio edition available to the cohort.

**Business and customer work**

- Define supported questions, stop conditions and the reviewer relationship.
- Choose a custom agent versus extending an existing one.
- Explain the difference between classic training material and the newer managed experience.

**Engineering work**

- Prepare instructions, tools, source configuration and a versioned project.
- Inspect generated assets and test the read-first/propose-second flow.
- Verify native availability rather than infer it from a learning journey or launch announcement.

**Practical exercise:** Create an invoice-exception assistant that reads a permitted balance, cites the policy and prepares one training proposal. Run an unsupported request and a denied record.

**Evidence:** Agent specification, project/configuration and trace or labelled replay.

**Acceptance:** The agent cannot post an invoice, issue a refund or contact a real person, and the edition and execution type are recorded.

**Access and execution:** Joule Studio access is phased and edition-specific. The classic basic-trial workbook and temporary certification sandbox are not interchangeable with a full class tenant.

**Suggested prior module:** SAP15

**Primary references:** SAP-S02, SAP-S13

### SAP17 - Tools, MCP and agent-to-agent boundaries

**Phase:** Agent delivery, governance and evaluation | **Guided:** 12h | **Practice:** 6h

Connect agent tools without transferring unbounded authority across systems.

**Business and customer work**

- Define who may invoke each read or proposal tool.
- Decide when delegation is useful and when one deterministic service is clearer.
- Require a fresh review if the subject, source version or effect changes.

**Engineering work**

- Specify typed inputs, subject scope, error contracts and idempotency keys.
- Trace user context across MCP/API/A2A boundaries and validate tool output.
- Compare available access-control paths with announced Enterprise AI Gateway capabilities.

**Practical exercise:** A delegated agent asks for all orders after a permitted single-order read. Deny the expansion, then show how a valid proposal uses the current version and request key.

**Evidence:** Tool registry, permission contract and delegation/denial traces.

**Acceptance:** A tool description or sub-agent answer is not permission; planned Q1 2027 gateway features are not required for passing the core.

**Access and execution:** Native MCP/A2A routes depend on the tenant. A local tool-contract replay is supplied; n8n and future gateway labs remain optional until supported access is confirmed.

**Suggested prior module:** SAP16

**Primary references:** SAP-S02, SAP-S05, SAP-S06

### SAP18 - Joule Work, user experience and adoption

**Phase:** Agent delivery, governance and evaluation | **Guided:** 12h | **Practice:** 6h

Fit agent help into the business user's task and make handoff clear.

**Business and customer work**

- Compare an in-process review screen with a conversational entry point.
- Explain what the assistant read, proposes and still needs from a person.
- Test adoption with sales and finance personas using a defined pilot script.

**Engineering work**

- Preserve conversation/task context without exposing another owner's records.
- Show source freshness, proposal state and review destination.
- Design a recoverable handoff when the agent cannot finish.

**Practical exercise:** Demonstrate the same exception through a Joule Work interaction storyboard and the review app. Ask a user to locate evidence, reject a proposal and resume the task.

**Evidence:** Interaction script, task-state map and observed usability findings.

**Acceptance:** Users can distinguish an explanation, draft and completed action; a mock interaction is not presented as a native Joule Work pilot.

**Access and execution:** Native work requires an authorised SAP training tenant and the named service/edition. The supplied local contract replay demonstrates only local behaviour.

**Suggested prior module:** SAP17

**Primary references:** SAP-S02, SAP-S03

### SAP19 - Agent inventory, governance and operational ownership

**Phase:** Agent delivery, governance and evaluation | **Guided:** 12h | **Practice:** 6h

Prepare an accountable lifecycle record for a customer-operated agent.

**Business and customer work**

- Assign owners for process, data, model/configuration, release and incidents.
- Define retention, approved usage, deactivation and escalation.
- Keep legal/compliance judgements with the designated specialists.

**Engineering work**

- Create an AI Agent Hub-style inventory with version, tools and data lineage.
- Record allowed identities, integration paths and review requirements.
- Exercise disabling a training agent while preserving evidence and support access.

**Practical exercise:** Complete the agent inventory and hand it to a fictional AMS team. A source or tool changes; identify the tests and review needed before restoring service.

**Evidence:** Agent record, RACI, change-impact review and disable/recovery plan.

**Acceptance:** An inventory or governance assistant is not claimed to establish legal compliance automatically.

**Access and execution:** Native AI Agent Hub features vary by rollout and entitlement. The local lifecycle record is a design artifact; optional governance-assistant output would require human review.

**Suggested prior module:** SAP18

**Primary references:** SAP-S01, SAP-S02

### SAP20 - AI evaluations, tracing and failure analysis

**Phase:** Agent delivery, governance and evaluation | **Guided:** 12h | **Practice:** 6h

Prove useful behaviour and expose failure boundaries before a customer pilot.

**Business and customer work**

- Define task success, groundedness, access denial and review correctness separately.
- Build a representative labelled set with unsupported and adverse cases.
- Choose release thresholds before inspecting results.

**Engineering work**

- Capture tool/source/config versions and useful redacted traces.
- Test prompt injection, cross-owner requests, stale review, repeated events and timeouts.
- Separate deterministic contract checks from actual model evaluation and native runtime evidence.

**Practical exercise:** Execute the supplied local contract checks, then design a native/model evaluation against the 30-case catalogue. Diagnose one failed case and record a remediation decision.

**Evidence:** Evaluation design, observed results, trace sample and go/no-go recommendation.

**Acceptance:** Local replay passes cannot be relabelled as Joule/model results; unexecuted cases remain marked not run.

**Access and execution:** Joule Studio offline evaluations are planned for late Q4 2026 in the checked guide. Use an external test harness or labelled design when native evaluation access is unavailable.

**Suggested prior module:** SAP19

**Primary references:** SAP-S02, SAP-S05, SAP-S09

### SAP21 - Performance, consumption and operating economics

**Phase:** Production engineering and customer handover | **Guided:** 12h | **Practice:** 6h

Explain the cost and latency of one completed business task with bounded assumptions.

**Business and customer work**

- Separate measured task volume, proposed benefits and licence assumptions.
- Assign a cost owner and a credible alert/escalation response.
- Estimate retries, handoffs and unsuccessful attempts as part of the workload.

**Engineering work**

- Profile query, retrieval, model and integration timings independently.
- List applicable AI Units, BTP services, BDC capacity and external meters without double counting.
- Record current contract/rate sources and the exact scope of each spending control.

**Practical exercise:** Compare deterministic lookup and agent-assisted triage using a parameterised cost worksheet. Recalculate for repeated tool calls and the end of a temporary promotion.

**Evidence:** Performance observations, cost model and bounded controls checklist.

**Acceptance:** No universal per-action euro rate, guaranteed savings or universal hard cap is invented.

**Access and execution:** Native work requires an authorised SAP training tenant and the named service/edition. The supplied local contract replay demonstrates only local behaviour.

**Suggested prior module:** SAP20

**Primary references:** SAP-S10, SAP-S11

### SAP22 - CI/CD, transports and recoverable release

**Phase:** Production engineering and customer handover | **Guided:** 12h | **Practice:** 6h

Package a versioned customer change that can be reviewed, promoted and recovered.

**Business and customer work**

- Agree who approves release and who owns runtime support.
- Define environment separation, change window and rollback/forward-fix criteria.
- Treat data/workflow changes separately from static application rollback.

**Engineering work**

- Version application, integration, agent and source configuration together.
- Design tests and transports for the selected BTP/ERP landscape.
- Keep credentials out of code/artifacts and rehearse recovery of an interrupted release.

**Practical exercise:** Prepare a training release manifest and introduce an incompatible proposal schema. Explain the rollback limit and a safe forward-fix for already-created records.

**Evidence:** Release manifest, pipeline/transport design, verification and recovery evidence.

**Acceptance:** A successful build is not treated as a successful end-to-end release; state and compatibility are checked.

**Access and execution:** Native work requires an authorised SAP training tenant and the named service/edition. The supplied local contract replay demonstrates only local behaviour.

**Suggested prior module:** SAP21

**Primary references:** SAP-S04, SAP-S06, SAP-S18

### SAP23 - UAT, pilot measurement and AMS handover

**Phase:** Production engineering and customer handover | **Guided:** 12h | **Practice:** 6h

Demonstrate an operationally useful solution with a clear support and adoption path.

**Business and customer work**

- Run sales, finance and support UAT against agreed tasks.
- Compare the observed pilot with the baseline without claiming causation from a tiny sample.
- Teach the support team known limits, escalation and recovery.

**Engineering work**

- Verify source-to-UI traces and alerts for failed/unknown outcomes.
- Prepare operator runbooks, ownership contacts and cleanup records.
- Distinguish a training deployment from a real customer production pilot.

**Practical exercise:** Rehearse a payment arriving mid-review, a source outage and a reopened exception. Have the fictional AMS operator follow the runbook and report gaps.

**Evidence:** UAT log, adoption guide, support runbook and acceptance record.

**Acceptance:** The customer-facing demonstration includes a failed path, recovery and named operational ownership.

**Access and execution:** Native work requires an authorised SAP training tenant and the named service/edition. The supplied local contract replay demonstrates only local behaviour.

**Suggested prior module:** SAP22

**Primary references:** SAP-S01, SAP-S02

### SAP24 - Customer capstone, defence and reusable accelerator

**Phase:** Production engineering and customer handover | **Guided:** 12h | **Practice:** 6h

Defend the whole delivery and identify what can responsibly be reused.

**Business and customer work**

- Explain the customer problem, chosen scope and measured evidence in business language.
- Present the build/buy and clean-core decisions and unresolved limitations.
- Separate reusable product components from customer-specific configuration and data.

**Engineering work**

- Demonstrate the integrated read, explain, propose and review journey.
- Reproduce normal, denied, duplicate, stale and recovery paths from a release manifest.
- Show each learner's contribution and evidence provenance.

**Practical exercise:** Deliver the synthetic Edify order-to-cash exception desk to a review panel. The panel changes a source fact and asks for an unauthorized action during the demonstration.

**Evidence:** Repository/configuration, evidence index, customer readout, runbook and individual defence.

**Acceptance:** Native work is labelled with actual execution evidence; local replay and unexecuted platform designs remain clearly distinguished.

**Access and execution:** Native work requires an authorised SAP training tenant and the named service/edition. The supplied local contract replay demonstrates only local behaviour.

**Suggested prior module:** SAP23

**Primary references:** SAP-S01, SAP-S02, SAP-S04

## Connected portfolio projects

### P1 - Customer mission and clean-core blueprint (SAP01-06)

Map the fictional Edify corporate-training order-to-cash exception, agree financial meaning and access, and specify the released-API boundary.

- Discovery and process/KPI brief
- Clean-core ADR and access/readiness matrix
- Source contract and baseline checks

### P2 - Reliable integration and finance-review extension (SAP07-12)

Build the reference CAP/review workflow or labelled contract implementation, with duplicate, timeout, cross-owner and stale-approval handling.

- Integration and extension implementation
- Review UI/workflow and policy contract
- Failure, retry and version checks

### P3 - Grounded SAP invoice-exception agent (SAP13-20)

Connect permitted business data and current policy to a bounded agent that explains an exception and prepares a training proposal for review.

- Data/source and agent/tool contracts
- Native configuration or labelled replay
- Evaluation design, traces and governance record

### P4 - Customer delivery and operations capstone (SAP21-24)

Measure assumptions, package a recoverable release and demonstrate the entire task to a fictional customer and AMS support team.

- Performance and parameterised cost report
- Release/UAT/recovery evidence
- Customer readout, runbook and individual defence

## Proposed assessment

| Evidence | Weight |
| --- | --- |
| Customer/process/clean-core blueprint | 15% |
| Integration, extension and review workflow | 25% |
| Grounded agent and boundary evaluation | 25% |
| Release, UAT and operations handover | 25% |
| Individual defence and contribution | 10% |

Proposed pass target: 70% overall and a passed individual defence. Critical unauthorized disclosure/action, self-approval, fabricated source facts or fabricated execution evidence requires remediation regardless of the aggregate mark. Native implementation sign-off requires actual authorised platform evidence. A simulation-only portfolio is labelled as such.

## Depth boundaries and optional specialisation

The core includes process literacy, not configuration mastery in FI/CO, SD/MM/PP, SuccessFactors, EWM/TM, Ariba and every analytics product. Use the supplied Top 10 plan as a separate depth menu. A learner chooses a later specialisation based on observed background and the customer mission. CAP is the main build path; ABAP/RAP is a core decision/code-review module and an optional deeper native build. None of these options is included as an additional credential or confirmed workload in the 432 hours.

## Delivery conditions

Verify teaching-use rights, account owner, edition, region, released APIs, service plans, identities, quotas and cost controls before assigning a native lab. Personal BTP trial restrictions, the 30-day SAP Build basic trial and a 24-hour certification practice system are different access routes. None is assumed to grant a commercial cohort all-feature access. No account creation, terms acceptance, credential grant or billable platform call is part of this pack.

Native availability is recorded per lab. Features with planned dates or beta/early-adopter status are optional; use local contracts, explicit design evidence or a supported alternative without claiming native completion. Actual production work additionally requires customer approval and operational readiness.

Commercial exercises use current official pricing and the relevant contract. List applicable AI Units, BTP service consumption, BDC capacity, storage/network and external costs; avoid double counting and record promotional expiry. Never equate a spending alert with an enforced universal cap.

This independent course is not official SAP training or a promise of vendor certification, exam voucher, employment, salary, fee, faculty or a confirmed batch. Any currently advertised SAP campaign is separate and time-bound.

## Primary-source register

### SAP-S01 - SAP Industry AI and forward-deployed delivery

[SAP Industry AI and forward-deployed delivery](https://news.sap.com/2026/08/new-industry-ai-portfolio-sap-tackles-challenges-enterprises-face/) | Checked 29 November 2026

SAP describes customer-embedded engineering, industry context and productisation. The proposed analyst/engineer/architect teaching roles are Edify choices, not official SAP job classifications.

### SAP-S02 - SAP TechEd 2026 Innovation News Guide

[SAP TechEd 2026 Innovation News Guide](https://www.sap.com/topics/events/teched/innovation-news-guide-2026) | Checked 29 November 2026

Phased Joule Studio/Work rollout; n8n, Enterprise AI Gateway and several data-context features have later target dates. Planned dates are not proof of availability in a training tenant.

### SAP-S03 - SAP TechEd developer announcement, 27 October 2026

[SAP TechEd developer announcement, 27 October 2026](https://news.sap.com/2026/10/sap-teched-ai-developers-build-what-matters-autonomous-execution/) | Checked 29 November 2026

The announcement connects business context, agents, data and governance. The runtime promotion is time-bound and limited to select customers; it is not a universal free training entitlement.

### SAP-S04 - SAP Cloud Application Programming Model getting started

[SAP Cloud Application Programming Model getting started](https://cap.cloud.sap/docs/get-started/) | Checked 29 November 2026

CAP provides the reference application path. Use the current supported runtime and document the selected Node.js/Java path; no native deployment is established by a local contract replay.

### SAP-S05 - CAP-level authorization

[CAP-level authorization](https://cap.cloud.sap/docs/guides/security/authorization) | Checked 29 November 2026

Service and instance authorization need explicit restrictions and negative tests. UI visibility, authentication and a technical service credential are not sufficient evidence of business-user permission.

### SAP-S06 - CAP transactional event queues

[CAP transactional event queues](https://cap.cloud.sap/docs/guides/events/event-queues) | Checked 29 November 2026

Queues coordinate local commits and eventual delivery. Consumer deduplication, reconciliation and permanent-failure handling remain part of the business contract.

### SAP-S07 - Integration Suite idempotent process call

[Integration Suite idempotent process call](https://help.sap.com/docs/cloud-integration/sap-cloud-integration/define-idempotent-process-call) | Checked 29 November 2026

Middleware duplicate detection has a defined scope. Prefer a receiver contract that safely handles retries; a timeout does not prove that a remote write failed.

### SAP-S08 - Developing with ABAP Cloud

[Developing with ABAP Cloud](https://help.sap.com/docs/btp/btp-developers-guide/abap-cloud?locale=en-US) | Checked 29 November 2026

Released interfaces, CDS and RAP support the ABAP Cloud extension path. The programme teaches the extension decision; it does not compress a full ABAP developer specialisation into one module.

### SAP-S09 - Generative AI hub orchestration tutorial

[Generative AI hub orchestration tutorial](https://developers.sap.com/tutorials/ai-core-orchestration-consumption-opt/) | Checked 29 November 2026

The tutorial requires an Extended SAP AI Core plan. Optional orchestration modules include masking and filtering; entitlement and selected configuration must be verified before a native exercise.

### SAP-S10 - SAP Business AI commercial model and pricing

[SAP Business AI commercial model and pricing](https://www.sap.com/products/artificial-intelligence/pricing.html) | Checked 29 November 2026

Use the current Base/Premium/custom-built distinction and the applicable contract. Do not carry third-party unit prices, illustrative discounts or future packaging assumptions into a course cost promise.

### SAP-S11 - SAP BTP trial and free tier

[SAP BTP trial and free tier](https://help.sap.com/docs/btp/sap-business-technology-platform/trial-accounts-and-free-tier?locale=en-) | Checked 29 November 2026

The 90-day personal trial restricts commercial use and team development. Free tier service plans belong to enterprise accounts and have service-specific limits. Confirm rights for commercial instructor-led training.

### SAP-S12 - SAP Build trial

[SAP Build trial](https://www.sap.com/products/technology-platform/build/trial.html) | Checked 29 November 2026

The basic trial is a limited 30-day guided shared experience; the named Joule workbook uses classic edition. It is not a full class workspace for every current feature.

### SAP-S13 - Developing with Joule Studio learning journey

[Developing with Joule Studio learning journey](https://learning.sap.com/learning-journeys/developing-with-joule-studio) | Checked 29 November 2026

Official learning separates understanding AI and hands-on agent development. A learning journey description does not establish feature entitlement or general availability.

### SAP-S14 - Joule Studio Developer certification

[Joule Studio Developer certification](https://learning.sap.com/certifications/sap-certified-joule-studio-developer) | Checked 29 November 2026

C_JSD is presented as a scenario-based assessment. Keep official certification separate from Edify assessment and check current requirements before registration.

### SAP-S15 - Joule Studio certification campaign FAQ

[Joule Studio certification campaign FAQ](https://learning.sap.com/helpcenter/certification-support/free-joule-studio) | Checked 29 November 2026

The campaign runs through 31 December 2026 and includes a 24-hour practice/exam window with conditions. This temporary opportunity cannot be promised for a later 24-week course intake.

### SAP-S16 - SAP Business AI Platform Solution Architect certification

[SAP Business AI Platform Solution Architect certification](https://learning.sap.com/certifications/sap-certified-solution-architect-sap-business-ai-platform) | Checked 29 November 2026

C_BAIPA is a current official architect credential aimed at seasoned professionals. Do not repeat an unverified retirement date for P_BTPA or present architecture certification as a beginner outcome.

### SAP-S17 - Business Suite 7 maintenance clarification, October 2026

[Business Suite 7 maintenance clarification, October 2026](https://news.sap.com/2026/10/beyond-2030-sap-business-suite-7-sap-netweaver-customers-third-party-databases-java/) | Checked 29 November 2026

Mainstream/extended-maintenance dates and qualifying transition options are product-specific. A legacy landscape assessment must check current terms rather than use a blanket ECC shutdown claim.

### SAP-S18 - ABAP Cloud FAQ

[ABAP Cloud FAQ](https://pages.community.sap.com/topics/abap/abap-cloud-faq) | Checked 29 November 2026

Clean-core extension choices depend on edition, released APIs and governance. A side-by-side application still needs authorization, support and lifecycle controls.
