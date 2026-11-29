# Databricks Forward Deployed AI Engineer

Programme proposal v0.1 | Research checked 29 November 2026 | Combined business and technical delivery

SQL and PySpark engineering on Lakeflow, Unity Catalog, AI Search, MLflow, Agent Bricks, Genie, Lakebase and governed applications.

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

### DB01 - FDE discovery and the customer mission

**Phase:** Discovery, platform and governance | **Guided:** 12h | **Practice:** 6h

Scope a customer outcome and the smallest testable delivery slice.

**Business and customer work**

- Interview admissions, sales and operations personas.
- Define a business baseline, decision owner and acceptance criteria.
- Distinguish migration, analytics, agent and adoption work.

**Engineering work**

- Draw source, lakehouse, serving, agent and app boundaries.
- Create a source-controlled evidence repository.
- Map dependencies and the first reversible demonstration.

**Practical exercise:** Reconcile conflicting synthetic CRM conversion reports and agree a cohort definition before proposing a lakehouse solution.

**Evidence:** Customer brief, stakeholder map, metric contract and decision log.

**Acceptance:** The mission names a decision and evidence owner without claiming guaranteed customer uplift.

**Access:** No Databricks workspace is required for discovery exercises.

**Primary references:** DB-S1

### DB02 - Lakehouse, workspaces and compute

**Phase:** Discovery, platform and governance | **Guided:** 12h | **Practice:** 6h

Explain execution, storage and charging boundaries in a proposed workspace.

**Business and customer work**

- Identify the selected cloud, region and training account.
- Choose a learning path suited to actual permissions and terms.
- Define environment ownership and cleanup responsibilities.

**Engineering work**

- Compare Spark, Photon, SQL warehouses, classic and serverless compute.
- Separate workspace resources from account-level administration.
- Inspect availability and consumption assumptions before starting workloads.

**Practical exercise:** Produce an environment-readiness sheet. Identify which tasks cannot be demonstrated in the allocated Free Edition or training workspace.

**Evidence:** Environment map, entitlement checklist and cost assumptions.

**Acceptance:** No learner is promised custom clusters, enterprise controls or unlimited free compute.

**Access:** Authorised Databricks training workspace with relevant feature access; a labelled local replay is available. Free Edition eligibility and limits require separate verification.

**Primary references:** DB-S5, DB-S13

### DB03 - Python, SQL and analytical modelling

**Phase:** Discovery, platform and governance | **Guided:** 12h | **Practice:** 6h

Build a tested transformation whose counts and time semantics are explicit.

**Business and customer work**

- Define lead, event, contact and enrolment facts.
- Agree cohort dates, event time and ingestion time.
- Assign missing-reference and data-quality ownership.

**Engineering work**

- Use Python, SQL joins, windows and aggregations.
- Preserve stable identifiers and validate schema/types.
- Compare a reference SQL result with a DataFrame transformation.

**Practical exercise:** Use the supplied synthetic fixture to calculate created-cohort conversion. Demonstrate why duplicate events and an inner join can mislead.

**Evidence:** Schema, SQL/DataFrame implementation and reconciliation tests.

**Acceptance:** Four fixture leads and two enrolled leads yield 50% after deduplication; unmatched reference data remains visible.

**Access:** Authorised Databricks training workspace with relevant feature access; a labelled local replay is available. Free Edition eligibility and limits require separate verification.

**Primary references:** DB-S10

### DB04 - Unity Catalog and permission boundaries

**Phase:** Discovery, platform and governance | **Guided:** 12h | **Practice:** 6h

Design governance around the actual data and application access paths.

**Business and customer work**

- Separate advisor detail, manager aggregate and finance access.
- Define permitted fields, retention and data ownership.
- Distinguish reading, preparing, approving and executing.

**Engineering work**

- Map catalogs, schemas, tables, volumes and service identities.
- Design grants, filters/masks and negative permission tests.
- Record storage credentials, external access and audit boundaries.

**Practical exercise:** Test a manager aggregate query and an advisor request for another owner's lead detail. Record where each enforcement check belongs.

**Evidence:** Governance matrix, access-path diagram and denied-request evidence.

**Acceptance:** A model output or source document cannot grant a new privilege.

**Access:** Authorised Databricks training workspace with relevant feature access; a labelled local replay is available. Free Edition eligibility and limits require separate verification.

