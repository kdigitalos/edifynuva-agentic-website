# Dev section reference snapshot

Requested by the site owner: match Ways to learn, Resources, Alumni and About from https://edifynuva-website-revamp.vercel.app in the dedicated Dev website.

The manifest records the exact source routes, retrieval date, original response hashes, image hashes and navigation labels. The 41 JSON documents retain the reference main content. Their CSS is scoped to imported pages. The 89 images are copied locally so the Dev pages do not rely on the reference host.

Only `build-homepage-dev.mjs` invokes the adapter. Production builds keep their existing pages and menus. The Dev adapter retains the shared header, footer, enquiry endpoint and contact controls, maps the seven FDE links to the reviewed 2027 Dev programmes, and marks every imported page noindex. `/resources` now serves its own Dev landing page instead of redirecting to the blog.

Programme/mode choices in inline class reservation forms are recorded in the enquiry source label. A catalogue programme identity is sent only when the selected name matches an active programme. No marketing permission is inferred. Offline tests verify retry identity and consent behavior; browser QA opens the existing Apply form without submitting real enquiries.
