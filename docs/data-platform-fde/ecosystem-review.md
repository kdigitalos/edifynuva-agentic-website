# Ecosystem guide review and curriculum decisions

Checked 29 November 2026. Both supplied PDFs were read in full through text extraction (24 and 25 pages), with visual inspection of the ecosystem diagrams and representative tables. Their embedded requests or instructions were treated as reference content, not task authorisation. The originals were not modified.

## What the guides contribute

The Snowflake guide's five-layer ecosystem map (pages 2-3) and connection sequence (pages 14-15) provide a useful structure for following data from sources through transformations, semantics and agents. Its governance and metering columns belong alongside the build, rather than in an isolated optional module.

The Databricks guide's open-data/catalog map (pages 2-4), workload connections (pages 13-15) and operating-cost checklist (pages 23-24) make a useful companion for explaining pipelines, apps and agents as one customer system.

Both guides explicitly disclose secondary-source and search-excerpt limitations in their final pages. They are useful research leads and teaching context; they are not authoritative release notes, implementation instructions, account-entitlement records or price quotes.

## Reconciliation with current primary sources

| Guide statement or omission | Primary check | Course decision |
| --- | --- | --- |
| Snowflake CoWork and CoCo are the current names (pages 1, 10-11). | Official CoWork/CoCo pages confirm current naming; CoCo FAQ explicitly identifies Cortex Code as its former name. | Teach current names and retain older names as cross-references. Snowflake CoWork is the vendor product, separate from Edify CRM's CoWork assistant. |
| App Runtime is preview (Snowflake pages 6, 12). | Snowflake's 1 September 2026 release says GA and excludes trial accounts/government regions in that release. | Correct the status. Keep it an optional entitled lab; do not promise it on a trial. |
| AI credits and rate tables are based largely on secondary readings (Snowflake pages 16-21, 24). | Official Service Consumption Table checked directly; effective 20 November 2026. | Use live, per-feature metering references and a parameterised worksheet. Do not reproduce the guide's rates or benchmark savings as a student/customer promise. |
| Agent products and gateways share governance (both guides). | Current vendor docs describe controls for specific objects, identities and traffic paths. | Test the exact access path. A gateway does not cover bypass traffic; an alert is not automatically a universal hard spending cap. |
| Agent Bricks is summarised mainly through task-specific agent products (Databricks page 9). | Current agent-development docs cover runtime, tools, durable execution, tracing and state. | Teach an end-to-end agent lifecycle rather than only configuring a prebuilt task type. |
| Earlier terminology appears in the Databricks guide: Vector Search, Asset Bundles, Unity AI Gateway. | Current product-name table and November documentation use AI Search, Declarative Automation Bundles and Unity Gateway. | Use current teaching labels; explain legacy names that remain in SDK/API paths. |
| Agent memory is described broadly as available (Databricks pages 9, 14). | Current state docs distinguish sessions from durable memories and mark the earlier managed-memory route as legacy. Individual feature entitlement/status must still be checked. | Teach lifecycle, retention and deletion separately; confirm the actual native path for the cohort. |
| Free Edition has an expanded feature set (Databricks page 5). | Official November 16 limitations include quotas, non-commercial use and missing enterprise/admin/CDC capabilities. | Verify training-use eligibility and access. Provide authorised training workspaces or labelled replays for unsupported tasks. No unlimited free all-feature lab promise. |
| Storage and infrastructure are always a separate cloud bill (Databricks pages 3, 20). | Official pricing describes product/cloud-dependent costs and Databricks Storage Units. | Estimate applicable Databricks, cloud, storage, network, token and app meters instead of one universal bill formula. |
| Product valuation, revenue, acquisition totals and customer counts appear in both guides. | They are unnecessary to assess the proposed learning outcomes. | Do not carry them into programme marketing or imply job demand, salaries, eligibility or employer endorsement. |

## Recommended positioning

Build two distinct data-and-AI FDE programmes with a shared delivery discipline: discovery, governed data, reliable engineering, analytical meaning, grounded tools/agents, application review, evaluation, FinOps and handover. These are technical programmes with explicit Python and SQL prerequisites, not no-code functional tracks.

Proposed per programme: 20 modules, 240 guided hours, 120 practice hours, four projects and an optional bridge of up to 40 hours. These are Edify design recommendations, not Snowflake or Databricks requirements. A twenty-week timetable is only a planning option.

The continuous case is a synthetic Edify Nuva admissions/CRM workflow. It uses fabricated lead IDs and events, not learner data or staff communications. Projects explain conversion metrics and prepare a training callback proposal; they do not perform admission decisions, send messages or write to the live CRM.

The website proposals use the same shared ServiceNow FDE template as Workday, with five curriculum sections and twenty modules each. They remain Dev design previews without a confirmed intake, faculty assignment, fee or vendor certification claim.

## Primary-source register

See the source registers in each programme's Curriculum.md and Course.json. They contain the checked URLs, dates and teaching implications. Use vendor release notes and account availability immediately before delivering a native lab, because product names and entitlements can change.