**Primary references:** DB-S3, DB-S5

### DB05 - Lakeflow Connect and ingestion contracts

**Phase:** Reliable pipelines and open data | **Guided:** 12h | **Practice:** 6h

Ingest source data with clear replay, schema and credential boundaries.

**Business and customer work**

- Choose batch, CDC or push ingestion for the business need.
- Define freshness, data ownership and rejected-record handling.
- Identify which connectors require infrastructure unavailable to learners.

**Engineering work**

- Compare Lakeflow Connect, file ingestion and Zerobus Ingest.
- Validate source schemas, event IDs and input error handling.
- Plan backfill, source changes and credential isolation.

**Practical exercise:** Ingest synthetic exports and replay a duplicate batch. Design a database-CDC path as a contract when the native connector is unavailable.

**Evidence:** Ingestion contract, replay trace and connector availability record.

**Acceptance:** The source cannot produce duplicate accepted facts; Free Edition is not claimed to support classic-compute CDC gateways.

**Access:** Authorised Databricks training workspace with relevant feature access; a labelled local replay is available. Free Edition eligibility and limits require separate verification.

**Primary references:** DB-S5, DB-S10

### DB06 - Spark Declarative Pipelines on Lakeflow

**Phase:** Reliable pipelines and open data | **Guided:** 12h | **Practice:** 6h

Build an incremental pipeline with enforceable data-quality expectations.

**Business and customer work**

- Define bronze/silver/gold meaning and consumers.
- Agree publication rules and quarantine responsibility.
- Set a freshness objective and explain stale results.

**Engineering work**

- Build SQL/Python declarative transformations and dependencies.
- Use expectations and inspect a pipeline event log.
- Compare normal refresh, bad input and failed publication.

**Practical exercise:** Create cleaned event and lead-state tables. Introduce an invalid stage, quarantine it and preserve the quality failure in the evidence.

**Evidence:** Pipeline source, quality checks, dependency map and event-log review.

**Acceptance:** Bad input does not silently become trusted enrolment data.

**Access:** Authorised Databricks training workspace with relevant feature access; a labelled local replay is available. Free Edition eligibility and limits require separate verification.

**Primary references:** DB-S10

### DB07 - Streaming, late data and recoverable state

**Phase:** Reliable pipelines and open data | **Guided:** 12h | **Practice:** 6h

Process event-time data without hiding replay and lateness tradeoffs.

**Business and customer work**

- Agree acceptable lateness and correction policy.
- Identify when a metric can be final versus provisional.
- Assign ownership of failed and out-of-order events.

**Engineering work**

- Use Structured Streaming concepts, checkpoints and watermarks.
- Test deduplication, state growth and restart behaviour.
- Explain source/sink guarantees and where idempotency is still required.

**Practical exercise:** Replay the late synthetic stage event before and after the allowed window. Restart processing and compare reconciled totals with the batch reference.

**Evidence:** Streaming design, replay results and state/recovery notes.

**Acceptance:** Exactly-once is not claimed for every external side effect; late-data treatment is explicit.

**Access:** Authorised Databricks training workspace with relevant feature access; a labelled local replay is available. Free Edition eligibility and limits require separate verification.

**Primary references:** DB-S10

### DB08 - Delta, Iceberg and governed sharing

**Phase:** Reliable pipelines and open data | **Guided:** 12h | **Practice:** 6h

Choose an open-data access path and verify its compatibility and controls.

**Business and customer work**

- Choose a format and sharing mechanism for a stated consumer.
- Define schema, read/write ownership and disclosure boundaries.
- Identify downstream compatibility and data-transfer assumptions.

**Engineering work**

- Inspect Delta/Iceberg versions and catalog interfaces.
- Test the exact engine, identity and policy combination.
- Compare OpenSharing, formerly Delta Sharing, with file exports and federation.

**Practical exercise:** Prepare a synthetic aggregate for a partner. Demonstrate an allowed read and a denied detail request, or provide an explicitly labelled contract replay.

**Evidence:** Interoperability matrix, data contract and consumer test results.

**Acceptance:** Shared files or open formats do not establish universal transaction or policy equivalence across all engines.

**Access:** Authorised Databricks training workspace with relevant feature access; a labelled local replay is available. Free Edition eligibility and limits require separate verification.

**Primary references:** DB-S4, DB-S5

### DB09 - Databricks SQL, metrics and business dashboards

