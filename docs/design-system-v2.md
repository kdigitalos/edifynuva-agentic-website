# Design system V2 — Dev integration

The approved design-kit corrections are adapted to the existing HTML/CSS/JS website. `css/design-system-v2.css` is the shared token/override layer. No React prototype, sample catalogue, mock form or demo data replaces production components.

- Responsive headings, gutters, hero/grid stacking and mobile CTA placement.
- Exact existing logo proportions, central family colours, pale gradient on dark panels and accessible error/success colours.
- Visible keyboard focus, FAQ styling, reduced motion and filter pressed state.
- Existing accessible intake dialog, full programme catalogue, CRM routing, analytics and CMS field markers are retained.
- A delegated resource filter now ignores the separate homepage filter group instead of dereferencing a missing group.

Dev deployment only. Main/Production is not advanced by this change. Existing business statistics and testimonials are unchanged and remain outside this visual update.

Validation: all 50 automated tests and the complete 111-page site/catalog/CMS checks passed. Home and Programs were checked at 320, 390, 768, 1024 and 1440px with no document overflow; the FDE course page was also checked at 390, 768 and 1440px. The original logo SHA-256 remains unchanged. Existing intake focus/inert/Escape tests pass without replacing the real form with the design-kit simulation.
