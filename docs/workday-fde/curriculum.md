# Workday Forward Deployed AI Engineer

Combined functional and technical programme with prerequisites · Design version 0.1 · Research checked 28 November 2026

## Recommendation

Build a customer-delivery programme centred on Workday HCM and Finance context, integrations, Extend/Orchestrate, governed AI agents and supportable deployment. The learner must explain business meaning and build/test technical behaviour. Functional-only learners need an engineering bridge before the core; engineers need domain preparation. This is a proposed Edify programme, not a Workday-approved qualification.

## Proposed workload

| Component | Hours |
| --- | --- |
| Sixteen modules at twelve guided hours | 192 |
| Six independent practice hours per module | 96 |
| Core learning total | 288 |
| Optional prerequisite bridge, based on diagnostic gaps | Up to 40 additional |

A possible schedule is sixteen weeks with twelve guided and six independent hours per week. Guided hours include instruction, coached labs, review and planned breaks. The timetable is a planning option, not a confirmed batch promise.

## Entry requirements and bridge

The core expects basic Python or JavaScript, HTTP and structured-data literacy, simple SQL and Git. Familiarity with enterprise processes helps; the course does not require pre-existing mastery of every Workday module. The technical core cannot be replaced by prompt-writing alone.

- **Read and change a small programme:** Use Python or JavaScript functions, collections, validation and error handling.
- **Work with an API contract:** Explain HTTP, JSON/XML, status codes and authentication; inspect a sample request.
- **Reason about business data:** Join two small tables, preserve stable IDs and explain a failed validation.
- **Use version control:** Create a branch, inspect a diff, run a check and explain the change.
- **Respect identity and approval boundaries:** Separate read access, action permission and business approval in a sample workflow.

Proposed diagnostic: score each of five tasks 0–2. Enter core at 8/10 or higher, with no zero on code or security. A lower result triggers bridge work and reassessment; this threshold is an Edify design proposal.

| Bridge block | Hours | Practice |
| --- | --- | --- |
| Programming and data handling | 16 | Functions, validation, JSON/XML and tests |
| APIs and Git | 8 | Request/response, auth concepts, diff and commit |
| Enterprise HR/Finance orientation | 12 | Worker, organisation, worktag and approval map |
| Readiness reassessment | 4 | Complete and explain the diagnostic |

Experienced candidates can test out of blocks. A candidate with no programming foundation may need more preparation than this bridge.

## Outcomes

- Run discovery and turn an HR or Finance issue into a scoped customer delivery plan.
- Explain worker, organisational, Finance and approval context with domain owners.
- Build and test contracts, transformations, integrations and a review application.
- Use AI-assisted development while inspecting generated changes and tests.
- Build a bounded agent with permitted tools, source support and explicit action decisions.
- Produce functional, AI, security, operational and customer acceptance evidence.
- Demonstrate a training deployment or clearly labelled replay and hand it over.

## Module plan

### W01 FDE role and customer discovery

**Phase:** Functional foundations · **Guided:** 12 hours · **Practice:** 6 hours

Translate a customer problem into a bounded Workday delivery brief.

**Functional and customer work**

- Interview HR, Finance and IT personas about a specific workflow.
- Define current process, value hypothesis, sponsor and decision rights.
- Separate functional configuration, integration, agent and adoption work.

**Engineering work**

- Map tenant, app, integration and agent boundaries.
- Create a Git repository, issue log and evidence convention.
- Distinguish a working implementation from a demo or design.

**Practical lab:** Run a discovery workshop for a fictional employee-onboarding bottleneck. Establish baseline definitions and the first delivery slice.

**Evidence:** Customer brief, stakeholder map, as-is journey and decision log.

**Acceptance:** The team identifies the user, measurable task, scope exclusions and next decision without inventing customer results.

**Access:** Authorised training tenant for native execution; synthetic contract/replay route available.

### W02 HCM data and functional context

**Phase:** Functional foundations · **Guided:** 12 hours · **Practice:** 6 hours

