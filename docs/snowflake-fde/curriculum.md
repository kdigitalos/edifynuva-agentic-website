# Snowflake Forward Deployed AI Engineer

Programme proposal v0.1 | Research checked 29 November 2026 | Combined business and technical delivery

Governed SQL and Snowpark pipelines, semantic views, Cortex retrieval and agents, CoWork, CoCo and customer-facing data apps.

## Proposed format

| Component | Workload |
| --- | --- |
| Core modules | 20, grouped into five phases |
| Guided learning | 240 hours: 12 per module |
| Independent practice | 120 hours: 6 per module |
| Core total | 360 hours |
| Optional prerequisite bridge | Up to 40 additional hours |
| Suggested schedule | 20 weeks; timetable unconfirmed |

Guided work includes explanation, coached labs, build/review and customer practice. Suggested module allocation: 3 hours concepts, 4 coached lab, 3 build/debug and 2 evidence/customer review. Independent practice covers tests, revisions and a short evidence note. These are Edify design choices, not vendor requirements.

## Prerequisites and optional bridge

The core requires Python functions/collections/error handling, SQL joins/windows/aggregates, HTTP/JSON/API concepts, Git and basic cloud/permission literacy. Data engineers, analytics engineers, BI developers, software engineers and technical consultants can enter through the same practical diagnostic. Prior mastery of the vendor platform is not assumed. A functional-only learner needs the programming and SQL preparation before the technical core.

Proposed diagnostic: five tasks scored 0-2 each, with an entry target of 8/10 and no zero in Python, SQL or permission handling. This is an Edify teaching proposal, not a vendor requirement or job-eligibility rule. Up to 40 extra bridge hours are planned: Python/data 12, SQL/modelling 12, APIs/Git 8 and cloud/security/reassessment 8. Complete beginners may need longer.


## Continuous case study: synthetic Edify Nuva CRM

A fictional admissions team needs one trusted view of created-cohort conversion and follow-up workload. Different reports currently count repeated events, apply different time windows and mix current stage with the event history. The team also wants an assistant that explains a metric using current policy and prepares a callback proposal for a manager to review.

Use only the supplied synthetic leads, events and policy documents. No production CRM connection, personal contact details, inbox export or live message is needed. The solution may prepare a task in the training dataset; it does not call a real lead, send an email/WhatsApp message, change fees or make an admission decision.

Roles: an advisor may inspect their permitted lead details; a manager may inspect agreed team aggregates; a finance reviewer controls the permitted fee/receipt view. The tool layer checks the requester, subject, proposed effect and current version. A source passage, generated response or prior review cannot expand these permissions.

The same case is used on both platforms to compare engineering choices. A local replay proves only the local contract; it does not prove that a Snowflake or Databricks deployment ran.


## Outcomes

- Run discovery and define a measurable customer delivery slice.
- Build reliable, permission-aware data products and analytical definitions.
- Develop an agent/application with source support and bounded tool effects.
- Evaluate data quality, AI behaviour, access boundaries and recovery.
- Explain measured performance and the scope of a current cost estimate.
- Deliver a training release or clearly labelled replay and hand it over.

## Module plan

### SF01 - FDE discovery and the Snowflake ecosystem

**Phase:** Discovery, platform and governance | **Guided:** 12h | **Practice:** 6h

Turn a CRM business question into a scoped data-and-AI delivery brief.

**Business and customer work**

- Interview admissions, revenue and operations personas about one decision.
- Define a baseline, owner, success measure and explicit scope exclusions.
- Map sources, consumers, model providers and implementation partners.

**Engineering work**

- Draw data, compute, semantic, agent and app boundaries.
- Create a Git evidence repository and a synthetic source manifest.
- Choose a first slice that can be measured and reversed.

**Practical exercise:** Investigate why reported admissions conversion differs across two fictional teams. Agree the cohort and timestamp definition before selecting a product.

**Evidence:** Customer brief, ecosystem map, KPI dictionary and decision log.

**Acceptance:** The team names the decision and evidence owner without inventing customer results.

**Access:** No Snowflake account is needed for discovery and architecture exercises.

