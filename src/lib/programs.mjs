// The seven FDE programs, from "Edify Nuva 2027 - Full Curriculum" (December 2026).
// Two layers are the same in every program (Business and Product, AI and Data). The platform layer changes.
export const BUSINESS = {
  id: 'business', title: 'Business and Product', count: 10, short: 'Find the problem worth solving and prove the result.',
  href: '/fde-business-product-track',
  modules: [
    ['Foundation for the FD AI Engineer', 'Applications, business, enterprise systems, delivery and AI in one picture.'],
    ['Delivery lifecycle, pod and role charter', 'Four stages, evidence gates, the pod, a RACI and the weekly client update.'],
    ['Problems, people and discovery', 'From a request to a measurable problem, and the first 14 days on site.'],
    ['Process redesign, data and baselines', 'Map how work flows, split what the agent does from what a person does, fix the baseline.'],
    ['Priorities, business case and AI cost', 'Score the options, cost every AI task and test a worse case.'],
    ['Requirements that can be tested', 'Stories, acceptance criteria and thresholds for AI behavior.'],
    ['Designing AI solutions and prototypes', 'Choose the simplest design that works and prototype it in days.'],
    ['Evals, responsible AI and data protection', 'Eval sets, fairness, misuse tests, DPDP readiness and the release decision.'],
    ['Proposal, go-live, adoption and enablement', 'The five-minute pitch, the pilot, rollback, adoption and client enablement.'],
    ['Measure, operate and expand', 'The result against a control group, weekly operations and the next use case.']
  ],
  ends: 'A mock FDE interview: a client case, a pilot cut to a minimum version and a five-minute executive pitch'
};
export const AI = {
  id: 'ai', title: 'AI and Data', count: 10, short: 'Build the agent, end to end.',
  href: '/fde-ai-data-track',
  modules: [
    ['ML, deep learning and LLM foundations', 'How models learn and generate, and when to use rules, ML or an LLM.', 'scikit-learn, PyTorch, Ollama, MLflow'],
    ['FastAPI and LLM application engineering', 'A typed, tested API with model fallback and streaming.', 'FastAPI, Pydantic, Claude API, OpenAI API, LiteLLM'],
    ['Data engineering essentials for AI', 'Governed, tested data on PostgreSQL and Databricks.', 'PostgreSQL, dlt, dbt, Databricks'],
    ['RAG and knowledge retrieval', 'Cited, access-controlled answers, with retrieval quality measured.', 'Docling, pgvector, Ragas'],
    ['Ontology, knowledge graphs and GraphRAG', 'The business domain as a graph that grounds answers and actions.', 'Neo4j, Neo4j GraphRAG'],
    ['Agent foundations: workflows and LangGraph', 'A stateful agent with memory, approval steps and resume.', 'LangChain, LangGraph'],
    ['Tools and protocols: MCP, Agent Skills, Claude Agent SDK', 'An MCP server, an agent skill and coding agents.', 'FastMCP, MCP Inspector, Claude Agent SDK, Claude Code'],
    ['Multi-agent systems, A2A and n8n', 'Agents across frameworks, started by business events.', 'LangGraph, A2A SDK, CrewAI, n8n'],
    ['Evals, guardrails and observability', 'Measure quality and block unsafe behavior.', 'Langfuse, promptfoo, Guardrails AI, Presidio'],
    ['Autonomous agents in production', 'Shipped through a gated pipeline and run unattended.', 'Docker, GitHub Actions, Databricks Apps']
  ],
  ends: 'A capstone: harden, deploy and defend the agent on unseen cases'
};
const L = '/assets/images/logos/';
export const PROGRAMS = [
  {
    id: 'general', name: 'Forward Deployed AI Engineer', short: 'FDE', unit: 'Cloud and platform engineering', logo: null,
    href: '/programs/forward-deployed-ai-engineer-course', platformHref: '/fde-platform-engineering-track',
    line: 'AI & Data, Product Engineering, Strategy, Business Impact', suits: 'Cloud, DevOps and security engineers', count: 10,
    builds: 'The CampusBridge platform, from a bare cloud account to a secured, recoverable estate',
    tools: ['AWS', 'Terraform', 'Docker', 'Kubernetes', 'Argo CD', 'GitHub Actions', 'Prometheus', 'Grafana', 'OpenTelemetry', 'Velero', 'vLLM', 'Falco'],
    ends: 'A capstone: build the platform from zero, then recover from a stolen key and ransomware',
    before: 'Python, Git, a Linux shell and YAML. Preparation videos and a readiness test cover them before you start.',
    deliver: 'on a cloud platform that is private, policy-checked, observable and recoverable',
    modules: [
      ['Platform engineering and systems foundations', 'The platform as a product, Linux and a client environment assessment.'],
      ['Cloud, networking and identity', 'A private landing zone on AWS with no long-lived keys.'],
      ['Infrastructure as code with Terraform', 'Repeatable, reviewed, policy-checked infrastructure.'],
      ['Containers and the software supply chain', 'Hardened, scanned and signed images with SBOMs.'],
      ['Kubernetes', 'Workloads, network policy, GPU nodes and Helm on Amazon EKS.'],
      ['CI/CD, GitOps and the developer platform', 'Golden paths from a template to a policy-checked deployment.'],
      ['Observability and SLOs', 'Metrics, logs, traces and burn-rate alerts.'],
      ['Resilience, disaster recovery, cost and governance', 'Timed restores, chaos tests and cost control.'],
      ['AI Security I: securing the AI platform', 'Locked model serving, signed models, a gateway and sandboxed agents.'],
      ['AI Security II: detection, response and recovery', 'Detections, guarded AIOps and a timed AI recovery.']
    ]
  },
  {
    id: 'salesforce', name: 'Salesforce Forward Deployed AI Engineer', short: 'Salesforce FDE', unit: 'Salesforce', logo: L + 'salesforce.webp',
    href: '/programs/salesforce-forward-deployed-ai-engineer-course',
    line: 'Agentforce, Data 360, Apex, AIforce', suits: 'Salesforce admins, developers and consultants', count: 65,
    builds: 'Verified configuration, code, integrations and agents in a Salesforce practice org',
    tools: ['Flow', 'Apex', 'Lightning Web Components', 'Bulk API 2.0', 'Data 360', 'Agentforce Builder', 'AIforce MCP tools', 'Marketing Cloud', 'Revenue Cloud'],
    ends: 'A practical assessment scored out of 260 points, with 195 suggested to pass and at least half in every track',
    before: 'Administration starts from the basics. If you can filter and sort a spreadsheet, you can start here.',
    baseline: 'Taught against Salesforce Winter ’27, API 68.0.',
    deliver: 'on a Salesforce org that is configured, coded, integrated and verified',
    groups: [
      ['Administration', 10, ['Salesforce fundamentals and user setup', 'Standard objects and the CRM lifecycle', 'Fields, record types and validation', 'Relationships and roll-up summaries', 'Permissions, sharing and access control', 'Record-triggered and screen flows', 'Approvals, queues and escalation', 'Data import, quality and recovery', 'Reports, dashboards and subscriptions', 'Change management and release readiness'], 'Model, protect, automate and report. Follow a record through its lifecycle, then decide who sees it.'],
      ['Development', 10, ['Apex syntax, types and collections', 'Queries, search and reusable methods', 'Data changes and unit testing', 'Bulk-safe triggers and execution order', 'Custom metadata and custom settings', 'Asynchronous and scheduled Apex', 'Sharing and data security in Apex', 'Lightning Web Component fundamentals', 'Component tests and deployment checks', 'Salesforce integrations'], 'Code that is safe in bulk, secure and tested, ending with integrations.'],
      ['Data 360', 5, ['Data streams, ingestion and federation', 'Data model objects and relationships', 'Identity matching and reconciliation', 'Calculated insights by unified profile', 'Segment filters, consent and exclusions'], 'Trace how a unified customer profile is built.'],
      ['Agentforce', 5, ['Generative AI and agent fundamentals', 'Subagents, instructions and routing', 'Actions, prompts and controlled execution', 'Grounding, privacy and response evaluation', 'Testing, monitoring and human handoff'], 'Teach an agent to ground its answers, act with permission and hand off to a person.'],
      ['AIforce', 5, ['AIforce and the Headless Toolkit', 'Tool discovery and delegated access', 'Schema discovery and filtered queries', 'Custom tools and controlled changes', 'Audit evidence and uncertain outcomes'], 'Check how an outside AI tool asks for Salesforce data, under the right identity.'],
      ['Sales Cloud', 5, ['Lead qualification and conversion', 'Contact roles and opportunity stages', 'Products, price books and line totals', 'Open pipeline and close date changes', 'Forecast categories and quota progress'], 'Follow the records behind a sales forecast.'],
      ['Service Cloud', 5, ['Case intake and priority decisions', 'Queue routing with Enhanced Omni-Channel', 'Entitlements and milestone deadlines', 'Knowledge articles and case resolution', 'Case closure, reopening and backlog'], 'Route, resolve and close cases on time.'],
      ['Marketing Cloud', 5, ['Marketing Cloud Next and Data 360', 'Email subscriptions and consent checks', 'Segment flows and decision branches', 'Email personalization and preview checks', 'Delivery and unique click measurement'], 'Choose an audience, respect consent and measure the campaign.'],
      ['Revenue Cloud', 5, ['Catalog structure and product attributes', 'Bundle options and configuration rules', 'Quote pricing and volume discounts', 'Quote, contract and order comparisons', 'Asset changes and subscription renewals'], 'Explain every line on a quote.'],
      ['Financial Services Cloud', 5, ['Individual and business client records', 'Household membership and relationships', 'Financial accounts and party roles', 'Action plan templates for onboarding', 'Interaction summaries and note access'], 'Model clients, households and financial roles with access boundaries intact.'],
      ['Health Cloud', 5, ['Patient and member identity records', 'Administrative assessments and responses', 'Care plan goals and coordination tasks', 'Care team roles and record permissions', 'FHIR identifiers and record matching'], 'Coordinate care while keeping health records restricted.']
    ]
  },
  {
    id: 'servicenow', name: 'ServiceNow Forward Deployed AI Engineer', short: 'ServiceNow FDE', unit: 'ServiceNow', logo: L + 'servicenow.webp',
    href: '/programs/servicenow-forward-deployed-ai-engineer-course',
    line: 'AI agents, IntegrationHub, ITSM, SecOps', suits: 'ServiceNow administrators, developers and implementers', count: 153,
    builds: 'One governed instance for a fictional company, GlobalTech, built out across twelve programs',
    tools: ['Flow Designer', 'IntegrationHub', 'Automated Test Framework', 'CMDB and CSDM', 'MID Server', 'AI agents', 'Service Catalog', 'Performance Analytics'],
    ends: 'A capstone for each of the twelve programs, aligned to the CSA, CAD and CIS certification exams',
    before: 'Administration comes first for everyone, so you can start without ServiceNow experience.',
    baseline: 'Taught against the ServiceNow Brazil release.',
    deliver: 'on a ServiceNow instance that is governed, tested, integrated and live across the enterprise',
    groups: [
      ['Administration', 14, ["Platform, instances and releases", "User interface and navigation", "Data model: tables, fields, relationships", "Forms, lists and no-code behavior", "Users, groups and roles", "Access controls and data protection", "Importing and maintaining data", "CMDB fundamentals", "CSDM: modeling services", "Notifications, events, scheduled work", "Automation without code", "Reporting for administrators", "Coordinating releases", "Platform health, security, AI readiness"], 'Model records, protect access, administer the CMDB and coordinate releases.'],
      ['Development', 14, ["The developer’s environment", "JavaScript for ServiceNow", "Designing the enrollment data model", "Client-side scripting", "Server-side APIs", "Business rules", "Script includes and client-server calls", "The request experience", "Flows, subflows and custom actions", "Integration and inbound APIs", "Outbound integrations and IntegrationHub", "Secure development", "AI-assisted development", "Packaging, deployment and handover"], 'Develop enrollment services and secure integrations.'],
      ['Testing', 12, ["Testing on ServiceNow: what and why", "From business rule to test case", "Test data, users and environments", "Automated Test Framework fundamentals", "Server-side and form tests", "Catalog, flow, notification, API tests", "Data-driven and parameterized tests", "Testing user interfaces", "AI-assisted testing", "Access and security testing", "Integration and non-functional testing", "Regression, upgrades, release gates"], 'Connect business rules to repeatable checks with the Automated Test Framework.'],
      ['AI and Data', 14, ["AI on the platform: a map", "Data readiness", "Governed data across systems", "Predictive Intelligence", "Search and knowledge grounding", "Conversational assistants", "Generative skills and prompts", "Understanding documents", "Building AI agents", "Agentic workflows and human oversight", "The open agent ecosystem", "Finding work worth automating", "Governing AI", "Evaluating and operating AI"], 'Connect governed data, build assistants and agents, and govern AI.'],
      ['IT Service Management (ITSM)', 14, ["ITSM and the implementation approach", "Agent and manager experience", "Incident Management", "Major incidents", "Problem Management", "Change Management", "Requests and the Service Catalog", "Knowledge Management", "Service levels", "Self-service and the employee front door", "Automation for ITSM", "AI for ITSM", "Measuring and improving", "Go-live"], 'Restore services and fulfill requests through accountable, measurable processes.'],
      ['IT Operations Management (ITOM)', 12, ["ITOM foundations", "The CMDB as an operational foundation", "MID Server", "Discovery", "Cloud, containers and connectors", "Agents on the endpoint", "Service Mapping", "Event Management", "AIOps: metrics and logs", "From event to action, under control", "Reliability and synthetic checks", "Operating ITOM, and AI"], 'Set up operational visibility and controlled event-to-action handling.'],
      ['IT Asset Management (ITAM)', 14, ["ITAM foundations", "Models, assets and consumables", "Organization data", "Request, procure, receive", "Custody and inventory control", "Maintenance, refresh and disposal", "Asset finance", "Reliable inventory", "Software Asset Management foundations", "Reconciliation and compliance", "Optimization and SaaS", "Contracts and renewals", "Cloud cost at awareness level", "Reporting, AI and operating ITAM"], 'Track asset custody and reconcile software rights with reliable inventory.'],
      ['Customer Service Management (CSM)', 14, ["CSM foundations", "Accounts, contacts and relationships", "Products, install base, sold products", "Entitlements, contracts, service levels", "Case management", "Routing and assignment", "Channels", "Customer portal and self-service", "Information boundaries", "Working with engineering and IT", "Integration with the CRM", "AI for customer service", "Measuring service", "Go-live"], 'Resolve customer cases with correct account relationships and entitlements.'],
      ['HR Service Delivery (HRSD)', 12, ["HRSD foundations", "Data model, administration and scope", "Centers of Excellence and HR services", "HR case management", "Assignment and fulfillment", "Service activities and automation", "Employee Center and taxonomy", "Lifecycle events", "Documents and HR knowledge", "Confidentiality and boundaries", "AI in HR", "Measuring HR service and go-live"], 'Deliver employee services while HR cases stay confidential.'],
      ['Integrated Risk Management (IRM)', 11, ["Foundations of GRC and IRM", "Platform basics, entities and roles", "Policy and Compliance Management", "Risk Management", "Issue Management", "Audit Management", "Smart Assessment Engine", "Third-party Risk Management", "Automation for GRC", "Reporting and dashboards", "Security and roles"], 'Connect risks, controls, evidence and remediation to business decisions.'],
      ['Security Operations (SecOps)', 14, ["Security operations foundations", "Platform setup for security", "Security incident intake", "Investigation", "Response playbooks and containment", "Threat intelligence", "Post-incident review and reporting", "Vulnerability Response foundations", "Prioritization and assignment", "Remediation with IT", "Verified closure", "Exposure management", "AI and governance in SecOps", "Measuring and operating SecOps"], 'Coordinate investigation and exposure remediation through verified closure.'],
      ['Strategic Portfolio Management (SPM)', 8, ["Introduction to SPM", "Innovation and Demand Management", "Project and Program Management", "Resource and Time Management", "Financial Planning and Management", "Portfolio Management and Planning", "Strategic Planning and Scenarios", "SPM Execution and Performance"], 'Turn strategy into funded, deliverable work and measure the outcome.']
    ]
  },
  {
    id: 'workday', name: 'Workday Forward Deployed AI Engineer', short: 'Workday FDE', unit: 'Workday', logo: L + 'workday.svg',
    href: '/programs/workday-forward-deployed-ai-engineer-course', isNew: true,
    line: 'HCM, Extend, Orchestrate, Sana', suits: 'Workday administrators, integrators and HR implementers', count: 12,
    builds: 'Northstar People Operations, a fictional company built module by module, with access and replay tested throughout',
    tools: ['Business processes', 'Report data sources', 'EIB', 'Orchestrate', 'Workday Extend', 'Sana', 'Prism and Data Cloud'],
    ends: 'Two capstones, and a score out of 10 for each module with 7 suggested to pass',
    before: 'The first module covers the Workday tenant and HCM foundations. HR or HRIS experience helps.',
    note: 'The program covers HR and the platform. Workday Financial Management, accounting, spend management and financial planning are not part of it.',
    deliver: 'on a Workday tenant that is secured, effective-dated, integrated and tested for every HR process it touches',
    modules: [
      ['Administration and HCM foundations', 'Tenant, organizations, staffing, security, business processes and reporting as one connected foundation.'],
      ['Workday Extend, Orchestrate and integrations', 'An Extend app and dependable integrations where a replay changes nothing.'],
      ['Testing: effective dates, security and release regression', 'Prove configuration, access and interfaces before a release.'],
      ['Workday AI and data', 'Connect permitted HR information to useful AI assistance and governed actions.'],
      ['Recruiting', 'Move a candidate through a controlled requisition-to-hire process.'],
      ['Talent and performance', 'Goals, skills and development with controlled review access.'],
      ['Learning', 'Deliver and measure learning through courses, offerings and assignments.'],
      ['Workforce management', 'Time, absence and scheduling through approved policy rules.'],
      ['Payroll and integrations', 'Validate the payroll lifecycle and payroll provider handoffs.'],
      ['Benefits and compensation', 'Apply eligibility and approval rules without exposing restricted information.'],
      ['HR service delivery and employee experience', 'Employee help and onboarding with case confidentiality.'],
      ['Workday analytics', 'Turn governed HR data into workforce insight people can explain.']
    ]
  },
  {
    id: 'snowflake', name: 'Snowflake Forward Deployed AI Engineer', short: 'Snowflake FDE', unit: 'Snowflake', logo: L + 'snowflake.svg',
    href: '/programs/snowflake-forward-deployed-ai-engineer-course', isNew: true,
    line: 'Snowpark, Dynamic Tables, Cortex, Streamlit', suits: 'Data engineers who already know SQL and Python', count: 10,
    builds: 'One Order Fulfillment Exception Workbench, from raw events to a governed app and assistant',
    tools: ['Snowpipe', 'Snowpark', 'Dynamic Tables', 'Iceberg', 'Masking and row access', 'Cortex Analyst', 'Cortex Search', 'Streamlit'],
    ends: 'A final demonstration, with 75 of 100 points suggested to complete',
    before: 'Comfort with SQL joins, aggregation, window functions and data modeling, and with Python functions and testing.',
    deliver: 'on Snowflake data that is ingested once, governed by identity, measured for cost and tested before launch',
    modules: [
      ['Snowflake architecture, account setup and access', 'Run workloads with deliberate compute and role boundaries.'],
      ['Snowflake SQL, semi-structured data and modeling', 'Turn source records into clean, curated data at the right grain.'],
      ['Batch and streaming ingestion', 'Choose ingestion by source behavior, freshness and recovery needs.'],
      ['Snowpark Python and reusable processing', 'Move your Python skills to processing inside Snowflake.'],
      ['Incremental pipelines: Dynamic Tables, Streams and Tasks', 'Automate transformations with explicit refresh and recovery.'],
      ['Lakehouse, Iceberg and data collaboration', 'Set a justified boundary for sharing and interoperability.'],
      ['Governance, data quality and effective access', 'Prove data quality and security on every published surface.'],
      ['Performance, observability and cost engineering', 'Tune workloads while results stay correct and cost stays visible.'],
      ['Semantic analytics, Cortex Analyst, Search and agents', 'A governed natural-language interface over verified metrics.'],
      ['Data application, testing, deployment and handoff', 'A usable project with customer acceptance and operating evidence.']
    ]
  },
  {
    id: 'databricks', name: 'Databricks Forward Deployed AI Engineer', short: 'Databricks FDE', unit: 'Databricks', logo: L + 'databricks.svg',
    href: '/programs/databricks-forward-deployed-ai-engineer-course', isNew: true,
    line: 'Lakeflow, Unity Catalog, MLflow, Genie', suits: 'Data engineers who know SQL and Python. Spark is taught', count: 10,
    builds: 'One Order Fulfillment Exception Workbench, from bronze data to a governed dashboard and assistant',
    tools: ['Auto Loader', 'Lakeflow', 'Delta Lake', 'Unity Catalog', 'Databricks SQL', 'Genie', 'MLflow', 'Declarative Automation Bundles'],
    ends: 'A final demonstration, with 75 of 100 points suggested to complete',
    before: 'SQL joins, aggregation and window functions, Python with tests, and basic Git. Apache Spark is taught in the program.',
    deliver: 'on a Databricks lakehouse that is governed in Unity Catalog, traced in MLflow and deployed with recovery evidence',
    modules: [
      ['Databricks architecture, compute and workspaces', 'Run work with explicit identity, compute and storage boundaries.'],
      ['Delta Lake, PySpark and medallion modeling', 'Adapt SQL and Python to Spark and reliable Delta data.'],
      ['Ingestion: Auto Loader, Lakeflow Connect and streaming', 'Ingest with explicit schema, checkpoint and replay contracts.'],
      ['Declarative pipelines and data quality', 'An incremental dependency graph with explicit quality rules.'],
      ['Lakeflow Jobs, testing and production orchestration', 'Automate work with testable dependencies, retries and run identity.'],
      ['Unity Catalog governance, sharing and security', 'Verify protection across tables, files, jobs and consumers.'],
      ['Performance, table layout and cost observability', 'Tune measured Spark and SQL workloads without changing results.'],
      ['Databricks SQL, dashboards and Genie analytics', 'Publish a metric and a natural-language experience that can be checked.'],
      ['MLflow, governed retrieval and applied AI', 'Evaluate an agent with versioned sources, traces and human review.'],
      ['Deployment, applications and operational handoff', 'A reproducible project with tested behavior and support ownership.']
    ]
  },
  {
    id: 'fabric', name: 'Microsoft Fabric Forward Deployed AI Engineer', short: 'Microsoft Fabric FDE', unit: 'Microsoft Fabric', logo: L + 'fabric.svg',
    href: '/programs/microsoft-fabric-forward-deployed-ai-engineer-course', isNew: true,
    line: 'OneLake, Data Factory, Power BI, data agents', suits: 'Data engineers who know SQL and Python. Spark, KQL and DAX are taught', count: 10,
    builds: 'One Order Fulfillment Exception Workbench, from source to Power BI, a live event view and a data agent',
    tools: ['Fabric notebooks', 'Copy jobs', 'Data Factory pipelines', 'Warehouse', 'Eventhouse', 'Power BI and DAX', 'Data agents', 'Git integration'],
    ends: 'A final demonstration, with 75 of 100 points suggested to complete',
    before: 'SQL joins, window functions and basic modeling, Python with tests, and basic Git. Spark, KQL and DAX are taught in the program.',
    deliver: 'on Microsoft Fabric, from OneLake to Power BI, with every access path tested and capacity measured',
    modules: [
      ['Fabric architecture, workspaces, capacity and OneLake', 'Choose the right Fabric item, identity and execution surface.'],
      ['Lakehouse, Spark and Delta engineering', 'Turn typed source data into bronze, silver and gold outputs.'],
      ['Data Factory ingestion: Copy Jobs, pipelines, Dataflows and mirroring', 'Choose data movement by source capability and operating needs.'],
      ['Fabric Warehouse, T-SQL and analytical modeling', 'Publish a stable relational model on the right SQL surface.'],
      ['Orchestration, testing and reliable operations', 'Automate the workflow with explicit dependencies and safe recovery.'],
      ['Real-Time Intelligence: Eventstreams, Eventhouse and KQL', 'Analyze event-driven data with an explicit replay contract.'],
      ['Security, OneLake governance and sharing', 'Verify every source, engine and consumer access boundary.'],
      ['Power BI semantic models, DAX and Direct Lake', 'A business model people can explain, with secure reports.'],
      ['Fabric data agents, Copilot and evaluated AI analytics', 'Answer permitted questions without overstating what the agent can do.'],
      ['Performance, capacity, CI/CD and operational handoff', 'Deploy a measurable, recoverable Fabric solution.']
    ]
  }
];
export const STAGES = [
  ['Discover and scope', 'Is this a problem worth solving, and can AI help?', 'Watch the work, interview people, map the process, check the data and record the baseline.', 'A use-case brief the process owner approves, with the baseline, the target and what is out of scope'],
  ['Prototype and build', 'Does a small version work on the client’s data?', 'Build the prototype, the data plan, the agent, its connections and its evals.', 'The agreed quality and safety thresholds, met on a reviewed test set'],
  ['Validate and release', 'Does it work here, with the people who will use it, safely?', 'Run the pilot, the production readiness and security reviews, the rollout and the runbook.', 'The process owner approves launch and operations accepts the handoff'],
  ['Measure and improve', 'Did it work, and what comes next?', 'Review the value, run weekly agent operations and pick the next use case.', 'A decision to expand, change or stop']
];
export const total = (p) => p.count + BUSINESS.count + AI.count;
