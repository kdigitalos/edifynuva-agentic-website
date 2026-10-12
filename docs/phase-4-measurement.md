# Phase 4 measurement plan

## Objective

Measure how visitors discover a suitable Edify Nuva program and request an advisor conversation. The implementation uses GA4 Consent Mode. Analytics storage defaults to denied and changes to granted only after an explicit visitor choice. Advertising consent stays denied. A versioned, expiring local preference remembers the choice for 180 days; The inline Manage analytics preferences control on the Privacy page supports withdrawal; no floating Cookie settings widget is shown. With consent, Google Analytics can use its first-party cookies. No CRM identifiers or form-field values are sent as analytics parameters.

## KPI map

| Question | Denominator | Numerator / diagnostic | Primary dimensions |
| --- | --- | --- | --- |
| Mega-menu program click-through rate | `mega_menu_open` | `mega_menu_program_click` | `menu_category`, `program_id`, `navigation_mode` |
| Programs directory filter usage | Programs page views | `program_directory_filter` | `filter_category`, `result_count` |
| Program card-to-advisor conversion | `program_card_click` | `advisor_request_open`, then `advisor_request_submit` where `program_entry` is populated | `program_id`, `program_entry`, `source_surface` |
| Search usage and zero-result terms | Programs or Resources page views | `view_search_results` | `search_surface`, `search_term`, `result_count`, `zero_results` |
| Mobile menu exits and accordion engagement | `mobile_menu_open` | `mobile_menu_exit`, `mobile_accordion` | `exit_reason`, `accordion_name`, `accordion_action` |
| Resource-to-program assisted conversion | `resource_program_click` | `advisor_request_open` or `advisor_request_submit` with `assisted_resource` | `resource_path`, `assisted_resource`, `program_id` |
| Placement/Alumni influence | Placement or Alumni page views | `advisor_request_open` or `advisor_request_submit` with `career_influence` | `career_influence`, `program_id` |

## Event reference

| Event | When it fires |
| --- | --- |
| `mega_menu_open` | Programs mega-menu is opened. |
| `mega_menu_program_click` | A program is selected inside the shared Programs menu. |
| `program_directory_filter` | A Programs category or Reset is selected. |
| `view_search_results` | A debounced Programs or Resources search produces results. |
| `program_compare_select` | A program is added to or removed from comparison. |
| `program_compare_open` | A two- or three-program comparison is opened. |
| `program_card_click` | A program card outside the mega-menu is selected. |
| `resource_topic_filter` | A Resources topic is selected. |
| `resource_type_filter` | A Resources content type is selected. |
| `resource_program_click` | A resource journey sends the visitor to a program. |
| `mobile_menu_open` | The shared mobile navigation is opened. |
| `mobile_menu_exit` | The mobile menu is closed by its toggle or exited through navigation. |
| `mobile_accordion` | A mobile navigation area or program category is opened or closed. |
| `advisor_request_open` | A website advisor/demo form is requested. |
| `advisor_request_submit` | The CRM intake endpoint accepts the advisor request. |
| `generate_lead` | GA4 recommended lead event, sent alongside a successful advisor request. |

## GA4 configuration

Register these event-scoped custom dimensions so their values can be used in Explorations:

- `program_id`
- `program_entry`
- `source_surface`
- `menu_category`
- `navigation_mode`
- `filter_category`
- `search_surface`
- `zero_results`
- `resource_path`
- `assisted_resource`
- `career_influence`
- `exit_reason`
- `accordion_name`
- `accordion_action`

Register `result_count` and `selection_count` as event-scoped custom metrics. GA4 already recognizes `search_term` on `view_search_results`.

Mark `generate_lead` as the primary key event. Keep `advisor_request_open` as a diagnostic event; marking both as primary would double-count one enquiry journey.

## Recommended Explorations

1. **Program discovery funnel:** `mega_menu_open` → `mega_menu_program_click` → program page view → `advisor_request_open` → `generate_lead`.
2. **Directory funnel:** Programs page view → `program_directory_filter` or `view_search_results` → `program_card_click` → `generate_lead`.
3. **Resource-assisted funnel:** resource page view → `resource_program_click` → program page view → `generate_lead`, broken down by `assisted_resource`.
4. **Career trust influence:** Placement/Alumni page view → `advisor_request_open` → `generate_lead`, broken down by `career_influence`.
5. **Search quality:** `view_search_results`, filtered to `zero_results = true`, with `search_term`, `search_surface` and `result_count`.
6. **Mobile navigation:** `mobile_menu_open` → `mobile_accordion` → `mobile_menu_exit`, broken down by `exit_reason` and `accordion_name`.

## Privacy and data quality controls

- No learner name, email, phone, payment, document, CRM note or form-field value is sent as an analytics parameter.
- Search input resembling an email address, phone number or URL is replaced with `[redacted]`.
- Search terms are normalized, limited to ten words and capped at 64 characters.
- Event names are capped at 40 characters, parameter names at 40 characters and parameter values at 100 characters.
- Attribution uses only the current route and one-step same-origin referrer; no browser storage is used.
- GTM, LinkedIn Insight, advertising personalization and remarketing remain disabled.

## Review cadence

- Review data quality after 48–72 hours in GA4 Realtime and DebugView.
- Establish a two-week baseline before changing navigation labels or card ordering.
- Review zero-result terms weekly and add synonyms or content only when repeated demand is visible.
- Review assisted conversion monthly; avoid decisions from small samples.