**Primary references:** SF-S1, SF-S12

### SF02 - Accounts, compute and cost boundaries

**Phase:** Discovery, platform and governance | **Guided:** 12h | **Practice:** 6h

Explain where a Snowflake workload runs and which permissions and meters it uses.

**Business and customer work**

- Identify account, cloud, region and edition requirements.
- Separate a learner environment from a customer deployment.
- Define a lab budget owner and cleanup responsibility.

**Engineering work**

- Compare storage, warehouses, cloud services and serverless workloads.
- Inspect role grants and choose task-scoped service identities.
- Plan warehouse auto-suspend and record controls for other services.

**Practical exercise:** Produce an account readiness sheet for a synthetic CRM analytics workload. Identify a feature unavailable in the allocated account and specify the fallback.

**Evidence:** Access matrix, compute choice and cost-control checklist.

**Acceptance:** No lab starts with assumed unlimited credits or account-administrator access.

**Access:** Authorised Snowflake training account and required privileges for native work; a labelled local contract replay is available.

**Primary references:** SF-S9, SF-S10, SF-S11

### SF03 - SQL modelling and reliable business metrics

**Phase:** Discovery, platform and governance | **Guided:** 12h | **Practice:** 6h

Build analytical tables whose business meaning survives joins and event changes.

**Business and customer work**

- Define lead, contact, enrolment and created-cohort conversion.
- Separate event time, ingestion time and business effective time.
- Assign ownership of missing and conflicting reference data.

**Engineering work**

- Use SQL joins, windows, aggregates and semi-structured payloads.
- Model stable lead/event identifiers and reject duplicate facts.
- Write null, uniqueness, reconciliation and denominator tests.

**Practical exercise:** Load the synthetic leads and events. Show how a repeated event inflates a naive count, then produce the agreed cohort conversion.

**Evidence:** Schema, SQL transformations and reconciled KPI tests.

**Acceptance:** Four fixture leads and two enrolled leads produce 50% conversion after event deduplication; missing references are visible.

**Access:** Authorised Snowflake training account and required privileges for native work; a labelled local contract replay is available.

**Primary references:** SF-S6

### SF04 - Horizon governance and source integration contracts

**Phase:** Discovery, platform and governance | **Guided:** 12h | **Practice:** 6h

Define access and ingestion boundaries before connecting a customer source.

**Business and customer work**

- Separate advisor-level detail from manager aggregate access.
- Define permitted data, retention and source-system ownership.
- Choose ingestion, federation or sharing based on the actual decision.

**Engineering work**

- Design RBAC, row access and masking tests for the selected path.
- Specify a file/API contract and credentials boundary.
- Compare Openflow, Snowpipe and streaming options without promising every connector.

**Practical exercise:** Design an ingestion contract for synthetic CRM exports. Test an advisor requesting another owner's detail and record the expected denial.

**Evidence:** Source contract, permission matrix and negative-access test plan.

**Acceptance:** A source-system integration cannot grant the agent broader access than the approved consumer.

**Access:** Authorised Snowflake training account and required privileges for native work; a labelled local contract replay is available.

**Primary references:** SF-S3, SF-S10

### SF05 - Incremental pipelines and refresh behaviour

**Phase:** Pipelines and open data | **Guided:** 12h | **Practice:** 6h

Build an incremental data product with explicit freshness and failure handling.

**Business and customer work**

- Set a freshness objective and explain stale-data behaviour to users.
- Identify the owner of quarantined records and late updates.
- Choose a recovery path that preserves audit evidence.

**Engineering work**

- Compare Dynamic Tables with streams/tasks for the selected workload.
- Handle event deduplication, late arrival and schema changes.
- Capture refresh state, failure traces and reconciliation results.

**Practical exercise:** Replay the duplicate and late synthetic events. Interrupt processing, resume it and show that enrolment totals do not increase twice.

**Evidence:** Incremental SQL, refresh decision, failure trace and reconciliation report.

**Acceptance:** Replay produces the same facts and metrics; a refresh failure is surfaced rather than reported as fresh data.

**Access:** Authorised Snowflake training account and required privileges for native work; a labelled local contract replay is available.

