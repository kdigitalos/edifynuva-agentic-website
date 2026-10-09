# Edify Nuva Resources: Internal Pages Content Plan

**Prepared:** 12 August 2026

**Scope:** Content architecture and production plan for the six Resources sections

**Environment:** Development branch first
**Status:** Strategy and content brief; individual detail-page implementation follows separately

---

## 1. Executive decision

Edify Nuva should not build Resources as six disconnected collections of promotional pages. It should build one shared learning system that answers a learner's questions in sequence:

1. **What is changing?** — Blogs explain technologies, platforms, and market shifts.
2. **Can I see it work?** — Demos show realistic workflows and project outcomes.
3. **Can I learn with an instructor?** — Events provide live entry points.
4. **What can I study deeply?** — Ebooks provide structured, downloadable learning.
5. **What job does this prepare me for?** — Job-role pages explain responsibilities and skills.
6. **How do I get hired?** — Interview guides turn knowledge into preparation.

Every internal resource page should teach something useful before it asks the visitor to book a call. Each page should connect to one relevant program, one related resource, and one clear next action.

### Recommended positioning

> Edify Nuva Resources helps learners understand fast-changing AI and enterprise technologies, see how they are used in real projects, identify the right role, and prepare for interviews with practical, source-backed guidance.

---

## 2. Understanding the Edify Nuva portfolio

The current codebase contains approximately **17 flagship programs** and **15 specialist courses**. They naturally form six editorial pillars.

| Editorial pillar | Relevant Edify Nuva offerings | Primary audience | Resource promise |
|---|---|---|---|
| Agentic AI and AI engineering | AI Engineer; Python + AI Agents; Full Stack + AI Agents; Testing + AI Agents | Developers, testers, technical career switchers | Build, test, evaluate, secure, and operate useful AI agents |
| Enterprise AI platforms | Salesforce + Agentforce; ServiceNow + AI Agents; Salesforce and ServiceNow specialist courses | CRM/ITSM professionals, admins, developers, consultants | Move from platform administration to governed enterprise-agent delivery |
| Data, analytics, and applied AI | AI Data Engineering; Data Analyst + AI; Data Science + AI; Power BI + Copilot | Analysts, data engineers, BI developers, aspiring data scientists | Turn trusted data and semantic models into decisions and AI experiences |
| Full-stack and software engineering | Full Stack Java + AI; Full Stack MERN + AI; Python Programming | Graduates, developers, career switchers | Build production applications that integrate AI safely and measurably |
| Cloud, DevOps, and cybersecurity | Multi-Cloud DevOps + AI; AI Cybersecurity | Cloud engineers, DevOps engineers, security professionals | Run AI-enabled systems reliably and protect agentic workflows |
| Product and business transformation | AI Product Owner; Business Analyst + AI | Product owners, business analysts, managers, domain professionals | Translate business problems into valuable, testable AI products |

### Portfolio facts that must be resolved before publication

The Resources system should not copy marketing data blindly. A short content audit is required before internal pages are published.

| Issue | Current example | Required action |
|---|---|---|
| Program duration | **Decision applied on development:** remove month-based program-duration claims from program, course, demo, and sign-in surfaces | Do not publish a duration in Resources until delivery leadership approves a maintained source of truth |
| Module count | **Decision applied on development:** use the sum of the modules displayed in the curriculum sections | Publish exact totals without “+”; update the total whenever curriculum sections change |
| Active versus retired offerings | AI Cybersecurity and Testing + AI Agents exist in code but may not be promoted in current navigation | Mark every offering as active, paused, archived, or planned before linking to it |
| High-risk marketing claims | Enrollment totals, placement rates, partner counts, salary figures, “first/only” claims, and certification reimbursement | Maintain a claim register containing source, date verified, owner, and expiry date |
| Time-sensitive platform names | Agentforce, ServiceNow AI Agents, Copilot/Fabric, cloud agent services | Add a “last reviewed” date and quarterly refresh owner |
| Scheduled claims | Cohort dates, Saturday demo times, deadlines | Pull from a single current data source; never hard-code in evergreen copy |

---

## 3. Latest research signals shaping the content

The following signals are based primarily on official documentation available during this review. They should inform the editorial point of view, not be pasted into pages as undigested news.

### 3.1 AI engineering is becoming a systems discipline

