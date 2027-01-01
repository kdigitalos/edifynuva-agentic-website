# Edify Nuva website

A static website. Pages are JSON files, a small Node script turns them into HTML, and one server function sends the forms to the CRM. There is nothing to install: you need Node 22 or later (24 is what the live project uses).

## See it on your computer

```bash
npm run build
npm start
```

Then open http://localhost:4495. Forms show a "please call or message us" note locally, because the CRM is not connected there.

## Where to edit

| To change | Edit |
|---|---|
| Words on a page | `content/pages/`, one JSON file per page. The `path` line inside is the page address |
| Page title and Google description | `title` and `description` at the top of the same file |
| Alumni, company logos, the four headline numbers | `content/data/alumni.json`, `companies.json`, `stats.json` |
| Phone numbers, email, address, menu | `src/lib/site.mjs` |
| The seven FDE programs and their shared modules | `src/lib/programs.mjs` |
| Layout of all course pages | `src/lib/course.mjs` |
| Colors, type and spacing | `public/assets/css/site.css` |
| A brochure | Open the editable brochure in Chrome, click a text, type, then choose Save as PDF. Put the PDF in `public/assets/brochures/` under the name of the one it replaces |
| Redirects from old addresses | `content/data/redirects.json` |

Do not edit the built HTML. The next build replaces it.

The build stops with a message if a page has a broken image, a broken link, a long dash or an exclamation mark, or a title or description that is too long.

## Put it live

Vercel publishes the `main` branch of this repository to www.edifynuva.com. Push a branch first, look at its preview address, then merge it into `main`.

After changing `content/data/redirects.json`, run `node tools/check-vercel.mjs --write`.

### Settings the form needs

These names must exist in the Vercel project. Their values are secret, so they are not in this code.

- `CRM_INTAKE_KEY`
- `CRM_API_BASE`
- `ENVIRONMENT_NAME`
- `WEBSITE_DEV_ENV`
- `WEBSITE_PRODUCTION_PROJECT_ID`

### Check straight after

- Send one test enquiry from the home page and find it in the CRM.
- Download one brochure from a course page.
- Open two old addresses, such as `/franchise` and `/resources/fde`. Both should land on a new page.
- Open `/robots.txt`. It should say `Allow: /`.
- Open `/sitemap.xml`, then submit it in Google Search Console.
- Check that Google Tag Manager (GTM-PR68MSM3) records a visit.

If something is wrong, open Deployments in Vercel and choose Instant Rollback. That brings the old site back.

### Not carried over from the old site

The AI advisor chat, the MCP endpoint and the payment page. `/payment` now goes to the contact page.