**Phase:** Analytics, ML and agent foundations | **Guided:** 12h | **Practice:** 6h

Publish a governed metric that an analyst can reproduce and challenge.

**Business and customer work**

- Agree conversion and campaign attribution definitions.
- Separate a descriptive trend from a causal business claim.
- Define who may view aggregate and drill-through data.

**Engineering work**

- Build a SQL query and AI/BI dashboard over curated tables.
- Use the supported metric/semantic surface in the allocated workspace.
- Validate filters, time windows and row-count reconciliation.

**Practical exercise:** Build a synthetic funnel dashboard and test two date windows. Compare every KPI with the reference query before a customer readout.

**Evidence:** Metric dictionary, dashboard, verified SQL and access tests.

**Acceptance:** A dashboard filter cannot silently change the denominator or reveal another owner's detail.

**Access:** Authorised Databricks training workspace with relevant feature access; a labelled local replay is available. Free Edition eligibility and limits require separate verification.

**Primary references:** DB-S4, DB-S13

### DB10 - AI Search and document intelligence

**Phase:** Analytics, ML and agent foundations | **Guided:** 12h | **Practice:** 6h

Retrieve and extract evidence without treating generated text as source truth.

**Business and customer work**

- Choose authoritative policy versions and escalation conditions.
- Define required extraction fields and uncertain outcomes.
- Separate public facts from restricted operational notes.

**Engineering work**

- Build the supported AI Search index and metadata filters.
- Compare retrieval relevance with a simple baseline.
- Validate document extraction output and test injected instructions.

**Practical exercise:** Use the fictional policy brief to answer a programme question with a source reference. Include an outdated policy and an unsupported question.

**Evidence:** Document manifest, extraction schema and retrieval/evidence tests.

**Acceptance:** Every material answer is supported; missing or conflicting evidence is surfaced rather than invented.

**Access:** AI Search endpoint/index type and document-function access must be checked; Free Edition has endpoint and index limitations.

**Primary references:** DB-S9, DB-S5

### DB11 - MLflow and a predictive-model baseline

**Phase:** Analytics, ML and agent foundations | **Guided:** 12h | **Practice:** 6h

Evaluate a predictive model separately from an autonomous business decision.

**Business and customer work**

- Define a useful prioritisation task and its label timing.
- Identify leakage and unintended exclusion risks.
- Plan a reviewer and a reasonable baseline.

**Engineering work**

- Prepare synthetic features and time-aware test data.
- Track experiments, model versions and serving inputs.
- Compare a model with a simple rule and report limitations.

**Practical exercise:** Create a toy follow-up-priority model or supplied replay. Identify fields recorded after enrolment that would leak the result.

**Evidence:** Feature/label contract, experiment record and baseline comparison.

**Acceptance:** The tiny fixture does not justify real accuracy, fairness or revenue claims, and no learner is automatically excluded.

**Access:** Authorised Databricks training workspace with relevant feature access; a labelled local replay is available. Free Edition eligibility and limits require separate verification.

**Primary references:** DB-S11, DB-S12

### DB12 - Agent Bricks runtime, tools and state

**Phase:** Analytics, ML and agent foundations | **Guided:** 12h | **Practice:** 6h

Build a bounded agent whose execution and state can be inspected.

**Business and customer work**

- Specify supported questions and permitted tool effects.
- Define where the agent stops for review.
- Separate interaction history, durable memory and deletion obligations.

**Engineering work**

- Use the current Agent Bricks development path and runtime.
- Connect typed tools/MCP and inspect execution traces.
- Demonstrate durable execution/state only where entitlement and release status are verified.

**Practical exercise:** Build an insight assistant that answers a KPI question and drafts a callback task. Interrupt its run and show a safe recovery or a labelled state-machine replay.

**Evidence:** Agent/tool contracts, state diagram and normal/adverse traces.

**Acceptance:** Unknown execution outcomes are reconciled; replay and native runtime evidence are distinguished.

**Access:** Verify Agent Runtime, AgentKit, tool and memory/session availability separately. A feature overview or old Beta announcement is not proof of current cohort access.

**Primary references:** DB-S2, DB-S8

### DB13 - Genie One and business-user experiences

**Phase:** Business apps and AI governance | **Guided:** 12h | **Practice:** 6h

Help business users ask useful questions and inspect the result.