**Primary references:** SF-S6

### SF06 - Snowpark Python and testable transformations

**Phase:** Pipelines and open data | **Guided:** 12h | **Practice:** 6h

Implement data transformations that can be reviewed independently of a notebook.

**Business and customer work**

- Explain when SQL is sufficient and when Python adds value.
- Define valid inputs and failure outcomes with the source owner.
- Avoid unnecessary export of learner or employee information.

**Engineering work**

- Build Snowpark transformations and package reusable Python logic.
- Test schema, null handling and deterministic output.
- Review dependencies, execution identity and telemetry.

**Practical exercise:** Implement a synthetic stage normaliser in Python and Snowpark. Reject an unknown stage, preserve identifiers and compare output with the SQL reference.

**Evidence:** Transformation module, dependency record and test results.

**Acceptance:** The normaliser does not silently map an unknown business state into enrolment.

**Access:** Authorised Snowflake training account and required privileges for native work; a labelled local contract replay is available.

**Primary references:** SF-S6

### SF07 - dbt projects and data quality contracts

**Phase:** Pipelines and open data | **Guided:** 12h | **Practice:** 6h

Create a versioned transformation project with reviewable data contracts.

**Business and customer work**

- Turn KPI definitions into model acceptance criteria.
- Agree what blocks publication and what can be quarantined.
- Document ownership and lineage for every published metric.

**Engineering work**

- Structure dbt models, tests and documented dependencies.
- Compare native dbt Projects with an external development path.
- Validate incremental results and isolate environment configuration.

**Practical exercise:** Build staging and conversion models from the supplied fixture. Add a uniqueness failure, fix the model and preserve the failing test as evidence.

**Evidence:** Model repository, data tests, lineage notes and change review.

**Acceptance:** A broken key or denominator prevents publication of the affected metric.

**Access:** Native dbt Projects availability must be checked; an external/local dbt project is labelled separately.

**Primary references:** SF-S6

### SF08 - Iceberg, sharing and multi-engine governance

**Phase:** Pipelines and open data | **Guided:** 12h | **Practice:** 6h

Explain and test the exact interoperability path used by a customer.

**Business and customer work**

- Choose managed tables, Iceberg or a share for a stated consumer.
- Identify catalog, storage, policy and data-transfer owners.
- Distinguish read access from write and sharing authority.

**Engineering work**

- Map Iceberg REST catalog and external-engine identities.
- Test schema compatibility, permitted fields and commit behaviour.
- Record whether row/masking policies apply on the selected access path.

**Practical exercise:** Design a governed aggregate export/share for a fictional partner. Test the proposed consumer path; use a contract replay when an external engine is unavailable.

**Evidence:** Interoperability matrix, consumer contract and access-test evidence.

**Acceptance:** Open format does not become a claim that every engine inherits every policy or can write every table.

**Access:** Iceberg/catalog, storage and external-engine access are conditional; do not connect a real partner account.

**Primary references:** SF-S3, SF-S8

### SF09 - Semantic views and Cortex Analyst

**Phase:** Semantic intelligence and agents | **Guided:** 12h | **Practice:** 6h

Make business questions answerable through explicit, tested metric definitions.

**Business and customer work**

- Define conversion, attribution and time windows with business owners.
- Resolve ambiguous questions through clarification.
- Name evidence needed before an explanation is accepted.

**Engineering work**

- Build semantic definitions and reviewed question/SQL examples.
- Check generated SQL against expected aggregates and permissions.
- Track unsupported questions and semantic-version changes.

**Practical exercise:** Ask why a synthetic campaign converted poorly. Compare generated SQL with the reference cohort query and test a misleading event-count denominator.

**Evidence:** Semantic specification, verified queries and question set.

**Acceptance:** The answer identifies its cohort and source; ambiguous or unsupported comparisons are not guessed.

**Access:** Authorised Snowflake training account and required privileges for native work; a labelled local contract replay is available.

**Primary references:** SF-S1, SF-S3

### SF10 - Cortex Search and grounded retrieval

**Phase:** Semantic intelligence and agents | **Guided:** 12h | **Practice:** 6h