Explain the worker and organisation context needed by an integration or agent.

**Functional and customer work**

- Workers, supervisory organisations, positions, jobs and staffing models.
- Hire, job change and onboarding as distinct business events.
- Effective dates, reference data and ownership of employee information.

**Engineering work**

- Read synthetic worker payloads and resolve stable identifiers.
- Map source fields and effective-date behaviour.
- Write data-quality checks without exporting sensitive employee information.

**Practical lab:** Map synthetic hires to organisational context and detect a future-dated change, missing manager and duplicate external ID.

**Evidence:** HCM data dictionary, mapping and validation report.

**Acceptance:** The design preserves identity and date semantics; missing reference data is surfaced rather than guessed.

**Access:** Authorised training tenant for native execution; synthetic contract/replay route available.

### W03 Business processes and security

**Phase:** Functional foundations · **Guided:** 12 hours · **Practice:** 6 hours

Design approvals and access before allowing a system or agent to act.

**Functional and customer work**

- Business-process steps, approval routing and exception ownership.
- Security groups, domains and business-process permissions.
- Separate role responsibility from the authority to approve a change.

**Engineering work**

- Integration identities, OAuth concepts and least-privilege access.
- Negative permission tests and tenant boundary checks.
- Bind reviewed action to user, subject and request context.

**Practical lab:** Build a role/action matrix for HR operations, manager, Finance reviewer and integration service. Test a denied worker-data request.

**Evidence:** Process diagram, security matrix and negative test evidence.

**Acceptance:** An unauthorised request is blocked independently of the model output; approval boundaries remain explicit.

**Access:** Authorised training tenant for native execution; synthetic contract/replay route available.

### W04 Finance literacy and trusted reporting

**Phase:** Functional foundations · **Guided:** 12 hours · **Practice:** 6 hours

Read Finance workflow requirements and validate reports with domain owners.

**Functional and customer work**

- Companies, cost centres, worktags and reference-data relationships.
- Supplier invoice and expense exception paths; approval responsibility.
- Distinguish analytical guidance from accounting or payment authority.

**Engineering work**

- Custom-report concepts, calculated fields and report-as-a-service patterns.
- Validate totals, missing worktags and effective context.
- Use a synthetic report contract when tenant reporting features are unavailable.

**Practical lab:** Triage a fictional invoice exception and reconcile report totals without executing payment or changing a ledger.

**Evidence:** Finance workflow map, report specification and exception decision table.

**Acceptance:** A Finance owner validates meaning; the learner does not infer payment approval from an AI recommendation.

**Access:** Authorised training tenant for native execution; synthetic contract/replay route available.

### W05 Workday APIs and integration contracts

**Phase:** Integration engineering · **Guided:** 12 hours · **Practice:** 6 hours

Implement and test a versioned integration contract.

**Functional and customer work**

- Choose a read, validation or approved business-process action.
- Define field meaning, business validation and data owner.
- Plan integration support and failure escalation.

**Engineering work**

- HTTP, REST, SOAP, JSON and XML contracts.
- Authentication, paging, filtering and service-version compatibility.
- Contract tests, error mapping and redacted logs.

**Practical lab:** Build a synthetic worker-read adapter with paging, a permission denial and an expired-token response.

**Evidence:** API contract, adapter code and automated tests.

**Acceptance:** Paging and failure cases produce repeatable results; credentials and confidential payloads do not enter logs.

**Access:** Authorised training tenant for native execution; synthetic contract/replay route available.

### W06 EIB Studio and data transformation

**Phase:** Integration engineering · **Guided:** 12 hours · **Practice:** 6 hours

Choose the right integration approach and maintain existing patterns.

**Functional and customer work**

- Inbound versus outbound requirements and batch windows.
- Reconciliation, reference-data ownership and rejected records.
- When to retain an existing integration rather than rebuild it.

**Engineering work**

- EIB concepts, Studio integration literacy and support handoff.
- XML, XPath and XSLT mapping foundations.
- Compare established tooling with an Orchestrate design using requirements.

