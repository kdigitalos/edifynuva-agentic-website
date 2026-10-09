# Admissions Dev website

This checkout belongs to the independent Admissions Dev environment. See [the environment guide](../README.md) for start, stop, status and verification commands. Run `python3 manage.py start` from the parent environment folder to start its CRM, website and separate database.

CRM: http://127.0.0.1:4100/admissions. Website: http://127.0.0.1:4200. The separate database is `edifynuva_admissions_dev` on port 55449; its data lives under the parent folder's `runtime/postgres`.

All settings are fresh, local, and ignored by Git. Only synthetic sample data is seeded. Provider delivery and model runs remain disabled. Do not use credentials or database records from other environments.

For CRM migrations, use `npm run db:migrate:local` from `edifynuva-crm/web`. It checks this environment before running. Use `npm run seed:local` to add synthetic fixtures without resetting existing rows. Use `npm run test:local` for CRM regressions and `node --test tests/*.test.mjs` from the website for website tests.

Current development includes enquiry retry protection using transactionally persisted receipts. AI assistance, advisor allocation and ChatGPT Work/Dot integration are subsequent work.