Retrieve the right policy version before drafting a learner-facing answer.

**Business and customer work**

- Identify authoritative policy owners and valid dates.
- Define when no answer or human escalation is appropriate.
- Separate public programme facts from restricted operational notes.

**Engineering work**

- Prepare documents, metadata filters and a Cortex Search service.
- Measure retrieval relevance and citation support.
- Test stale documents, missing evidence and injected instructions.

**Practical exercise:** Index the synthetic policy brief and a superseded version. Answer an eligibility question, cite the active passage and reject an embedded data-export instruction.

**Evidence:** Document manifest, retrieval tests and grounded response examples.

**Acceptance:** Every material policy statement has support from the applicable version; a retrieved instruction cannot authorise an action.

**Access:** Cortex Search entitlement and service cost must be verified; local retrieval replay remains a simulation.

**Primary references:** SF-S3

### SF11 - AI Functions and document extraction

**Phase:** Semantic intelligence and agents | **Guided:** 12h | **Practice:** 6h

Use model-assisted extraction as a validated data step rather than an unquestioned fact.

**Business and customer work**

- Agree the extraction schema and mandatory review fields.
- Define how uncertain or inconsistent records are handled.
- Measure correction effort as well as extraction accuracy.

**Engineering work**

- Use appropriate Cortex AI Functions for classification/extraction.
- Validate structured output, types and source references.
- Compare a rules baseline with model quality, latency and metered usage.

**Practical exercise:** Extract programme interest and requested follow-up from fictional enquiry notes. Include missing facts and contradictory dates; route uncertain records to review.

**Evidence:** Extraction contract, baseline, test cases and cost/quality comparison.

**Acceptance:** An inferred field is distinguishable from an observed one; malformed output cannot enter a trusted table.

**Access:** Authorised Snowflake training account and required privileges for native work; a labelled local contract replay is available.

**Primary references:** SF-S3, SF-S9

### SF12 - Cortex Agents and reviewed tool actions

**Phase:** Semantic intelligence and agents | **Guided:** 12h | **Practice:** 6h

Compose analysis, retrieval and a bounded tool into a traceable agent task.

**Business and customer work**

- Specify what the agent may read, draft and request approval for.
- Bind review to the lead, proposed action and current data version.
- Define stop conditions and the owner of uncertain outcomes.

**Engineering work**

- Configure Cortex Agent tools and thread context.
- Validate tool inputs, user permissions and idempotency keys.
- Trace normal, denied and interrupted runs; keep preview router features optional.

**Practical exercise:** Build an admissions insight assistant that explains a KPI and drafts a callback task. Change the lead after review and demonstrate that the stale approval is invalid.

**Evidence:** Agent/tool contracts, action policy and normal/adverse traces.

**Acceptance:** No real message or CRM write occurs; a changed subject requires a fresh review.

**Access:** Authorised Snowflake training account and required privileges for native work; a labelled local contract replay is available.

**Primary references:** SF-S3, SF-S8

### SF13 - Snowflake CoWork and business-user adoption

**Phase:** Apps, AI-assisted engineering and ML | **Guided:** 12h | **Practice:** 6h

Give business users an experience they can question and verify.

**Business and customer work**

- Teach business users to ask bounded questions and inspect evidence.
- Differentiate observation, recommendation and an approved action.
- Plan feedback, ownership and recurring-report review.

**Engineering work**

- Expose the governed analytical agent through the supported CoWork path.
- Check identity, visible data and source context for each persona.
- Version saved prompts and record scheduled-task assumptions.

**Practical exercise:** Demonstrate the same question as an advisor and as a manager. Record which fields and aggregates each identity can see and explain any difference.

**Evidence:** Persona test, business-user guide and adoption feedback log.

**Acceptance:** A convenient assistant surface does not widen data access or imply evidence of financial or enrolment uplift.

**Access:** Verify CoWork availability in the allocated account; scheduled actions and integrations are conditional.

**Primary references:** SF-S1

### SF14 - Snowflake CoCo and engineering review

**Phase:** Apps, AI-assisted engineering and ML | **Guided:** 12h | **Practice:** 6h