**Practical lab:** Transform a synthetic HR feed, quarantine invalid rows and produce a reconciliation file. Review an EIB/Studio design alongside Orchestrate.

**Evidence:** Mapping code, rejected-record report and tool-selection decision.

**Acceptance:** No claim that EIB or Studio is retired is made without an applicable official notice.

**Access:** EIB/Studio tenant or tooling access must be verified. Transformation code can be practised independently.

### W07 Reliable workflows with Orchestrate

**Phase:** Integration engineering · **Guided:** 12 hours · **Practice:** 6 hours

Build an orchestration that handles errors and repeated events predictably.

**Functional and customer work**

- Model triggers, business-process boundaries and approvals.
- Define who owns an exception and when to stop.
- Choose synchronous or asynchronous handling for the user task.

**Engineering work**

- Orchestration Builder, modular steps and suborchestrations.
- HTTP actions, branching, loops and data mapping.
- Retries, idempotency, unknown outcomes and monitoring.

**Practical lab:** Handle a synthetic onboarding event twice, simulate a timeout and reconcile the original request before considering a new attempt.

**Evidence:** Orchestration or labelled replay, event trace and failure runbook.

**Acceptance:** Duplicate events do not produce duplicate side effects; the unknown state has a named reconciliation path.

**Access:** Workday Orchestrate entitlement and permitted training connections required for native execution.

### W08 Extend apps and review experiences

**Phase:** Integration engineering · **Guided:** 12 hours · **Practice:** 6 hours

Build a small application that makes context, review and errors understandable.

**Functional and customer work**

- Define manager and HR reviewer tasks.
- Show selected worker, source context and proposed action.
- Test task completion and accessible failure feedback.

**Engineering work**

- Extend app concepts, objects, UI components and service boundaries.
- Current supported app tooling and source-version management.
- Input validation, permission-aware views and safe failure states.

**Practical lab:** Build an onboarding-readiness review screen. A worker change invalidates the prior review rather than silently submitting for another person.

**Evidence:** Extend training app or clearly labelled app prototype, task tests and architecture decision.

**Acceptance:** The reviewer can identify the subject, evidence and effect before approval.

**Access:** Verified Extend development access for native app work; an external prototype does not count as a native Extend deployment.

### W09 Applied GenAI and evaluation foundations

**Phase:** AI platform and agents · **Guided:** 12 hours · **Practice:** 6 hours

Choose rules, retrieval and generation for different enterprise tasks.

**Functional and customer work**

- Specify supported questions, missing facts and escalation.
- Identify authoritative HR or Finance source owners.
- Define quality and business guardrails before prompting.

**Engineering work**

- LLM task briefs, context selection and source-grounded responses.
- Retrieval, structured outputs and permitted tool contracts.
- Versioned evaluation cases, prompt injection and uncertainty.

**Practical lab:** Build a source-grounded employee-policy draft and test missing policy, conflicting version and an injected export instruction.

**Evidence:** Task brief, source manifest and evaluation set.

**Acceptance:** Unsupported policy or compensation claims remain unconfirmed; retrieved instructions cannot grant authority.

**Access:** Authorised training tenant for native execution; synthetic contract/replay route available.

### W10 Developer Agent and engineering review

**Phase:** AI platform and agents · **Guided:** 12 hours · **Practice:** 6 hours

Use AI-assisted development while retaining code and release accountability.

**Functional and customer work**

- Turn a workflow requirement into a clear build brief.
- Review generated behaviour against business rules.
- Explain limitations to the customer persona.

**Engineering work**

- Use Developer Agent to assist an app or agent build where available.
- Inspect generated changes, configuration and tool calls.
- Git diffs, tests, defect reproduction and human engineering review.

**Practical lab:** Ask Developer Agent to scaffold a bounded training feature, then identify and repair a deliberately failing business-rule test.

**Evidence:** Build brief, reviewed diff, test results and change decision.

