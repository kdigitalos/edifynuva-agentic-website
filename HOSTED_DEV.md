# Edify Nuva website Dev
This branch deploys only to the separate Vercel project edifynuva-admissions-website-dev. It must not be merged or deployed to the production website without reviewing the Dev-only controls.

The website server uses CRM_API_BASE=https://edifynuva-admissions-crm-dev.vercel.app/api and a dedicated CRM_INTAKE_KEY. WEBSITE_DEV_ENV=1 enforces that CRM target. WEBSITE_ADVISOR_ENABLED=1 routes bounded AI requests through the CRM's existing OpenAI connection. The browser receives neither key.

The CRM enables WEBSITE_CHAT_ENABLED=1 and WEBSITE_ADVISOR_ENABLED=1. External email delivery and WEBSITE_AUTOMATIONS_ENABLED remain disabled. Human replies travel only within the website Inbox channel. General enquiry contact requests do not grant marketing channel consent.

The checked-in approved catalogue supplies the program selector. CRM seed-website-catalog-dev.ts validates the dedicated hosted Dev database and deployment marker, then synchronizes 36 active programs without inventing prices or durations.

All hosts send noindex/nofollow/noarchive; robots.txt blocks crawling. Dev pages display a banner, omit production analytics and support widgets, and disable external payment/contact links. Only synthetic enquiries should be entered.

Run npm run check before deploying. Confirm a saved LEAD reference, retry idempotency, selected program, assignment, unassessed score, zero marketing consent, ChatGPT read-back, and website Inbox exchange. Keep private settings outside version control.