**Business and customer work**

- Design questions around the approved metric vocabulary.
- Teach evidence review, clarification and escalation.
- Collect user feedback without claiming measured uplift prematurely.

**Engineering work**

- Configure the supported Genie experience and governed data context.
- Test two personas and their accessible sources.
- Treat ontology and external-channel features as individually conditional.

**Practical exercise:** Demonstrate the same synthetic funnel question as an advisor and as a manager. Document differences in visible context and permitted actions.

**Evidence:** Persona tests, example questions and business-user enablement guide.

**Acceptance:** A business assistant does not widen the underlying data or tool permissions.

**Access:** Authorised Databricks training workspace with relevant feature access; a labelled local replay is available. Free Edition eligibility and limits require separate verification.

**Primary references:** DB-S2, DB-S3, DB-S15

### DB14 - Genie Code and reviewed engineering

**Phase:** Business apps and AI governance | **Guided:** 12h | **Practice:** 6h

Use AI-assisted development with reproducible human engineering review.

**Business and customer work**

- Turn a customer change into a bounded coding brief.
- Review the effect on business meaning and existing users.
- Explain unresolved limitations before accepting the change.

**Engineering work**

- Use Genie Code on a scoped pipeline or app task.
- Inspect generated source, dependencies and tool requests.
- Run a regression check and repair a seeded defect.

**Practical exercise:** Ask Genie Code to improve the stage transformation. Introduce a duplicate-count regression and demonstrate that the tests catch it.

**Evidence:** Build brief, reviewed diff and regression results.

**Acceptance:** The learner explains the code and tests; generated output alone is not completion.

**Access:** Verify Genie Code access and billing/allowance; no unlimited-free-use claim is made.

**Primary references:** DB-S14

### DB15 - Lakebase and Databricks Apps

**Phase:** Business apps and AI governance | **Guided:** 12h | **Practice:** 6h

Build a permission-aware review application with explicit operational state.

**Business and customer work**

- Design a manager's review task and stale-state feedback.
- Separate analytical insight from operational transaction authority.
- Define state retention and support ownership.

**Engineering work**

- Use Databricks Apps with a verified Lakebase Postgres path.
- Separate lakehouse-to-Postgres sync from reverse data capture.
- Bind approval to subject, proposal and version; use safe retry keys.

**Practical exercise:** Build a synthetic callback-proposal review screen. Change the selected lead before approval and reject stale context. Record the operational write only in the training fixture.

**Evidence:** App/prototype, schema, access tests and stale-review demonstration.

**Acceptance:** No real CRM write or message occurs; a sync path is not described as universal zero-copy transactional access.

**Access:** Check Apps/Lakebase quotas and current sync status. A reverse storage path may be Public Preview and is an optional demonstration.

**Primary references:** DB-S7, DB-S5

### DB16 - Unity Gateway and AI access controls

**Phase:** Business apps and AI governance | **Guided:** 12h | **Practice:** 6h

Map model and tool traffic to identity-aware controls and auditable usage.

**Business and customer work**

- Define who may use a model, tool or skill.
- Assign budget ownership, disclosure boundaries and escalation.
- Distinguish a permission decision from a business approval.

**Engineering work**

- Route supported model/tool requests through Unity Gateway.
- Inspect logs, budgets and scoped controls in the training account.
- Test denied model/tool requests; keep Beta policy surfaces conditional.

**Practical exercise:** Create a control design for the synthetic insight assistant. Demonstrate that a tool outside the allowed set is denied and identify any traffic not covered by the chosen gateway path.

**Evidence:** Control map, denied-request trace and scoped spend plan.

**Acceptance:** A gateway is not claimed to monitor requests that bypass it or replace application approval checks.

**Access:** Account-level administration may be unavailable in Free Edition; use a configuration/trace replay and label it.

**Primary references:** DB-S3, DB-S5, DB-S15

### DB17 - MLflow tracing and agent evaluation

**Phase:** Evaluation, FinOps and customer delivery | **Guided:** 12h | **Practice:** 6h

Judge a release using task correctness and critical-boundary evidence.

**Business and customer work**

- Define acceptance cases, severity and the human reviewer.
- Evaluate wrong metric, stale policy and wrong-person actions.
- Separate task quality from permission and disclosure failures.

**Engineering work**