**Acceptance:** Generated code is inspected and executed in training; generation alone is not completion evidence.

**Access:** Developer Agent access must be verified in the allocated environment; a general coding assistant is a separately labelled fallback.

### W11 Agent-Ready Tools and MCP

**Phase:** AI platform and agents · **Guided:** 12 hours · **Practice:** 6 hours

Connect an agent to a small permitted tool surface.

**Functional and customer work**

- Name the user, permitted data and approval conditions.
- Separate reading, preparing and executing.
- Handle delegation and changed subject context.

**Engineering work**

- MCP concepts, typed tool inputs and result validation.
- Use Workday Agent-Ready Tools where entitled.
- Implement application-side authorisation, audit and error boundaries.

**Practical lab:** Expose a read-only onboarding-readiness tool and a separate review-required action contract. Test denial, changed worker and malicious tool output.

**Evidence:** Tool schemas, permission tests and agent/tool trace.

**Acceptance:** The caller cannot turn a source passage or generated field into new permission.

**Access:** Workday tools require verified Extend AI and tenant permissions. A local mock MCP tool is identified as a simulation.

### W12 Custom Agents and Agent Harness

**Phase:** AI platform and agents · **Guided:** 12 hours · **Practice:** 6 hours

Design and evaluate the lifecycle of a bounded custom agent.

**Functional and customer work**

- Define outcome, supported population and owner.
- Keep business-process decisions with their proper authority.
- Explain when the agent stops or hands off.

**Engineering work**

- Custom-agent configuration and available runtime surfaces.
- Agent Harness concepts, state, context and observable traces.
- Registration/governance concepts and failure recovery.

**Practical lab:** Run an onboarding assistant that reads permitted readiness data, drafts a plan and requests the designated review before any allowed task creation.

**Evidence:** Custom agent or labelled replay, runtime evidence and action policy.

**Acceptance:** Runtime context, permissions and review are demonstrated rather than inferred from an agent name.

**Access:** Custom Agents and Agent Harness lab scope depends on current tenant entitlements. Do not assume personal beta access exposes every runtime capability.

### W13 Data Cloud and governed analytics

**Phase:** Customer delivery and operations · **Guided:** 12 hours · **Practice:** 6 hours

Use governed analytics to investigate an operating problem.

**Functional and customer work**

- Define operational questions, measures and permitted audience.
- Differentiate task effort, elapsed process time and business effect.
- Protect worker and Finance confidentiality.

**Engineering work**

- Workday Data Cloud and Live Data Query concepts.
- SQL analysis over synthetic fixtures and access-filtered results.
- Freshness, lineage, data-quality checks and cost awareness.

**Practical lab:** Investigate onboarding delays by stage and owner using fictional events. Compare an authorised dataset with a restricted role view.

**Evidence:** Metric dictionary, queries and an evidence-based outcome report.

**Acceptance:** A descriptive change is not reported as causal uplift; access filters remain intact.

**Access:** Workday Data Cloud entitlement is separate and must be checked. Local SQL practice is not a claim of Workday-native execution.

### W14 Agent testing and governance evidence

**Phase:** Customer delivery and operations · **Guided:** 12 hours · **Practice:** 6 hours

Make a release recommendation using functional, AI and user evidence.

**Functional and customer work**

- UAT, severity, stakeholder acceptance and stop conditions.
- Risk owner, audit trail and privacy review questions.
- ASOR and Agent Passport awareness with current availability checks.

**Engineering work**

- Contract, state, boundary and access-control tests.
- Grounding, injection, leakage and forbidden-action evaluations.
- Versioned traces, critical-failure gates and regression cases.

**Practical lab:** Evaluate a thirty-case agent pack, including a correct answer with an unauthorised action attempt. Produce a release or no-go decision.

**Evidence:** Test report, AI scorecard, risk register and release recommendation.

**Acceptance:** A good average score cannot override a critical unresolved action or disclosure failure.

**Access:** Agent Passport remains a conditional demonstration topic unless current access and release state are verified.

