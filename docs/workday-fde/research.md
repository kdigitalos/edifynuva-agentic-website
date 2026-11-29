# Workday FDE research and course decisions

Research checked 28 November 2026. Primary Workday sources only. Publication dates take precedence over search-engine crawl labels.

## Main finding

A combined course is justified. Workday’s current FDE descriptions pair customer deployment and feedback with implementation and agent engineering. That supports teaching functional context and software delivery together; it does not imply that a short course makes a beginner eligible for every FDE vacancy. [S4, S5]

## What changed recently

- October 2026 availability supersedes the June early-access wording for Developer Agent and Agent-Ready Tools. Workday now places these with Custom Agents in Extend AI and announces Agent Harness availability. [S1]
- The open Developer Program and personal-tenant beta create a possible training route. The public FAQ still limits availability and describes an NLE test tenant; do not promise every learner a full implementation tenant or every product entitlement. [S2, S3]
- Agent Passport is described as Early Access in Rising product announcements. Future-facing Context Service and Grounded Reasoning announcements do not establish a guaranteed class lab. [S1, S9]
- Public developer documentation supports concrete Orchestrate, API, security, lifecycle and observability work. Course design should preserve these fundamentals alongside AI-assisted development. [S8, S11]
- Official learning and credential routes exist through Workday programmes. That is separate from Edify’s independent course assessment; affiliation, eligibility and exam access are not established by this research. [S10]

## Curriculum consequences

Teach HCM and Finance process meaning before agent actions. Require code, API/data and Git readiness. Give integrations, Extend/Orchestrate, testing, customer discovery, handover and field feedback real assessment weight. Include current agent tooling without treating plain-language generation as engineering review. Keep EIB and Studio literacy; this review found no basis to advertise them as universally retired.

Proposed educational choices such as sixteen modules, 192 guided hours, 96 practice hours, the 40-hour bridge and pass thresholds are Edify design recommendations, not Workday requirements or vendor claims.

## Website finding

The local active Dev source has 36 active programmes and ten paused Workday entries. Its hosting redirects Workday programme routes to the directory. The new proposal therefore uses a separate noindex course preview under /previews/workday-fde instead of silently reopening old offerings or increasing the approved public count. This is a Dev review artifact, not an approved enrolment announcement.

## Availability matrix

| Item | Public evidence status | Teaching treatment |
| --- | --- | --- |
| Extend/Orchestrate | Current platform capabilities | Native labs only with verified entitlements |
| Developer Agent, Custom Agents, Agent-Ready Tools | GA announcement in Extend AI | Core concepts; environment-specific execution |
| Agent Harness | GA announcement | Runtime design and verified native lab where permitted |
| Data Cloud / Live Data Query | GA announcement | Conditional native lab or labelled synthetic SQL |
| Personal developer tenant | Open access beta; limited availability | Possible route, not a per-learner guarantee |
| Agent Passport | Early Access described | Governance awareness and conditional demo |
| Agent Context Service / Grounded Reasoning | Announced future/early-access timing | Optional research; no access promise |
| Official certification | Separate Workday programme route | No Edify affiliation or exam promise inferred |

## Evidence register

### S1 Workday Trusted Agent Platform announcement

13 October 2026. [Primary source](https://newsroom.workday.com/2026-10-13-Workdays-Trusted-Agent-Platform-Now-Delivers-Headless-Access-to-HR-and-Finance,-Letting-Customers-Build-and-Run-Lawful-AI-Agents).

Announces GA for Agent Harness and the Extend AI agent-building capabilities; distinguishes later Context Service and Grounded Reasoning availability.

### S2 The Workday Developer Program Is Open

14 October 2026. [Primary source](https://blog.workday.com/en-us/workday-open-developer-platform-generally-available.html).

Public developer onboarding and personal development-tenant requests are available through an open access beta.

### S3 Workday Developer Program FAQ

Live FAQ checked 28 November 2026. [Primary source](https://github.com/Workday/WorkdayDeveloperProgram/blob/main/FAQ.md).

Beta tenant availability is limited; NLE test tenants do not include every traditional GMS user or configuration.

### S4 Workday FDE Developer Platform role JR-0111465

Listing checked 28 November 2026. [Primary source](https://workday.wd5.myworkdayjobs.com/en-US/Workday/job/Forward-Deployed-Engineer_JR-0111465).

Role evidence combines hands-on development, customer delivery, agent systems and Workday platform knowledge; a listing is not a placement guarantee.

### S5 Workday FDE AI Products role JR-0111367

Listing checked 28 November 2026. [Primary source](https://workday.wd5.myworkdayjobs.com/en-US/workday/job/USA-CA-Pleasanton/Forward-Deployed-Engineer--AI-Products_JR-0111367-1).

Customer deployment, configuration, testing and field feedback are integral to the role.

### S6 Workday Build

Checked 28 November 2026. [Primary source](https://www.workday.com/en-us/why-workday/workday-build.html).

Positions apps, integrations, agent tools and analytics as parts of the developer platform.

### S7 Workday Extend Agent and App Builder

Checked 28 November 2026. [Primary source](https://www.workday.com/en-us/ai-platform/agent-app-builder.html).

Current product language centres Extend and agent/app creation; entitlement still needs verification.

### S8 Getting Started with Orchestrate

Public developer documentation checked 28 November 2026. [Primary source](https://developer.workday.com/doc/GUID-2c736e32-c984-4779-b000-4fdd3fae4c23-enHYPHENus.md).

Supports concrete teaching of orchestration design and integration patterns rather than treating integration as prompt writing.

### S9 Workday Rising 2026 product announcements

October 2026 announcement checked 28 November 2026. [Primary source](https://blog.workday.com/en-us/rising-product-announcements.html).

Describes Agent Passport as Early Access; do not promise it as an unrestricted core lab.

### S10 Workday Developer Learning Network

Checked 28 November 2026. [Primary source](https://developer.workday.com/community/developer-learning-network).

Official education and credential routes have their own programme and affiliation conditions; independent Edify assessment is separate.

### S11 Workday public developer documentation index

Checked 28 November 2026. [Primary source](https://developer.workday.com/llms.txt).

Provides public references for integration security, lifecycle, logs, APIs and retry/error handling; console tools require an account.
