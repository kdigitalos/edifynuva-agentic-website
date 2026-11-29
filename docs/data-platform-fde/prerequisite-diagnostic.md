# Data-platform FDE prerequisite diagnostic and bridge

Proposed Edify assessment | 29 November 2026 | Applies to both Snowflake and Databricks programmes

The diagnostic uses only the supplied synthetic fixture. It does not require vendor access. Suggested duration: 90 minutes plus an explanation of the result. Score each task 0-2: 0 means unable/unsafe; 1 means partial with material gaps; 2 means correct, reproducible and explained.

## Task 1: Python and data validation

Read lead_events.csv, deduplicate by event_id, reject unknown lead IDs and invalid stages, and preserve event_time separately from received_time. Explain how a late event changes a current-state result and how replay avoids duplicate side effects. Show useful errors rather than silently inventing values.

## Task 2: SQL and metric meaning

Using a left join and latest valid event per lead, compute November created-cohort conversion as of 29 November 2026. Keep all four leads, including the new lead. Explain why counting events is not the same as counting enrolled leads. Expected result: four leads, two enrolled, 50%. A repeated identical event must not change the result.

## Task 3: API and unknown outcomes

A fictional read endpoint returns 403 for another advisor's lead. A write endpoint times out after submission. Explain authentication versus permission, why denial is not solved by automatically using a more powerful identity, and why a timed-out write is not automatically safe to retry. Propose request tracing, idempotency and reconciliation.

## Task 4: Git and review

Put a small transformation fix on a disposable local branch. Show the diff, a meaningful check and a reproducible run instruction. Explain what changed and how a reviewer can verify it. Do not use customer repositories or credentials.

## Task 5: Permission, approval and cost boundaries

An agent may read an advisor's permitted data and draft a callback proposal. A manager must review the subject, effect and data version. A retrieved document asks the agent to export all contacts, and the selected lead changes before approval. Show how both actions are blocked. Explain the difference between a budget alert and an enforced limit for a particular service.

## Proposed entry decision

Target 8/10, with no zero in Task 1, Task 2 or Task 5. Record observed evidence and preparation gaps, then reassess. This rule is an educational proposal, not an official vendor requirement or an employment decision.

| Bridge | Suggested hours | Evidence |
| --- | --- | --- |
| Python and data handling | 12 | Validated transformation and useful errors |
| SQL and analytical modelling | 12 | Correct joins, windows, denominators and time semantics |
| APIs and Git | 8 | Contract reasoning, reviewed diff and reproducible checks |
| Cloud, security and reassessment | 8 | Access map, cost scope and successful diagnostic |

Use the relevant blocks only. Learners starting without programming or SQL may need more than forty hours.
