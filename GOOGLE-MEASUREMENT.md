# Website measurement

Production (`edifynuva.com` and `www.edifynuva.com`) loads Tag Manager container `GTM-PR68MSM3` from `js/site-governance.js`. The published Google tag sends to GA4 `G-N35E9HQ187` on Initialization - All Pages. Do not add a second direct GA4 config, which could duplicate page views.

`js/de-measurement.js` explicitly routes bounded custom events to that production property. Development retains `G-VGHPXLV5W5`. Local/test hosts do not send measurement.

All analytics and advertising storage/consent defaults remain denied. Google signals and ad personalization remain disabled. Preserve these defaults before loading GTM.

Google Search Console domain property `sc-domain:edifynuva.com` is verified and linked to GA4 stream `15836257290` in property `555625820`. The submitted sitemap is `https://www.edifynuva.com/sitemap.xml`.

Run `npm run check` before publishing changes. Validate one page view per navigation and custom event collection for `G-N35E9HQ187` in browser network tools. Analytics reports can lag behind successful collection requests.