Modern agent development is no longer just prompt writing. Current production frameworks emphasize tools, handoffs, guardrails, sessions, human approval, tracing, and evaluations. The editorial implication is clear: Edify Nuva should teach the complete agent lifecycle—design, context, tool use, evaluation, safety, deployment, and monitoring. See the [OpenAI Agents SDK documentation](https://openai.github.io/openai-agents-python/).

### 3.2 MCP is becoming core infrastructure—and a security boundary

The Model Context Protocol formalizes how AI applications connect to tools, prompts, and resources using a host/client/server architecture. Its authorization model emphasizes OAuth 2.1, audience validation, least privilege, and a prohibition on token passthrough. Edify Nuva content should explain both implementation and trust boundaries. See the [MCP architecture](https://modelcontextprotocol.io/docs/learn/architecture), [authorization specification](https://modelcontextprotocol.io/specification/2025-11-25/basic/authorization), and [security guidance](https://modelcontextprotocol.io/docs/tutorials/security/security_best_practices).

### 3.3 Enterprise platforms are adding agent design, testing, and governance

Salesforce's current Agentforce developer surface includes Agent Script, developer tooling, testing interfaces, APIs, and tracing. ServiceNow AI Agent Studio supports creating, managing, testing, and coordinating agents and agentic workflows. Resource content should focus on realistic enterprise use cases, permissions, test design, observability, and escalation—not generic chatbot examples. See [Salesforce Agentforce developer guidance](https://developer.salesforce.com/docs/ai/agentforce/guide/get-started-agents.html) and [ServiceNow AI Agent Studio](https://www.servicenow.com/docs/r/intelligent-experiences/ai-agent-studio.html?contentId=wf_5prJ0s6ohOMeUSKrDPQ).

### 3.4 AI analytics depends on trusted semantic models

Microsoft's current Fabric and Power BI guidance connects data agents to lakehouses, warehouses, semantic models, KQL databases, ontologies, and enterprise search while honoring row- and column-level security. This makes data modeling, metadata quality, and access control central AI skills. See [Fabric data agents and Power BI](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-copilot-powerbi), [semantic model preparation](https://learn.microsoft.com/en-us/fabric/data-science/semantic-model-best-practices), and [Power BI agentic development](https://learn.microsoft.com/en-us/power-bi/developer/agentic/).

### 3.5 Cloud-native skills remain foundational to production AI

The CNCF's 2025 annual survey reported that 82% of container users run Kubernetes in production and described Kubernetes as foundational infrastructure for production AI. AWS now positions AgentCore as a framework- and model-agnostic platform spanning runtime, memory, gateway, browser, code execution, identity, observability, and evaluation. Edify Nuva should connect DevOps content to platform engineering, AI workload operations, cost, reliability, and agent observability. See the [CNCF survey announcement](https://www.cncf.io/announcements/2026/01/20/kubernetes-established-as-the-de-facto-operating-system-for-ai-as-production-use-hits-82-in-2025-cncf-annual-cloud-native-survey/) and [Amazon Bedrock AgentCore overview](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/what-is-bedrock-agentcore.html).

### 3.6 Agentic AI introduces distinct security and evaluation needs

MITRE ATLAS documents threats including prompt injection, tool misuse, context poisoning, and agent configuration manipulation. NIST's AI Risk Management Framework emphasizes governance and test, evaluation, verification, and validation. Cybersecurity and testing content should therefore include threat modeling, permissions, adversarial testing, evaluation datasets, safe failure, and monitoring. See [MITRE ATLAS](https://atlas.mitre.org/) and the [NIST AI Resource Center](https://airc.nist.gov/).

### 3.7 Technology skills and human judgment must be taught together

The World Economic Forum's *Future of Jobs Report 2025* identifies AI and big data, networks and cybersecurity, and technological literacy among the fastest-growing skills while retaining analytical thinking, creativity, resilience, and collaboration as critical human capabilities. Job-role and interview content should assess both technical execution and decision-making. See the [WEF skills outlook](https://www.weforum.org/publications/the-future-of-jobs-report-2025/in-full/3-skills-outlook/).

---

## 4. Audience and journey model

### Core audiences

| Audience | Main question | Best entry content | Primary conversion |
|---|---|---|---|
| Student or recent graduate | Which role can I realistically enter? | Job role, beginner blog, demo | View curriculum or attend demo class |
| Career switcher | How do my existing skills transfer? | Role comparison, roadmap, interview guide | Book advisor call |
| Working technologist | What has changed in my platform? | Technical blog, implementation demo, ebook | Download guide or view advanced program |
| Product/business professional | How do I lead AI work without becoming a full-time developer? | Use-case blog, role guide, event | Attend workshop or explore program |
| Manager/employer | Can these learners solve realistic problems? | Project demo, skills rubric, portfolio guide | Discuss team training or hiring partnership |

### Journey design

Each page should support one primary stage and provide the next logical step:

`Discover → Understand → See → Practice → Prepare → Enroll`

- **Discover:** Search-friendly explanation or market shift
- **Understand:** Concepts, architecture, role expectations, trade-offs
- **See:** Demo and project walkthrough
- **Practice:** Checklist, worksheet, repository, exercise, or ebook
- **Prepare:** Interview questions, portfolio rubric, skills gap assessment
- **Enroll:** Relevant program, live event, or advisor conversation

---

## 5. Information architecture

Keep the six public listing routes already established, but use a consistent internal URL pattern for all new detail pages.

```text
/blog
  /resources/blog/{article-slug}
/demos
  /resources/demos/{demo-slug}
/events
  /resources/events/{event-slug}
/ebooks
  /resources/ebooks/{ebook-slug}
/interview-guides
  /resources/interview-guides/{role-slug}
/job-roles
  /resources/job-roles/{role-slug}
```

### URL migration note

The existing AI Engineer demo currently uses `/demos/ai-engineer-demo`, while the other detail routes use `/resources/...`. Either pattern can work, but one convention should be selected before more pages are indexed. Recommended: move detail pages under `/resources/{type}/{slug}` and preserve the old URL with a permanent redirect.

### Shared classification fields

Every resource record should support:

- `title`, `slug`, `summary`, and `status`
- `resourceType`
- `topicPillar`
- `skillLevel`: beginner, intermediate, advanced
- `audiences`
- `relatedPrograms`
- `relatedResources`
- `author` and `reviewer`
- `publishedAt`, `updatedAt`, and `nextReviewAt`
- `sourceLinks`
- `primaryCta` and `secondaryCta`
- `featuredImage`, `imageAlt`, and optional social image
- type-specific fields such as video duration, event date, or ebook file

---

## 6. Shared internal-page templates

### 6.1 Blog article

**Purpose:** Explain a problem or development and help the reader make a decision or take a practical next step.

**Required structure:**

1. Breadcrumbs and topic label
2. Benefit-led headline and specific summary
3. Author, technical reviewer, updated date, and reading time
4. “What you will learn” box
5. Problem/context
6. Clear explanation with diagrams or examples
7. Practical workflow or implementation steps
8. Common mistakes, limitations, and security considerations
9. Mini project, checklist, or downloadable artifact
10. “How this maps to a Edify Nuva program” disclosure
11. Related demo, role, and interview guide
12. Sources and last-reviewed note
13. Contextual CTA

**Avoid:** unverified salary claims, copied release notes, broad “AI will replace jobs” language, and articles that exist only to promote a course.

### 6.2 Demo detail page

**Purpose:** Prove practical capability through a complete, realistic workflow.

**Required structure:**

1. Demo title, outcome, level, tools, and duration
2. Embedded video with poster, captions, and transcript
3. Business scenario and user story
4. Architecture or workflow diagram
5. What is built and what is deliberately out of scope
6. Timestamped chapter list
7. Data/tools/prerequisites
8. Key code, configuration, or decision excerpts
9. Security, testing, and evaluation notes
10. Learner challenge: extend the demo
11. Related program/project module
12. Related ebook, blog, and role page
13. CTA: join live demo or view curriculum

**Publication gate:** No placeholder play buttons, invented viewing figures, or fabricated downloadable code.

### 6.3 Event detail page

**Purpose:** Let the visitor understand, trust, and register for a live learning experience.

**Required structure:**

1. Event title, live/online label, date, time, timezone, duration, and cost
2. Specific learning outcomes
3. Agenda with time blocks
4. Speaker name, role, expertise, and verifiable profile
5. Who should attend / who should not attend
6. Prerequisites and preparation
7. Registration form or trusted registration link
8. Calendar actions and confirmation expectations
9. FAQ, replay policy, privacy, and cancellation information
10. Post-event resources and program mapping

**Publication gate:** Event date and registration capacity must come from current data, not static copy.

### 6.4 Ebook landing page

**Purpose:** Exchange a substantial, useful learning asset for minimal visitor information.

**Required structure:**

1. Cover, title, edition, updated date, and audience
2. Concrete promise and expected reading time
3. What is inside, including chapter outline
4. Three sample pages or an ungated preview chapter
5. Author/reviewer credentials
6. Download form with explicit privacy and consent text
7. File format, file size, accessibility, and delivery behavior
8. Related demo and program
9. Version history and references

**Publication gate:** The real file must exist, open correctly, and match the advertised edition before the page is published.

### 6.5 Interview guide

**Purpose:** Help a candidate understand the hiring process, practise responsibly, and identify skill gaps.

**Required structure:**

1. Role/level and guide version
2. Likely interview stages—clearly labeled as typical, not universal
3. Competency map with weightings
4. Fundamentals questions with answer frameworks
5. Scenario and troubleshooting questions
6. Practical assignment with evaluation rubric
7. Behavioral questions using structured examples
8. Red flags and common weak answers
9. Seven- or 14-day preparation plan
10. Self-assessment checklist
11. Related job role, demo, and program

**Quality rule:** Teach reasoning. Do not present unverifiable “questions asked at Company X” as fact.

### 6.6 Job-role page

**Purpose:** Give an honest, current view of the work and a clear skills path.

**Required structure:**

1. Plain-language role definition
2. Problems the role owns
3. Typical weekly responsibilities
4. Entry, mid-level, and advanced competency matrix
5. Tools and concepts, separated into essential and useful
6. Portfolio projects that demonstrate ability
7. Adjacent roles and possible career progression
8. Hiring process and interview expectations
9. Market outlook with dated, linked sources
10. Salary section only when regional, dated, and sourced
11. Skills-gap self-assessment
12. Related interview guide, demos, blogs, and program

**Schema note:** Use `Article` and `BreadcrumbList`; do not use `JobPosting` unless the page represents a real, currently open vacancy.

---

## 7. Priority-zero: complete the six existing internal pages

These pages establish the quality standard for everything that follows.

| Page | Current route | Required content upgrade | Primary CTA |
|---|---|---|---|
| ServiceNow AI Agent Studio article | `/resources/blog/servicenow-ai-agent-studio` | Explain agent, tools, orchestration, permissions, test playground, human escalation, and a practical ITSM use case; cite current ServiceNow docs | Explore ServiceNow + AI Agents |
| AI Engineer demo | `/demos/ai-engineer-demo` | Replace any placeholder playback with a real video; add architecture, chapters, evaluation notes, transcript, and learner extension challenge | Join a live demo |
| Agentic Engineers Handbook | `/resources/ebooks/agentic-engineers-handbook` | Produce the real PDF; include architecture, tool design, MCP, memory, evals, guardrails, deployment, and observability | Download handbook |
| Free demo class event | `/resources/events/free-demo-class` | Connect to real scheduling data; add speakers, outcomes, agenda, timezone handling, registration confirmation, and replay policy | Reserve a seat |
| AI Engineer interview guide | `/resources/interview-guides/ai-engineer` | Add competency rubric, coding/evaluation exercise, system-design scenario, answer frameworks, and 14-day plan | Assess readiness |
| ServiceNow Administrator role | `/resources/job-roles/servicenow-administrator` | Add level-based competencies, weekly work, portfolio projects, current platform context, adjacent AI-agent skills, and sourced outlook | View ServiceNow path |

---

## 8. Priority-one internal-page backlog

Priority one provides complete coverage of the six editorial pillars and creates useful linking paths to major programs.

### 8.1 Blogs

| Proposed page and slug | Audience and angle | Core sections | Program connection | Required source/freshness |
|---|---|---|---|---|
| **Production AI Agents: From Prompt to Evaluated Workflow** `/resources/blog/production-ai-agent-lifecycle` | Developers moving beyond prototypes | Agent loop; tools; handoffs; memory; guardrails; human approval; traces; evaluation; deployment checklist | AI Engineer; Python + AI Agents | Official framework docs; review quarterly |
| **MCP Architecture and Security for Developers** `/resources/blog/mcp-architecture-security` | Developers and security practitioners | Host/client/server; tools/resources/prompts; transports; auth; scopes; token risks; threat model; secure lab | AI Engineer; AI Cybersecurity | MCP spec and security docs; review each spec release |
| **Building an Agent Evaluation Harness** `/resources/blog/agent-evaluation-harness` | AI engineers and testers | Task dataset; deterministic checks; rubric judging; tool-call assertions; regression; trace review; CI gate | Testing + AI Agents; AI Engineer | Official evaluation docs; runnable example required |
| **ServiceNow AI Agent Studio: A Governed ITSM Workflow** `/resources/blog/servicenow-ai-agent-itsm-workflow` | ServiceNow admins/developers | Use case; roles; tools; orchestration; ACLs; testing; escalation; monitoring | ServiceNow + AI Agents; ITSM; Development | ServiceNow release docs; review each family release |
| **Agentforce Builder, Agent Script, and Testing Explained** `/resources/blog/agentforce-builder-agent-script-testing` | Salesforce professionals | Agent design; topics/actions; Agent Script; data access; testing; tracing; deployment | Salesforce + Agentforce; Admin; Development | Salesforce current-release docs; review each release |
| **Why Semantic Models Matter for Power BI and Data Agents** `/resources/blog/semantic-models-for-ai-analytics` | Data analysts and BI developers | Business language; measures; relationships; descriptions; RLS/CLS; AI readiness; quality checklist | Power BI + Copilot; Data Analyst + AI | Microsoft Learn; review quarterly |
| **Running AI Workloads on Kubernetes** `/resources/blog/kubernetes-platform-engineering-ai` | DevOps/cloud engineers | Workload patterns; GPU scheduling concepts; secrets; observability; GitOps; scaling; cost; failure modes | Multi-Cloud DevOps + AI | CNCF/Kubernetes/cloud docs; review twice yearly |
| **Writing an AI Product Brief That Can Be Evaluated** `/resources/blog/ai-product-brief-evaluation` | Product owners and business analysts | Outcome; user workflow; constraints; data; risk; acceptance tests; evaluation rubric; rollout | AI Product Owner; Business Analyst + AI | Durable template; annual review |
| **Threat Modeling an Agentic Workflow** `/resources/blog/agentic-ai-threat-model` | Security, testing, and AI teams | Assets; trust boundaries; prompt injection; tool abuse; data exfiltration; approvals; monitoring; response plan | AI Cybersecurity; Testing + AI Agents | MITRE/NIST/OWASP; review quarterly |

### 8.2 Demos

| Demo and slug | Scenario and visible outcome | Must demonstrate | Related offering |
|---|---|---|---|
| **ServiceNow Incident Triage Agent** `/resources/demos/servicenow-incident-triage-agent` | Classify, enrich, route, and escalate an incident | Permissions, tool calls, audit trail, test cases, human handoff | ServiceNow + AI Agents |
| **Agentforce Customer-Service Assistant** `/resources/demos/agentforce-service-assistant` | Answer a grounded query and complete an approved CRM action | Grounding, action design, access control, testing, trace | Salesforce + Agentforce |
| **Data Pipeline Quality Copilot** `/resources/demos/data-pipeline-quality-copilot` | Detect a failed quality check and guide remediation | Ingestion, validation, lineage, alert, human approval | AI Data Engineering |
| **Power BI Executive Insight Assistant** `/resources/demos/power-bi-insight-assistant` | Ask a business question against a governed semantic model | Measures, metadata, RLS, verification, report follow-up | Power BI + Copilot; Data Analyst + AI |
| **Full-Stack Support Agent** `/resources/demos/full-stack-support-agent` | Web app with retrieval, tool use, and ticket escalation | UI/API boundaries, auth, persistence, evals, deployment | Full Stack + AI Agents; MERN/Java + AI |
| **Agent Observability on a Cloud-Native Stack** `/resources/demos/agent-observability-cloud-native` | Diagnose a slow or failing tool call | Traces, logs, metrics, SLO, rollback and cost signal | Multi-Cloud DevOps + AI |

Every demo should include a downloadable architecture diagram, transcript, sample test cases, and an extension exercise. Code should be linked only when a maintained repository exists.

### 8.3 Job-role pages

| Role and slug | Key differentiation | Portfolio proof | Program mapping |
|---|---|---|---|
| AI Engineer `/resources/job-roles/ai-engineer` | Builds evaluated AI systems, not only prompts | Tool-using agent with test set, traces, safety review, and deployment | AI Engineer |
| Agentic AI Engineer `/resources/job-roles/agentic-ai-engineer` | Designs multi-step workflows, tools, memory, and human control | Agent workflow with failure analysis and evaluation report | Python + AI Agents; Full Stack + AI Agents |
| ServiceNow AI Agent Specialist `/resources/job-roles/servicenow-ai-agent-specialist` | Combines platform governance with agentic workflow delivery | ITSM agent with ACL, test, and handoff evidence | ServiceNow + AI Agents |
| Salesforce Agentforce Specialist `/resources/job-roles/salesforce-agentforce-specialist` | Connects CRM data, actions, agent behavior, and testing | Grounded sales/service agent with trace and access model | Salesforce + Agentforce |
| AI Data Engineer `/resources/job-roles/ai-data-engineer` | Produces reliable, observable data products for AI | Quality-controlled pipeline and governed retrieval layer | AI Data Engineering |
| Data Analyst with AI `/resources/job-roles/data-analyst-ai` | Uses AI while retaining semantic and statistical judgment | Governed dashboard, validated insights, and decision memo | Data Analyst + AI; Power BI + Copilot |
| Platform/DevOps Engineer for AI `/resources/job-roles/platform-engineer-ai` | Operates scalable AI workloads and developer platforms | Deployment, observability, security, cost, and incident exercise | Multi-Cloud DevOps + AI |
| AI Product Owner `/resources/job-roles/ai-product-owner` | Defines measurable AI outcomes, risks, and rollout | AI product brief, evaluation rubric, and release plan | AI Product Owner |
| Business Analyst with AI `/resources/job-roles/business-analyst-ai` | Converts workflows and controls into testable AI requirements | Process model, data map, acceptance criteria, and risk log | Business Analyst + AI |
| AI Security Engineer `/resources/job-roles/ai-security-engineer` | Protects models, agents, data, tools, and operational workflows | Agent threat model, adversarial tests, and monitoring plan | AI Cybersecurity—publish only if active |
| Agent QA and Evaluation Engineer `/resources/job-roles/agent-evaluation-engineer` | Measures nondeterministic systems with repeatable evidence | Evaluation suite, error taxonomy, regression dashboard | Testing + AI Agents—publish only if active |

### 8.4 Interview guides

Create matching guides for the roles below. Each guide should contain a role-specific competency matrix, 25 curated questions, five answer frameworks, two practical scenarios, one take-home project, a scoring rubric, and a 14-day study plan.

| Guide | Distinct assessment areas | Related role/program |
|---|---|---|
| AI Engineer | Python, retrieval, tools, evals, system design, reliability, safety | AI Engineer |
| ServiceNow Administrator | Data model, ACLs, Flow Designer, ITSM, troubleshooting, governance | ServiceNow Administrator |
| ServiceNow AI Agent Specialist | Agent design, tools, orchestration, access, testing, escalation | ServiceNow + AI Agents |
| Agentforce Specialist | Salesforce data/security, actions, grounding, Agent Script, testing, traces | Salesforce + Agentforce |
| AI Data Engineer | SQL/Python, modeling, orchestration, data quality, streaming, observability | AI Data Engineering |
| Data Analyst with AI | SQL, statistics, semantic models, Power BI, validation, storytelling | Data Analyst + AI |
| Full-Stack AI Developer | frontend/backend, API design, auth, retrieval, evals, deployment | Full Stack programs |
| Platform/DevOps Engineer for AI | containers, Kubernetes, CI/CD, secrets, observability, cost, incidents | Multi-Cloud DevOps + AI |
| AI Product Owner | discovery, prioritization, experiments, evaluation, risk, adoption | AI Product Owner |
| Business Analyst with AI | process analysis, requirements, data, controls, acceptance testing, change | Business Analyst + AI |

### 8.5 Ebooks

| Ebook and slug | Chapter plan | Companion asset | Program mapping |
|---|---|---|---|
| **Agentic Engineers Handbook, 2026 Edition** `/resources/ebooks/agentic-engineers-handbook` | Agent anatomy; tool design; context/memory; MCP; orchestration; guardrails; evals; tracing; deployment; operations | Evaluation worksheet and architecture template | AI Engineer; Python/Full Stack + AI Agents |
| **MCP in Production** `/resources/ebooks/mcp-in-production` | Architecture; server design; transports; auth; scopes; consent; threat model; testing; observability; rollout | Secure-server checklist | AI Engineer; AI Cybersecurity |
| **Enterprise Agent Delivery Playbook** `/resources/ebooks/enterprise-agent-delivery-playbook` | Use-case selection; workflow mapping; data/access; action design; testing; human control; governance; adoption | Use-case scoring workbook | ServiceNow + AI Agents; Salesforce + Agentforce |
| **Semantic Models for AI-Ready Analytics** `/resources/ebooks/semantic-models-ai-analytics` | Business vocabulary; star schemas; measures; descriptions; security; testing; data agents; governance | Model-readiness checklist | Power BI + Copilot; Data Analyst + AI |
| **Agentic AI Security Field Guide** `/resources/ebooks/agentic-ai-security-field-guide` | Threats; trust boundaries; tool risk; prompt injection; identity; secrets; approvals; evals; monitoring; response | Threat-model canvas | AI Cybersecurity; Testing + AI Agents |

### 8.6 Events

| Event series | Format | Promise | Follow-up path |
|---|---|---|---|
| Build an AI Agent: Live Class | Weekly, 60 minutes | See one complete agent workflow and its evaluation | AI Engineer demo → program curriculum |
| ServiceNow AI Agent Clinic | Twice monthly, 60 minutes | Review one ITSM use case, access model, and test plan | ServiceNow demo → specialist role guide |
| Agentforce Build and Test Lab | Twice monthly, 60 minutes | Design one CRM action and validate agent behavior | Agentforce demo → interview guide |
| Data and Power BI AI Clinic | Monthly, 60 minutes | Improve a semantic model and verify an AI-generated insight | Power BI demo → data role guide |
| Portfolio Review for AI Roles | Monthly, 75 minutes | Score projects against a published role rubric | Job role → interview guide → advisor |
| Interview Practice Lab | Monthly by role family | Work through one scenario and a scoring rubric | Interview guide → readiness assessment |

Do not create separate static pages for every occurrence. Use one recurring-event detail page connected to structured schedule records.

---

## 9. Priority-two specialist coverage

Once priority one is live and measured, create specialist clusters for the established Salesforce and ServiceNow course families.

### Salesforce cluster

- Role pages: Salesforce Administrator, Salesforce Developer, Data Cloud Consultant, Marketing Cloud Specialist, Revenue Cloud Consultant
- Interview guides matching each role
- Blogs: permission design, Apex testing, Data Cloud identity/resolution concepts, marketing automation governance, revenue lifecycle architecture
- Demos: admin automation, Data Cloud audience workflow, Apex integration, governed campaign journey, quote-to-cash scenario
- One “Salesforce career pathway” comparison page linking all specialist routes

### ServiceNow cluster

- Role pages: ServiceNow Developer, ITSM Specialist, ITOM Specialist, ITAM Specialist, HRSD Consultant, CSM Specialist, GRC/IRM Specialist
- Interview guides matching each role
- Blogs: ACL design, Flow Designer patterns, CMDB/data quality, discovery/service mapping, asset lifecycle, HR case privacy, CSM workflows, risk/control mapping
- Demos: workflow automation, governed integration, CMDB quality investigation, ITOM event workflow, asset lifecycle, HR case, customer case, control evidence workflow
- One “ServiceNow career pathway” comparison page linking admin, developer, workflow, operations, and AI-agent routes

### Publication rule for specialist content

Use version-neutral fundamentals where possible. When a page references a specific platform release or UI, display the release family and last-tested date prominently.

---

## 10. Topic-cluster linking model

Every priority program should have a complete learning loop.

| Topic pillar | Discover | See | Deepen | Career | Prepare | Convert |
|---|---|---|---|---|---|---|
| Agentic AI | Production agent lifecycle blog | AI Engineer demo | Agentic Engineers Handbook | AI Engineer role | AI Engineer interview guide | AI Engineer program |
| ServiceNow AI | Agent Studio workflow blog | Incident triage demo | Enterprise Agent Playbook | ServiceNow AI Agent Specialist | Matching interview guide | ServiceNow + AI Agents |
| Salesforce AI | Agentforce Builder article | Service assistant demo | Enterprise Agent Playbook | Agentforce Specialist | Matching interview guide | Salesforce + Agentforce |
| Data/BI | Semantic models article | Power BI insight assistant | AI-Ready Analytics ebook | Data Analyst with AI | Matching interview guide | Data Analyst + AI / Power BI + Copilot |
| Cloud/DevOps | Kubernetes for AI article | Observability demo | Agentic Engineers Handbook | Platform Engineer for AI | Matching interview guide | Multi-Cloud DevOps + AI |
| Product/BA | AI product brief article | Product discovery workshop replay | Use-case scoring workbook | AI Product Owner / BA with AI | Matching guides | Relevant program |
| AI security/testing | Threat-model article | Adversarial test demo | Security Field Guide | AI Security / Agent Evaluation Engineer | Matching guides | Active offering only |

### Internal-linking rules

- Each article links to one demo, one role/guide, and one program.
- Each demo links to its explanatory article, project skills, and program.
- Each role links to its matching interview guide and at least two proof-of-skill demos.
- Each interview guide links back to the role competency map, not only to a sales page.
- Each ebook landing page links to two preview articles and one related event.
- Avoid sitewide blocks containing every program; relevance is more useful than volume.

---

## 11. Editorial and page-writing standards

### Voice

- Clear, direct, technically credible, and encouraging
- Written for intelligent learners who may be new to the topic
- Specific about outcomes, prerequisites, trade-offs, and limitations
- Practical before promotional
- Honest when guidance depends on a platform version, employer, geography, or experience level

### Content rules

1. Open with the reader's problem, not Edify Nuva's history.
2. Define jargon at first use.
3. Use one running example wherever possible.
4. Include failure cases and limitations, not only the happy path.
5. Separate facts, informed interpretation, and Edify Nuva recommendations.
6. Link technical claims to primary documentation.
7. Use screenshots only when the current release has been verified.
8. Use original diagrams, checklists, rubrics, and examples.
9. Do not invent testimonials, employers, salaries, view counts, speakers, or outcomes.
10. Mention the related program transparently; do not disguise advertising as editorial advice.

### Metadata and structured data

| Resource | Recommended structured data | Required metadata |
|---|---|---|
| Blog | `Article`, `BreadcrumbList` | Author, reviewer, dates, image, description |
| Demo | `VideoObject`, `Article`, `BreadcrumbList` | Duration, thumbnail, upload date, transcript, chapters |
| Event | `Event`, `BreadcrumbList` | Start/end, timezone, attendance mode, location URL, organizer, offer |
| Ebook | `Book` or `CreativeWork`, `BreadcrumbList` | Edition, author, date, format, cover, description |
| Interview guide | `Article`, `BreadcrumbList` | Role, level, reviewer, updated date |
| Job role | `Article`, `BreadcrumbList` | Role, region scope, reviewer, updated date; never fake `JobPosting` |

---

## 12. Research, review, and freshness workflow

### Source hierarchy

1. Official platform documentation and specifications
2. Government, standards bodies, and recognized industry frameworks
3. Original research with disclosed methodology
4. Reputable secondary analysis
5. Community sources only for clearly labeled practitioner perspectives

### Required workflow per page

1. Approve page brief, audience, search intent, and program mapping.
2. Assign writer and subject-matter reviewer.
3. Create a source log with URL, publisher, accessed date, and supported claim.
4. Draft the practical artifact before polishing the article.
5. Technical reviewer verifies workflow, commands, screenshots, and caveats.
6. Content owner checks brand language, CTA, accessibility, and claim register.
7. Publish with `updatedAt` and `nextReviewAt`.
8. Re-test links and assets after publication.
9. Refresh or archive when the review date expires.

### Freshness classes

| Class | Content | Review frequency |
|---|---|---|
| A: Release-sensitive | Platform UI, feature availability, APIs, certification details | Every platform release or quarterly |
| B: Market-sensitive | Job outlook, salary, hiring process, workforce statistics | Every six months |
| C: Practice-sensitive | Framework comparisons, architecture, security guidance | Every six months |
| D: Durable | Fundamentals, problem-solving frameworks, project rubrics | Annually |
| E: Scheduled | Events, cohort dates, registration | Continuously from authoritative schedule data |

---

## 13. Twelve-week production plan

### Weeks 1–2: foundation and integrity

- Confirm active program/course inventory.
- Resolve duration, module, cohort, and certification contradictions.
- Establish claim register and source-log template.
- Finalize shared content model and URL convention.
- Upgrade the six existing detail pages to their minimum complete state.
- Connect events to live schedule data and downloads to real files.

### Weeks 3–5: flagship career journeys

- Publish AI Engineer and Agentic AI Engineer role pages.
- Publish matching AI Engineer interview guide.
- Publish production-agent, MCP, and evaluation articles.
- Complete the Agentic Engineers Handbook.
- Release one fully working AI Engineer demo.

### Weeks 6–8: enterprise and data clusters

- Publish ServiceNow AI Agent and Agentforce role/guide pairs.
- Publish ServiceNow and Agentforce technical articles and demos.
- Publish Data Analyst and AI Data Engineer role/guide pairs.
- Publish semantic-model article and Power BI demo.

### Weeks 9–10: cloud, product, and risk

- Publish Platform Engineer, AI Product Owner, and Business Analyst role/guide pairs.
- Publish Kubernetes/AI, AI product brief, and threat-model articles.
- Publish observability demo and product workshop event.
- Release Enterprise Agent Delivery Playbook.

### Weeks 11–12: optimization and next wave

- Test mobile layout, accessibility, metadata, forms, downloads, video captions, and structured data.
- Review internal-link coverage and orphaned pages.
- Compare engagement and conversion by resource type.
- Refresh weak titles/intros/CTAs based on evidence.
- Select priority-two Salesforce and ServiceNow pages from user demand and program strategy.

---

## 14. Measurement framework

The Resources system should be measured as a learning journey, not only by traffic.

| Goal | Primary measures | Diagnostic measures |
|---|---|---|
| Discovery | Qualified organic visits; non-brand impressions | Topic/role query coverage; click-through rate |
| Learning | Engaged time; 50%/90% scroll; video completion | Diagram interaction; transcript use; outbound source clicks |
| Utility | Ebook downloads; checklist use; event registrations | Form completion; download success; calendar adds |
| Journey | Clicks to related demo/role/guide/program | Internal-link path; return visits; assisted conversions |
| Commercial intent | Curriculum views; advisor bookings; qualified enquiries | Resource-to-program conversion by topic |
| Trust/quality | Low correction rate; refresh compliance; accessibility score | Broken links; outdated pages; source coverage |

Recommended event names: `resource_view`, `resource_50_scroll`, `resource_complete`, `video_start`, `video_complete`, `ebook_download`, `event_register`, `related_resource_click`, `program_cta_click`, and `advisor_booking_start`.

---

## 15. Definition of done for every internal page

A page is ready for development review only when:

- The audience, search intent, and one primary outcome are explicit.
- The page contains original educational value, not only marketing copy.
- All platform and market claims have primary or authoritative sources.
- Program facts match the approved source of truth.
- The technical example has been tested by a named reviewer.
- The CTA is relevant to the topic and works.
- Related-resource links create a sensible next step.
- Images have alt text and do not contain essential untranscribed text.
- Videos have captions, transcripts, and working poster images.
- Downloads exist, open correctly, and match the advertised edition.
- Event date/time/timezone and registration behavior are verified.
- Metadata, canonical URL, social image, breadcrumbs, and structured data are present.
- Mobile layout, keyboard access, focus state, color contrast, and forms pass QA.
- `updatedAt`, `nextReviewAt`, writer, and reviewer are recorded.

---

## 16. Recommended first implementation batch

Build the following pages first because together they demonstrate the complete shared Resources system and support the strongest cross-program journey:

1. Upgrade **AI Engineer Demo** with a real video, transcript, architecture, and evaluation evidence.
2. Upgrade **AI Engineer Interview Guide** with a competency matrix and practical assessment.
3. Create **AI Engineer Job Role**.
4. Create **Production AI Agent Lifecycle** article.
5. Complete **Agentic Engineers Handbook** and its real downloadable file.
6. Upgrade **ServiceNow AI Agent Studio** article with a governed incident-triage example.
7. Create **ServiceNow Incident Triage Agent** demo.
8. Create **ServiceNow AI Agent Specialist** role and interview guide.
9. Create **Semantic Models for AI Analytics** article.
10. Create **Data Analyst with AI** role and interview guide.

This batch validates all six content templates, establishes two major topic clusters, and creates reusable patterns before the larger specialist expansion.

---

## 17. Primary research references

- [OpenAI Agents SDK](https://openai.github.io/openai-agents-python/)
- [Model Context Protocol architecture](https://modelcontextprotocol.io/docs/learn/architecture)
- [MCP authorization specification](https://modelcontextprotocol.io/specification/2025-11-25/basic/authorization)
- [MCP security best practices](https://modelcontextprotocol.io/docs/tutorials/security/security_best_practices)
- [Salesforce Agentforce developer guidance](https://developer.salesforce.com/docs/ai/agentforce/guide/get-started-agents.html)
- [ServiceNow AI Agent Studio](https://www.servicenow.com/docs/r/intelligent-experiences/ai-agent-studio.html?contentId=wf_5prJ0s6ohOMeUSKrDPQ)
- [ServiceNow: Exploring AI Agents](https://www.servicenow.com/docs/r/xanadu/intelligent-experiences/exploring-ai-agents.html)
- [Microsoft Fabric data agents and Power BI](https://learn.microsoft.com/en-us/fabric/data-science/data-agent-copilot-powerbi)
- [Microsoft semantic model best practices for AI](https://learn.microsoft.com/en-us/fabric/data-science/semantic-model-best-practices)
- [Power BI agentic development](https://learn.microsoft.com/en-us/power-bi/developer/agentic/)
- [Amazon Bedrock AgentCore](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/what-is-bedrock-agentcore.html)
- [CNCF Annual Cloud Native Survey announcement](https://www.cncf.io/announcements/2026/01/20/kubernetes-established-as-the-de-facto-operating-system-for-ai-as-production-use-hits-82-in-2025-cncf-annual-cloud-native-survey/)
- [MITRE ATLAS](https://atlas.mitre.org/)
- [NIST AI Resource Center](https://airc.nist.gov/)
- [World Economic Forum: Future of Jobs 2025—Skills Outlook](https://www.weforum.org/publications/the-future-of-jobs-report-2025/in-full/3-skills-outlook/)

---

## 18. Immediate decisions required before detailed copywriting

1. Approve the six editorial pillars and priority-one backlog.
2. Confirm which programs are active, paused, or retired.
3. Maintain curriculum section totals as the source of truth for module counts; keep program durations unpublished.
4. Approve a single source of truth for scheduled events and other changing program facts.
5. Decide the final detail-page URL convention.
6. Identify the technical reviewer for each pillar.
7. Confirm whether ebook downloads are gated or ungated.
8. Confirm the event/registration system and video-hosting platform.
9. Select the first implementation batch or revise its order based on commercial priority.