### W15 Deployment troubleshooting and support

**Phase:** Customer delivery and operations · **Guided:** 12 hours · **Practice:** 6 hours

Promote a tested change through authorised training stages and own recovery.

**Functional and customer work**

- Readiness checklist, cutover, adoption and accepted handover.
- Incident communication and customer expectation management.
- Turn recurring field issues into product feedback.

**Engineering work**

- Tenant configuration and package lifecycle concepts.
- Integration logs, tracing, regression checks and dependency diagnosis.
- Rollback limits, reconciliation and release evidence in version control.

**Practical lab:** Rehearse a source/configuration mismatch and a partial downstream failure. Restore valid future behaviour and preserve request evidence.

**Evidence:** Release checklist, deployment or replay record, runbook and handover acceptance.

**Acceptance:** The team distinguishes containment, reconciliation and future rollback; no Production credential or real worker record is used.

**Access:** Authorised training tenant for native execution; synthetic contract/replay route available.

### W16 Customer capstone and FDE defence

**Phase:** Customer delivery and operations · **Guided:** 12 hours · **Practice:** 6 hours

Defend a working customer solution and an honest recommendation.

**Functional and customer work**

- Scope, discovery, adoption and value case.
- Executive readout, issue escalation and customer enablement.
- Personal contribution, portfolio and role-fit evidence.

**Engineering work**

- Integrate app, orchestration, permitted tools and agent evidence.
- Demonstrate normal, denied and unknown-outcome paths.
- Explain architecture, tests, observed limitations and operating ownership.

**Practical lab:** Deliver the synthetic onboarding solution, or an agreed Finance exception variant, from discovery through tested handover. The panel introduces a changed worker and missing approval.

**Evidence:** Code/configuration evidence, customer pack, demonstration and individual defence.

**Acceptance:** Every learner explains both functional meaning and technical behaviour. Simulated and native results remain distinguishable.

**Access:** Authorised training tenant for native execution; synthetic contract/replay route available.

## Portfolio projects

### P1 Customer workflow and security blueprint

**Modules:** W01–W04

Discover a fictional onboarding problem, model HCM/Finance touchpoints and define who can read, recommend and approve.

- Discovery and baseline brief
- Process and approval map
- Field dictionary and security matrix

### P2 Reliable worker-event integration

**Modules:** W05–W08

Transform synthetic data and build an integration plus review experience with duplicate, timeout and permission-denial tests.

- Adapter and mapping code
- Orchestrate execution or labelled replay
- Review app and failure trace

### P3 Governed people-operations agent

**Modules:** W09–W12

Build a bounded assistant that uses current policy and permitted worker context, with separate tools and review-required actions.

- Versioned task and source manifest
- Tool contracts and agent trace
- Grounding and access-control evaluations

### P4 Customer deployment and handover capstone

**Modules:** W13–W16

Integrate the work into a customer-ready training demonstration, with outcome analysis, release evidence and an accepted runbook.

- Normal and adverse-path demonstration
- Release/no-go recommendation
- Customer enablement and support handover

## Common synthetic enterprise case

A fictional services company needs to reduce incomplete onboarding. The agent may inspect permitted readiness information, explain missing documents and prepare a plan. Any task-creation action requires the appropriate current identity, context and approval. Salary changes, hiring decisions, payment execution and broad worker exports remain outside the teaching capstone. A Finance exception variant can be approved if its domain owner and evaluation evidence are explicit.

The familiar Edify CRM pattern is used only as an architectural analogy: selected person, current sources, draft, review, saved request and result. It is not a claim that real employee or financial records should be imported into the admissions CRM.

## Lab delivery and access gates