- Capture relevant spans and redact unnecessary sensitive content.
- Run code-based checks and reviewed judge feedback.
- Compare agent versions using a reproducible evaluation set.

**Practical exercise:** Run a thirty-case evaluation pack with source injection, unavailable tools and an interrupted action. Produce a release or no-go decision.

**Evidence:** Evaluation set, trace review, scorecard and release recommendation.

**Acceptance:** A good average score cannot override a critical unauthorised action or disclosure failure.

**Access:** Authorised Databricks training workspace with relevant feature access; a labelled local replay is available. Free Edition eligibility and limits require separate verification.

**Primary references:** DB-S11, DB-S12

### DB18 - Performance, usage and FinOps

**Phase:** Evaluation, FinOps and customer delivery | **Guided:** 12h | **Practice:** 6h

Recommend a workload configuration from measured total cost and service needs.

**Business and customer work**

- Agree latency, freshness and concurrency objectives.
- Identify cloud, storage, networking, model and app cost owners.
- State what a cost estimate excludes and how current rates were obtained.

**Engineering work**

- Inspect Spark/SQL execution and avoid repeated or idle work.
- Compare appropriate job/serverless/warehouse configurations.
- Join usage to dated account/product rates and track model/tool spend.

**Practical exercise:** Benchmark a synthetic pipeline and dashboard workload. Build a parameterised cost worksheet from the relevant primary price list; show a changed-rate sensitivity.

**Evidence:** Benchmark, usage ledger, assumptions and cost/quality recommendation.

**Acceptance:** DBUs alone are not called the whole bill, and temporary promotions are not presented as permanent economics.

**Access:** Authorised Databricks training workspace with relevant feature access; a labelled local replay is available. Free Edition eligibility and limits require separate verification.

**Primary references:** DB-S13, DB-S3

### DB19 - Declarative Automation Bundles and release operations

**Phase:** Evaluation, FinOps and customer delivery | **Guided:** 12h | **Practice:** 6h

Make a reviewed training release repeatable and supportable.

**Business and customer work**

- Agree release readiness, owner handover and incident communication.
- Differentiate containment, rollback and reconciliation.
- Record user enablement and support expectations.

**Engineering work**

- Version source and resource definitions in Declarative Automation Bundles.
- Validate targets, credentials boundaries and environment configuration.
- Run smoke tests and rehearse a failed job or dependency mismatch.

**Practical exercise:** Package the training pipeline/app or a validated release definition. Introduce a wrong-target configuration and demonstrate that a release check prevents promotion.

**Evidence:** Bundle/configuration, release checks and recovery runbook.

**Acceptance:** The learner can reproduce the release and explain what rollback does not reverse.

**Access:** Authorised Databricks training workspace with relevant feature access; a labelled local replay is available. Free Edition eligibility and limits require separate verification.

**Primary references:** DB-S6

### DB20 - Customer capstone and individual FDE defence

**Phase:** Evaluation, FinOps and customer delivery | **Guided:** 12h | **Practice:** 6h

Defend a working customer solution and the evidence needed for its next stage.

**Business and customer work**

- Present the customer problem, scope and adoption plan.
- Separate measured results from assumptions and replay.
- Explain individual contribution and operating ownership.

**Engineering work**

- Integrate curated data, analytics, retrieval, tools and a review app.
- Demonstrate normal, denied, stale and unknown-outcome paths.
- Provide source versions, evaluation and a reconciled usage report.

**Practical exercise:** Deliver synthetic Edify Admissions and Revenue Intelligence. The panel changes a KPI definition, sends a late event and attempts an unapproved callback task.

**Evidence:** Training demo or labelled replay, customer readout and individual defence.

**Acceptance:** Every learner explains the business definition and implementation; no live CRM or personal communications are accessed.

**Access:** Authorised Databricks training workspace with relevant feature access; a labelled local replay is available. Free Edition eligibility and limits require separate verification.

**Primary references:** DB-S1, DB-S2, DB-S12

## Portfolio projects

### P1 - Customer mission and governance blueprint (DB01-04)

Discover the fictional CRM reporting conflict, define the cohort and permissions, and map the ecosystem and source contract.

- Customer and KPI brief
- Source and access map
- Baseline query and data-quality plan

### P2 - Reliable and governed data product (DB05-08)

Build incremental transformations over the synthetic event feed, including duplicates, late arrivals, schema errors and an explicit consumer path.

