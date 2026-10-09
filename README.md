# Edify Nuva Website

Edify Nuva website for the isolated admissions Dev environment. The frontend is plain HTML, CSS, and JavaScript, with Vercel serverless functions for secure CRM submission and the Dev/Test AI Program Advisor. It does not require a build step.

## Run locally

Requirements: Python 3 (included with modern macOS installations).

```bash
cd edifynuva-website
python3 -m http.server 8000
```

Open <http://localhost:8000/> in a browser. Stop the server with `Ctrl+C`.

The local Python server is intended for content and UI development. Apache rules in `.htaccess` and Vercel redirects/headers in `vercel.json` are applied only by their respective hosting platforms.

To test form submission locally, install the Vercel CLI, copy `.env.example` to `.env.local`, add a newly rotated `CRM_INTAKE_KEY`, and run `vercel dev`. Never reuse the credential that was previously embedded in the frontend.

## Edify Nuva AI Program Advisor

The Ask Edify Nuva advisor appears on supported Dev pages on desktop and mobile. Its bottom-right pill expands into a wider composer with suggestions while the website remains visible and the site header stays clear. Conversation history persists in this browser for up to seven days. Voice dictation is opt-in; attachments currently support small text notes only.

`/api/sales-agent` calls the AWS visitor advisor through a server-side proxy. The visitor service uses explicitly published brochure versions and public course information; private staff CRM records remain protected. Approved brochure answers include source pages. Secrets stay server-side. See `.env.example` for configuration names.

After explicit consent and a response-channel choice, `/api/intake` creates a Website conversation in the CRM. Staff reply through the Inbox and `/api/web-chat` returns visitor-authorized messages. Optional marketing email and WhatsApp choices are independent of an enquiry-response request and default to off.

Run `npm ci` and `npm run check` for offline site, advisor, API-boundary, catalog, CMS and brand checks. The live Dev application is https://edifynuva-admissions-website-dev.vercel.app/. See [repository baseline](REPOSITORY_BASELINE.md).

## Notion website CMS

The editorial CMS lives in [Edify Nuva Website CMS](https://app.notion.com/p/3ba721c43a97817fb07cf576218137e0). Notion is used at build time; public pages never request Notion directly.

The publishing flow is:

1. Edit content in Notion and move the record to `In Review`.
2. After approval, set it to `Approved` with a publish target of `Dev` or `Both`.
3. Pull a versioned snapshot, validate it, and apply supported controlled fields.
4. Run the complete site audit and preview on `dev.edifynuva.com`.
5. Promote the same Git commit to production only after explicit approval.

Configure a Notion internal integration in `.env.local`; never commit its token:

```bash
NOTION_TOKEN=replace_with_internal_integration_token
NOTION_API_VERSION=2025-09-03
NOTION_WEBSITE_PAGES_DATA_SOURCE_ID=9c819eab-2960-4fa3-9cf4-4912417c6dff
NOTION_SHARED_CONTENT_DATA_SOURCE_ID=285926fc-81db-4ab5-b68c-a38eee7658e3
NOTION_PAGE_SECTIONS_DATA_SOURCE_ID=8bf5840a-cc33-4cd1-ba10-4922eaca3e4d
```

Share all three CMS databases with the integration, then run:

```bash
npm run cms:sync
npm run cms:validate
npm run cms:apply
npm run check
```

`npm run cms:preview` runs the four steps as one Dev-first workflow. The committed `cms/snapshots/dev.json` is the last valid content snapshot, so normal builds remain available if Notion is temporarily unavailable.

Production CMS operations are deliberately blocked unless `--allow-production` or `CMS_ALLOW_PRODUCTION=true` is supplied. This flag does not deploy by itself; it only permits creation or application of a production-target snapshot.

Structured body content lives in the **Page Sections** database as one approved record per field. All 54 current Program, Course, Company and Resource Detail routes now expose their hero summary; the homepage, AI Engineer program, ServiceNow ITSM course and Journal listing also expose the complete five-field hero pilot. Each record maps to a repository-owned `data-cms-field` marker; Notion cannot supply selectors or change layout, scripts, event handlers or arbitrary markup. Inline HTML is restricted to `br`, `strong`, `em` and approved design-system span classes. Media records require a file, alt text, asset owner and license/source before validation can pass.

`npm run cms:parity` verifies reviewed structure fingerprints for every mapped template while ignoring the approved editable field contents. When a deliberate code-owned layout change is reviewed, refresh the baseline with `npm run cms:parity:update` and review the resulting JSON diff.

Support covers page routes, workflows, SEO metadata, shared facts, contact details, claims, FAQs, testimonials and the allowlisted structured fields. Layout and reusable components remain code-owned. Unmapped body changes are reported instead of being applied destructively.

## Edify Nuva MCP server

The repository includes a read-only Model Context Protocol server for approved public website knowledge. It builds its searchable corpus from `sitemap.xml`, local HTML pages, and `data/program-catalog.json`; it does not read environment secrets, private learner/CRM data, internal pricing, or draft Notion records.

Available tools:

- `search` and `fetch`: citation-ready website discovery and page retrieval
- `list_programs` and `get_program`: deterministic access to the active program catalog
- `get_site_facts`: approved website facts and catalog counts

Run the local stdio server for Codex or another desktop MCP client:

```bash
npm install
npm run mcp:stdio
```

For Codex, add this to `~/.codex/config.toml` (or a trusted project's `.codex/config.toml`), replacing the path if the repository is moved:

```toml
[mcp_servers.edify-nuva]
command = "npm"
args = ["run", "mcp:stdio"]
cwd = "/Users/kona/Documents/Edify Nuva WebSite/edifynuva-website"
```

The Vercel-compatible Streamable HTTP endpoint is `/api/mcp`. Deploy it only after local tool testing and a Dev review. The endpoint is intentionally unauthenticated because it exposes only the same approved public content as the website; add OAuth before introducing any private data or write-capable tools.

Run the MCP-specific checks with `npm run mcp:test`. The existing complete `npm run check` command also includes them through the shared test directory.

## Project structure

- `index.html` and root-level HTML files: primary site pages
- `programs/`: current program landing pages
- `courses/`: legacy course landing pages and legacy assets
- `demos/`: demo-class pages
- `css/`: shared styles
- `js/`: shared scripts and the intake form
- `api/intake.js`: server-side CRM proxy used by the intake form
- `api/sales-agent.js`: Dev/Test server-side OpenAI program-advisor endpoint
- `images/`: site images and brand assets
- `vercel.json`: Vercel redirects, clean URLs, caching, and security headers
- `.htaccess`: Apache/cPanel production rules
- `sitemap.xml` and `robots.txt`: search-engine discovery configuration
- `cms/`: versioned Notion CMS configuration, snapshots, and applied state
- `scripts/cms/`: Notion sync, validation, controlled application, and local baseline tools

## Before publishing or pushing publicly

1. Rotate the CRM intake credential that was present in the original archive.
2. Configure the rotated value as the `CRM_INTAKE_KEY` environment variable in Vercel.
3. Confirm rate limiting or bot protection is enabled on the CRM intake service before a high-traffic launch.
4. Re-run the local link/asset and browser checks before deployment.

Do not commit real secrets or local `.env` files. GitHub publication should wait until item 1 is complete, because deleting a credential in a later commit does not remove it from Git history.