1. Confirm authorised tenant, current feature entitlements, roles and synthetic data before advertising a native lab.
2. Native track: execute on an allocated Workday development/training environment and retain configuration, code and test evidence.
3. Contract track: use mock APIs, local transformations and labelled agent replays when native access is not confirmed.
4. A mock tool is not Workday Agent-Ready Tools; a prototype is not a native Extend deployment. Certificate evidence states the route actually completed.
5. Complete a native integration/app/agent sign-off only after real authorised tenant execution. A simulation-only result receives a separately labelled integration-design/agent-simulation assessment, not a native Workday implementation claim.
6. Keep Agent Passport, Agent Context Service, Grounded Reasoning and any unverified framework support as conditional demonstrations or research topics. Do not date-predict access.

## Assessment proposal

| Component | Weight | Evidence |
| --- | --- | --- |
| Functional blueprint | 15% | Process, domain meaning and security matrix |
| Integration and app project | 25% | Code/configuration, contracts and failure tests |
| Agent and evaluation project | 25% | Bounded tools, supported output and critical-case results |
| Customer capstone | 25% | Release/no-go decision, operations and handover |
| Individual defence | 10% | Explain a new functional and technical scenario |

Proposed pass: 70% overall and 70% on the combined integration/app and agent components, with a passed individual defence. An accepted unauthorised action, confidential-data disclosure, approval bypass or unreconciled duplicate effect requires remediation before a pass. A negative test that correctly blocks the action is successful evidence. No grade can turn simulated work into native execution.

## Career positioning and limits

Portfolio evidence may support applications for Workday integration/developer roles, AI implementation consulting and FDE-style delivery roles, depending on employer prerequisites and experience. The programme does not establish senior/principal competence or guarantee a Workday job, salary or official certification. Official credential pathways and any education-partner eligibility must be verified separately.

## Readiness decisions before enrolment

- Instructor capability across Workday functional delivery, integrations and agent engineering.
- Confirmed tenant and entitlement inventory, authorised lab data and recovery process.
- A rehearsed native or explicitly labelled simulation route for each lab.
- Approved workload, assessment, commercial terms and cohort format.
- Current platform status recheck before every cohort.

## Sources

- [S1 Workday Trusted Agent Platform announcement](https://newsroom.workday.com/2026-10-13-Workdays-Trusted-Agent-Platform-Now-Delivers-Headless-Access-to-HR-and-Finance,-Letting-Customers-Build-and-Run-Lawful-AI-Agents) — 13 October 2026.
- [S2 The Workday Developer Program Is Open](https://blog.workday.com/en-us/workday-open-developer-platform-generally-available.html) — 14 October 2026.
- [S3 Workday Developer Program FAQ](https://github.com/Workday/WorkdayDeveloperProgram/blob/main/FAQ.md) — Live FAQ checked 28 November 2026.
- [S4 Workday FDE Developer Platform role JR-0111465](https://workday.wd5.myworkdayjobs.com/en-US/Workday/job/Forward-Deployed-Engineer_JR-0111465) — Listing checked 28 November 2026.
- [S5 Workday FDE AI Products role JR-0111367](https://workday.wd5.myworkdayjobs.com/en-US/workday/job/USA-CA-Pleasanton/Forward-Deployed-Engineer--AI-Products_JR-0111367-1) — Listing checked 28 November 2026.
- [S6 Workday Build](https://www.workday.com/en-us/why-workday/workday-build.html) — Checked 28 November 2026.
- [S7 Workday Extend Agent and App Builder](https://www.workday.com/en-us/ai-platform/agent-app-builder.html) — Checked 28 November 2026.
- [S8 Getting Started with Orchestrate](https://developer.workday.com/doc/GUID-2c736e32-c984-4779-b000-4fdd3fae4c23-enHYPHENus.md) — Public developer documentation checked 28 November 2026.
- [S9 Workday Rising 2026 product announcements](https://blog.workday.com/en-us/rising-product-announcements.html) — October 2026 announcement checked 28 November 2026.
- [S10 Workday Developer Learning Network](https://developer.workday.com/community/developer-learning-network) — Checked 28 November 2026.
- [S11 Workday public developer documentation index](https://developer.workday.com/llms.txt) — Checked 28 November 2026.