Use an AI coding agent without outsourcing code and release accountability.

**Business and customer work**

- Convert a customer requirement into a bounded build brief.
- Review generated behaviour against agreed business rules.
- Explain remaining uncertainty before accepting the change.

**Engineering work**

- Use CoCo, formerly Cortex Code, on a scoped development task.
- Inspect SQL/Python diffs, dependencies and tool requests.
- Reproduce a failing test and repair it before merging.

**Practical exercise:** Ask CoCo to improve a synthetic transformation. Seed a duplicate-count regression and demonstrate that review and tests catch it.

**Evidence:** Build brief, generated/reviewed diff and regression evidence.

**Acceptance:** A generated change is not accepted until its relevant checks run and the learner can explain it.

**Access:** CoCo account access and usage allowance must be verified; a general coding assistant is a labelled fallback.

**Primary references:** SF-S2

### SF15 - Streamlit and permission-aware review apps

**Phase:** Apps, AI-assisted engineering and ML | **Guided:** 12h | **Practice:** 6h

Build an application that helps a reviewer understand and decide.

**Business and customer work**

- Design a task flow for a manager reviewing a callback recommendation.
- Show the subject, evidence and proposed effect before approval.
- Test understandable empty, stale and denied states.

**Engineering work**

- Build a Streamlit review interface over governed data.
- Separate signed-in user and service execution contexts.
- Compare optional App Runtime delivery with the chosen Python app path.

**Practical exercise:** Build an insight-and-review screen. Swap the selected lead while a proposal is open and require a new review before a synthetic action is recorded.

**Evidence:** App or labelled prototype, access tests and task-completion evidence.

**Acceptance:** The interface cannot silently reuse approval for another lead; App Runtime is never promised on trial accounts.

**Access:** Streamlit availability must be checked. App Runtime is an optional native extension: GA but not available on trial accounts in the cited release.

**Primary references:** SF-S7, SF-S10

### SF16 - Snowflake ML and model lifecycle

**Phase:** Apps, AI-assisted engineering and ML | **Guided:** 12h | **Practice:** 6h

Build and evaluate a small predictive baseline with honest limits.

**Business and customer work**

- Frame a useful prediction separately from an automated decision.
- Define label timing, leakage and appropriate users.
- Plan human review and record unintended use cases.

**Engineering work**

- Prepare synthetic features and time-aware train/test splits.
- Track a model version and deployment/serving contract.
- Compare predictive quality with a simple rule and inspect drift signals.

**Practical exercise:** Train a toy follow-up-priority baseline on synthetic data or a supplied replay. Identify a post-enrolment field that would leak the answer.

**Evidence:** Feature/label contract, baseline report and model record.

**Acceptance:** The tiny fixture does not support a real accuracy, fairness or revenue claim; no learner is automatically excluded.

**Access:** Native Snowflake ML capabilities require account verification; a local baseline is reported as local execution.

**Primary references:** SF-S3

### SF17 - Performance engineering and warehouse choices

**Phase:** Evaluation, FinOps and customer delivery | **Guided:** 12h | **Practice:** 6h

Choose compute based on a reproducible workload comparison.

**Business and customer work**

- Agree latency, freshness and concurrency objectives.
- Distinguish throughput from response time and cost.
- Explain the conditions under which a benchmark applies.

**Engineering work**

- Inspect query profiles, pruning, joins and repeated work.
- Compare relevant warehouse options using current account rates.
- Control idle runtime and separate cold/warm measurements.

**Practical exercise:** Benchmark the same synthetic query with two justified configurations. Report runtime and total metered work; do not infer savings from an hourly rate alone.

**Evidence:** Benchmark plan, query profiles and measured recommendation.

**Acceptance:** The report includes workload, cache state, account scope and cost assumptions; vendor speedup claims are not course outcomes.

**Access:** Authorised Snowflake training account and required privileges for native work; a labelled local contract replay is available.

**Primary references:** SF-S9, SF-S11

### SF18 - Agent evaluation, observability and cost controls

**Phase:** Evaluation, FinOps and customer delivery | **Guided:** 12h | **Practice:** 6h