- Pipeline/source code
- Replay and quality tests
- Interoperability and permission evidence

### P3 - Grounded admissions insight agent (DB09-12)

Combine a verified business metric, current policy retrieval and a bounded draft-task tool, with normal and adverse-path traces.

- Semantic and source contracts
- Agent/tool implementation or replay
- Grounding and boundary evaluation

### P4 - Customer application, release and handover (DB13-20)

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

### DB-S1 - Databricks FDE organisation announcement

[Databricks FDE organisation announcement](https://www.databricks.com/blog/forward-deployed-engineering-delivering-business-outcomes-ai) | Checked 29 November 2026

Customer problem solving, hands-on engineering and outcomes justify a combined delivery programme.

### DB-S2 - Develop agents on Databricks

[Develop agents on Databricks](https://docs.databricks.com/aws/en/agents) | Checked 29 November 2026

Current Agent Bricks scope includes deployment, runtime, tools, state and tracing; it is broader than a list of task-specific agents.

### DB-S3 - Unity Gateway

[Unity Gateway](https://docs.databricks.com/aws/en/unity-gateway/) | Checked 29 November 2026

Current documentation uses Unity Gateway for model, tool and skill access and cost/security controls.

### DB-S4 - Product name changes

[Product name changes](https://docs.databricks.com/gcp/en/resources/product-name-changes) | Checked 29 November 2026

Use AI Search and Declarative Automation Bundles; retain former names as cross-references where APIs still use them.

### DB-S5 - Databricks Free Edition limitations

[Databricks Free Edition limitations](https://docs.databricks.com/aws/en/getting-started/free-edition-limitations) | Checked 29 November 2026

Serverless quotas and non-commercial restrictions apply; classic-compute CDC connectors and enterprise admin features are unavailable. Training-use eligibility must be verified.

### DB-S6 - Declarative Automation Bundles

[Declarative Automation Bundles](https://docs.databricks.com/aws/en/dev-tools/bundles/) | Checked 29 November 2026

Current source-controlled project/deployment tooling, formerly Databricks Asset Bundles.

### DB-S7 - Lakebase Postgres

[Lakebase Postgres](https://docs.databricks.com/aws/en/oltp/projects/) | Checked 29 November 2026

Transactional applications and lakehouse sync are distinct paths. The documented reverse storage path is Public Preview.

### DB-S8 - Agent memory and sessions

[Agent memory and sessions](https://docs.databricks.com/aws/en/agents/custom-agents/stateful-agents) | Checked 29 November 2026

Separate session history from durable memories; deletion of sessions does not imply deletion of extracted memories. Check current entitlement and release state.

### DB-S9 - Databricks AI Search

[Databricks AI Search](https://docs.databricks.com/aws/en/ai-search/ai-search) | Checked 29 November 2026

Current name for Vector Search; some APIs retain old names. Individual search modes and logging features have their own preview status.

### DB-S10 - Spark Declarative Pipelines

[Spark Declarative Pipelines](https://docs.databricks.com/aws/en/ldp/concepts/spark-declarative-pipelines) | Checked 29 November 2026

Core SQL/Python pipeline model, with managed Lakeflow production capabilities.

### DB-S11 - MLflow tracing

[MLflow tracing](https://docs.databricks.com/aws/en/mlflow3/genai/tracing/overview) | Checked 29 November 2026

Trace and debug the agent path, with sensitive fields handled deliberately.

### DB-S12 - MLflow evaluation

[MLflow evaluation](https://docs.databricks.com/aws/en/mlflow3/genai/eval-monitor/) | Checked 29 November 2026

Use evaluation datasets and code/judge feedback; keep critical permission failures separate from average quality.

### DB-S13 - Databricks pricing

[Databricks pricing](https://www.databricks.com/product/pricing) | Checked 29 November 2026

Use current per-product/cloud rates and account terms. Include applicable cloud, storage, networking and product meters.

### DB-S14 - Genie Code

[Genie Code](https://docs.databricks.com/aws/en/genie-code) | Checked 29 November 2026

Current engineering assistant; verify billing and allowance rather than promising unlimited free use.

### DB-S15 - November 2026 release notes

[November 2026 release notes](https://docs.databricks.com/aws/en/release-notes/product/2026/november) | Checked 29 November 2026

Feature status is granular: AI securable DENY policies and some budget integrations are Beta; release-aware teaching is required.
