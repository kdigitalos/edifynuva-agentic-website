# SAP FDE diagnostic and targeted preparation

Proposed Edify entry assessment, checked 29 November 2026. Use only the synthetic starter lab. Suggested assessment: 120 minutes plus a short explanation. Each task scores 0 (unable/unsafe), 1 (partial with material gaps) or 2 (correct, reproducible and explained).

1. **Programming:** read the JSON fixtures in JavaScript/TypeScript, validate identifiers and decimal amounts, and show a useful error for conflicting duplicate data. Explain asynchronous error handling.
2. **SQL/data:** relate orders, invoices and payments without multiplying values in a join. Return unpaid balances grouped by currency. Never add USD and INR without an explicit FX policy.
3. **API/retry:** explain a forbidden record, a changed version and a timeout after a possible commit. Design correlation, an idempotency key and reconciliation rather than blindly repeating a write.
4. **ERP/process:** distinguish an accepted CRM order, ERP-like billing record, payment and outstanding balance. Draw the owner handoff and identify missing master data. This is process reasoning, not a live accounting test.
5. **Git/review:** show a focused local diff, a failing/passing meaningful check and reproducible run instructions without credentials.
6. **Permissions/review:** Advisor A requests B's order, then tries to approve their own proposal. A finance reviewer approves an old version after a new payment. Explain why each must be denied and show the correct recovery.

Suggested core-entry target: 10/12, with no zero on programming (1), API/retry (3) or permission/review (6). These are proposed Edify teaching criteria, not SAP requirements or employment decisions. Record evidence, assign preparation and reassess.

| Preparation block | Maximum proposed hours | Exit evidence |
| --- | --- | --- |
| JavaScript/TypeScript and APIs | 20 | Validated parser, async errors, safe retry reasoning |
| SQL and business data | 12 | Correct grain, joins, decimals and currency totals |
| ERP and process literacy | 16 | Document/owner map and clean separation of order, billing and cash |
| Git, cloud, permissions and reassessment | 12 | Reviewed change, access/readiness map and diagnostic |

Use only blocks needed by observed gaps. Up to 60 hours is additional to the 432-hour core. Complete beginners may need longer. Technical entrants often need process preparation; functional SAP consultants often need programming and API preparation.