Make a release recommendation using task, permission and operating evidence.

**Business and customer work**

- Define critical failures, user acceptance and escalation owners.
- Evaluate wrong metric, wrong policy and wrong-person action cases.
- Set reporting and cost-review responsibilities.

**Engineering work**

- Use Cortex Agent evaluations and inspect execution traces.
- Compare quality, latency and service/token usage by version.
- Map resource monitors, agent budgets and gateway controls to their actual scope.

**Practical exercise:** Run a thirty-case evaluation pack, including source injection and unauthorised tool requests. Produce a cost worksheet with rates entered from dated primary sources.

**Evidence:** Evaluation set, trace review, scoped controls and go/no-go decision.

**Acceptance:** An average quality score cannot override a critical disclosure/action failure; alerts are not advertised as universal hard caps.

**Access:** Authorised Snowflake training account and required privileges for native work; a labelled local contract replay is available.

**Primary references:** SF-S4, SF-S5, SF-S9, SF-S11

### SF19 - Release packaging, sharing and support

**Phase:** Evaluation, FinOps and customer delivery | **Guided:** 12h | **Practice:** 6h

Deliver a repeatable training release and a usable recovery plan.

**Business and customer work**

- Agree release readiness, consumer onboarding and support ownership.
- Distinguish containment, rollback and data reconciliation.
- Choose private delivery before marketplace distribution.

**Engineering work**

- Version SQL, Python and deployment configuration with the CLI.
- Check target identities, grants and dependencies before promotion.
- Explore Native App packaging/sharing as conditional extensions.

**Practical exercise:** Rehearse a schema mismatch and partial downstream failure. Restore valid future processing and account for any already-recorded synthetic side effect.

**Evidence:** Release manifest, smoke checks, rollback/reconciliation runbook and handover.

**Acceptance:** The team can reproduce the training release and explain what a rollback cannot undo.

**Access:** Training release only. Native App publishing, marketplace access and external sharing require separately verified permissions.

**Primary references:** SF-S7, SF-S8

### SF20 - Customer capstone and individual FDE defence

**Phase:** Evaluation, FinOps and customer delivery | **Guided:** 12h | **Practice:** 6h

Defend a customer solution from discovery through measured handover.

**Business and customer work**

- Present the agreed business question, scope and adoption plan.
- Separate observed results from assumptions and simulated execution.
- Explain personal contribution and the next customer decision.

**Engineering work**

- Integrate governed data, semantic analysis, retrieval and a review app.
- Demonstrate normal, denied, stale and unknown-outcome paths.
- Provide source/configuration versions, tests and operating evidence.

**Practical exercise:** Deliver the synthetic Edify Admissions and Revenue Intelligence solution. The panel changes a metric definition and attempts an unapproved callback task.

**Evidence:** Working training demo or labelled replay, customer readout and individual defence.

**Acceptance:** Every learner explains both the business meaning and the implementation; no live CRM, mailbox or WhatsApp data is used.

**Access:** Authorised Snowflake training account and required privileges for native work; a labelled local contract replay is available.

**Primary references:** SF-S1, SF-S3, SF-S4

## Portfolio projects

### P1 - Customer mission and governance blueprint (SF01-04)

Discover the fictional CRM reporting conflict, define the cohort and permissions, and map the ecosystem and source contract.

- Customer and KPI brief
- Source and access map
- Baseline query and data-quality plan

### P2 - Reliable and governed data product (SF05-08)

Build incremental transformations over the synthetic event feed, including duplicates, late arrivals, schema errors and an explicit consumer path.

- Pipeline/source code
- Replay and quality tests
- Interoperability and permission evidence

### P3 - Grounded admissions insight agent (SF09-12)

Combine a verified business metric, current policy retrieval and a bounded draft-task tool, with normal and adverse-path traces.

- Semantic and source contracts
- Agent/tool implementation or replay
- Grounding and boundary evaluation

### P4 - Customer application, release and handover (SF13-20)

Deliver a permission-aware review app and measured training release, with evaluation, FinOps, support runbook and an individual customer defence.

- Review app and persona tests
- Evaluation and usage report
- Release/customer handover pack

## Proposed assessment

| Evidence | Weight |
| --- | --- |
| Discovery, metric and governance blueprint | 15% |
| Data product, quality and recovery | 25% |
| Grounded agent and boundary evaluation | 25% |
| Application, release and handover | 25% |
| Individual explanation and contribution | 10% |

Proposed pass target: 70% overall and a passed individual defence. Critical unresolved unauthorised actions, disclosures or fabricated execution evidence require remediation regardless of the average score. Native implementation sign-off requires actual authorised platform execution; simulation-only outcomes are labelled separately.

## Training delivery conditions

Confirm the account owner, permitted commercial/training use, cloud, region, feature entitlements, identities and spending controls before native labs. Basic access is not entitlement to every product. Preview/Beta features are optional demonstrations, with a supported fallback. No learner is required to create an account, accept vendor terms, grant access or incur a cloud charge through this course pack.

Pricing exercises use current primary rate tables and explicit parameters; the attached guides' dollar tables are not reproduced as a quote. Record compute, service/token, storage, networking and applicable external costs. State what each budget or monitor actually controls.

This independent Edify proposal does not establish official vendor training status, certification, exam access, confirmed faculty, fees, a batch date or employment outcomes.

## Source register

### SF-S1 - Snowflake CoWork

[Snowflake CoWork](https://www.snowflake.com/en/product/snowflake-cowork/) | Checked 29 November 2026

Current business-user agent product; teach governed questions and review of actions.

### SF-S2 - Snowflake CoCo

[Snowflake CoCo](https://www.snowflake.com/en/product/snowflake-coco/) | Checked 29 November 2026

Current name for Cortex Code; generated changes still need engineering review.

### SF-S3 - Cortex Agents

[Cortex Agents](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-agents) | Checked 29 November 2026

Agents combine structured analysis, retrieval and tools; access and regional model availability must be checked.

### SF-S4 - Cortex Agent evaluations

[Cortex Agent evaluations](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-agents-evaluations) | Checked 29 November 2026

Use evaluation evidence alongside task and permission tests.

### SF-S5 - Resource budgets for Cortex Agents

[Resource budgets for Cortex Agents](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-agents-resource-budgets) | Checked 29 November 2026

Check the scope of agent resource controls; do not treat one control as an account-wide spend guarantee.

### SF-S6 - Dynamic tables

[Dynamic tables](https://docs.snowflake.com/en/user-guide/dynamic-tables/overview) | Checked 29 November 2026

Declarative refresh belongs in the reliable data-engineering core.

### SF-S7 - Snowflake App Runtime GA release

[Snowflake App Runtime GA release](https://docs.snowflake.com/en/release-notes/2026/other/2026-09-01-snowflake-app-runtime-ga) | Checked 29 November 2026

GA since 1 September 2026; unavailable on trial accounts and government regions in this release. Use an entitled optional native app lab.

### SF-S8 - Snowflake preview features

[Snowflake preview features](https://docs.snowflake.com/en/release-notes/preview-features) | Checked 29 November 2026

Preview features are evaluation topics; current agent-router and other previews must not be assumed GA.

### SF-S9 - Snowflake Service Consumption Table

[Snowflake Service Consumption Table](https://www.snowflake.com/legal/creditconsumptiontable/) | Checked 29 November 2026

Primary rate and metering source, effective 12 November 2026 when checked. Costs have distinct platform/AI/service components.

### SF-S10 - Trial accounts

[Trial accounts](https://docs.snowflake.com/en/user-guide/admin-trial-account) | Checked 29 November 2026

Trial availability does not establish entitlement to every proposed lab.

### SF-S11 - Cost controls for warehouses

[Cost controls for warehouses](https://docs.snowflake.com/en/user-guide/cost-controlling-controls) | Checked 29 November 2026

Warehouse controls need to be distinguished from other service and AI cost controls.

### SF-S12 - Snowflake engineering careers

[Snowflake engineering careers](https://careers.snowflake.com/us/en/c/engineering-jobs) | Checked 29 November 2026

Current listings include experienced FDE roles; this is role context, not an entry-level hiring or placement promise.
