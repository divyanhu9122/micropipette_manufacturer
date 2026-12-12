# Catalogue staging review

## Adding a product

Open **Admin → Products → Add product**. Enter its name, choose the brand and category, and save a draft. The editor suggests its public URL. Staff can review or override a new URL under **URL and search appearance**. A collision preserves the form and offers another URL to review and save. Existing product URLs are fixed.

A draft can have an incomplete description and no media. Publication requires a short customer description and published brand and category records. A primary photo is recommended. Editors can prepare drafts, administrators can publish, and sales staff handle enquiries. The publication migration checks new publications and changes to their required fields. It leaves existing catalogue rows in place.

### What each field controls

| Editor field | Stored field | Validation | Where the customer sees it |
| --- | --- | --- | --- |
| Product name | `title` | Required, up to 255 characters | Listing, detail heading, search, quote selection and applicable homepage, brand and related cards |
| Brand | `brand_id` | Existing brand ID, published when publishing the product | Brand label, filter, brand showcase and quote selection |
| Category | `category_id` | Existing category ID, published when publishing the product | Category listing and filter, breadcrumb, related products and quote selection. It also determines which technical fields the editor offers. |
| Short overview | `short_description` | Up to 1,000 characters, required to publish | Product hero, product quote, catalogue cards, related cards and search summary |
| Primary and additional photos | `images` | Up to 20 URLs. New uploads accept JPEG, PNG or WebP up to 5 MiB each. Local asset paths and credential-free HTTPS links are supported. | The first image represents the product on cards and its quote page. The detail gallery includes all images in the saved order. |
| Model number | `model_number` | Optional, up to 100 characters | Catalogue card, product heading area and product quote. Catalogue, site search and the universal quote selector support model searches. |
| Product type | `mechanism` | Optional, up to 100 characters | Type label on cards and product detail. The variable-volume listing also uses this value. |
| Minimum volume | `volume_min` | Optional, 0–1,000,000 | Pipette volume range in detail, cards and catalogue filter |
| Maximum volume | `volume_max` | Same range, at least the minimum when both are present | Same range display. A single bound reads “From” or “Up to”. |
| Volume unit | `volume_unit` | µL, uL or mL | Next to the pipette volume values |
| Channels | `channels` | Integer 0–384. The editor uses 0 for unknown on new drafts. | Confirmed count on pipette detail and applicable card facts. A positive count enables the single- or multi-channel filter. |
| Confirmed autoclavable | `is_autoclavable` | Boolean | The pipette facts show a confirmed positive claim. The default unchecked value carries no claim. |
| Autoclave details | `autoclave_type` | Optional, up to 100 characters | More specific pipette autoclaving text, including partial compatibility or an explicit exclusion |
| Specifications | `specifications` | JSON object with named values | Technical specifications table. Increment keys are matched without regard to case. Balances and plasticware use their own named facts in summaries. |
| Accuracy tolerances | `accuracy_tolerances` | JSON object | Technical specifications table under “Tolerance”. Nested keys and array entries appear as labelled rows. Zero and false are retained. |
| Full overview | `description` | Optional, up to 20,000 characters | Overview on the detail page. Legacy catalogue and search summaries can fall back to this text. |
| Features | `features` | Up to 50 entries of 500 characters, one per line | Features section on the detail page |
| Applications | `applications` | Up to 50 entries of 200 characters, one per line | Applications section on the detail page |
| Datasheet | `datasheet_url` | Optional URL. PDF uploads up to 16 MiB. | Product downloads section and hero link. Managed PDFs provide separate view and download actions. Add a Resources record referencing the same file only if it should also appear in the resource library. |
| Product URL | `slug` | Unique, up to 160 lowercase ASCII letters, numbers and separating hyphens. Catalogue route names are reserved. | Product and product quote URLs, canonical link and sitemap |
| SEO title | `meta_title` | Optional, up to 255 characters | Document title and search metadata, with the product name as fallback |
| SEO description | `meta_description` | Optional, up to 500 characters | Page description metadata, with the short overview as fallback. Search engines choose the snippet they display. |
| Featured on the homepage | `is_featured` | Boolean | Homepage featured products when the catalogue-based homepage is active |
| Display order | `sort_order` | Integer 0–1,000,000 | Catalogue order and relevant curated product groups. Lower values appear first. |
| Published on the website | `is_active` | Administrator permission, verified session and publication checks | Controls public discovery, the product and quote pages, and whether this product makes a stored asset publicly readable |

The database creates the record ID and timestamps. Manufacturer-approved information belongs in customer copy. Existing optional fields survive category changes and edits to the compact form.

## Delivery and caching

Vercel serves the application. Supabase holds catalogue rows and the original files. Catalogue image requests offer six WebP widths from 96 to 1,200 pixels. A fresh server request checks the anonymous Storage policy before resizing with Sharp. New staff uploads use unique object paths and a zero-second original-file browser cache. Media with an unsupported decoder can fall back to the original signed file.

Public image responses and document redirects allow a 30-second browser and edge cache. Original-file redirects carry a 60-second signed URL. Unpublishing removes the product's reference from subsequent policy checks. A second published record can keep the same file accessible. Cached bytes, already-issued links and files a visitor saved have separate lifetimes. Existing files retain their earlier Storage cache metadata. Staff preview responses use private, no-store caching. Enquiry attachments use their own authorized route.

The implementation uses the current Supabase plan, existing private buckets and Vercel functions. The hosted preview should measure image processing, egress and edge hits with actual product photos. [Supabase Storage CDN](https://supabase.com/docs/guides/storage/cdn/fundamentals) · [Signed URL caching](https://supabase.com/docs/guides/storage/cdn/smart-cdn)

## UI verification on 12 December 2026

The public catalogue uses the page scroll and a single filter area. Product cards link to details across the card, with a separate quote link. Homepage category and brand cards also link across their surfaces. Keyboard navigation, opening a link in a new tab, touch filters, wheel scrolling, high-contrast scrollbars and browser Back were checked locally. On phones, product titles, key facts and quote actions appear before the gallery.

Staff navigation now presents links for each role. Dashboard counts open the corresponding record lists. A missing notification provider appears as a warning. Editors can distinguish drafts from published records, and the editor moves keyboard focus to the heading on open and the first invalid field after validation.

The production build, lint, type checking, 69 backend/database/workflow tests, 12 UI tests and 45 smoke checks passed. Local browser checks covered 127 page and viewport combinations in the production flow suite with no document overflow or uncaught browser errors. Separate checks covered 10 admin routes at five widths and verified product-list action text and spacing at 13 widths from 320 to 1,440 px. Both quote forms produced receipts. Staff tested an upload failure, retry, draft, private preview, publish and unpublish.

These browser checks used local fixture data and a simulated API. Live delivery, actual customer data and hosted capacity were outside this pass.

## Earlier performance baseline

All 80 automated tests passed (69 backend, database and workflow checks and 11 rendering checks). Lint, TypeScript and the production build passed. The dependency audit reported zero known advisories after the lockfile update.

The comparison uses the original main commit `89029f6` and the staging code at `bdfee77` on the same Windows machine. Both ran as production builds with a nine-product synthetic catalogue and the same source images. Mobile transfer and rendering measurements used a fresh Chromium profile at 390 × 844 pixels. A route's first HTTP request is one observation. Warm public timings use the next 15 requests, and staff timings use five. Operating-system and framework caches, background work and loopback networking all affect timings.

| Measured on the same input | Original | Staging |
| --- | ---: | ---: |
| Product cards in the listing HTML before JavaScript | 0 | 6 |
| Product detail title / quote button distance from the top at 390 px | 1,646 / 2,077 px | 216 / 476 px |
| Listing image bytes transferred | 847,447 | 158,288 |
| Product detail image bytes transferred | 3,115,990 | 162,504 |
| Listing / product detail script bytes transferred | 169,071 / 176,311 | 169,149 / 174,766 |
| Listing / detail HTML bytes | 23,949 / 27,516 | 30,807 / 31,395 |
| Listing / detail browser requests | 21 / 28 | 21 / 31 |
| Listing / detail largest contentful paint, one local sample | 400 / 408 ms | 412 / 296 ms |
| Listing / detail cumulative layout shift, one local sample | 0.238 / 0.027 | 0 / 0 |
| Listing first response / warm median / warm p95 | 261 / 7 / 144 ms | 334 / 19 / 35 ms |
| Product detail first response / warm median / warm p95 | 61 / 6 / 9 ms | 17 / 8 / 14 ms |
| Staff dashboard business-data requests per load | 13 | 3 |
| Staff dashboard warm median | 60 ms | 25 ms |
| Staff product-list JSON response | 6,911 bytes | 1,043 bytes |

Rendering product cards on the server adds initial HTML. The first listing request and warm medians were slower in this sample. The listing warm p95 and the detail page’s largest contentful paint improved. On the detail page, several small gallery thumbnails replace full-size downloads. A separate 160 px thumbnail check returned 3,008 bytes from a 755,862-byte original. A single automated catalogue page change took 98 ms. Measure field INP, mobile p75 LCP/CLS, regional response times, image processing costs and actual Vercel/Supabase cache hits on the hosted site.

Browser checks covered 165 route and viewport combinations, including 320–1,440 px, actual breakpoint edges, mobile landscape, a reduced keyboard-height viewport and 200% CSS zoom. No horizontal document overflow or uncaught browser errors appeared. Touch filters, browser Back, a script-free direct listing link, sticky-header anchors, gallery controls, PDF actions, overlay focus and scroll restoration passed. Test buyers received a reference from both quote forms. Staff completed sign-in, validation, an upload failure and retry, draft editing, private preview, publication and withdrawal of fresh anonymous media access. The smoke suite passed all 45 local route checks. Browser tests used a controlled API fixture, including simulated upload failures. Device keyboards, browser-native magnification and field metrics still require a hosted device check.

The database and permissions were also tested against a fresh local Supabase installation with actual Auth, PostgreSQL, PostgREST and Storage. All four migrations applied. An older migration had assumed a helper installed on some hosted databases. The conditional permission check now supports installations with and without that helper. Existing installations that have recorded the migration can proceed to the new migration.

All 12 real-service integration groups passed, including MFA and session cookies, protected staff roles, account onboarding, published and missing product URLs, repeat enquiry submissions returning the same stored receipt, private enquiry attachments, media visibility after publication, session revocation and cleanup. On missing product pages the public route now returns HTTP 404 before streaming. The staff area retains its loading screen.

## Releasing the changes

1. Point a Vercel Preview environment at a separate staging Supabase database, Auth and Storage. Keep staff credentials and server secrets in the environment settings. Use the existing migration history and apply `20261208160045_catalogue_publication_and_counts.sql` before deploying this application version. Check the database backup/restore point before the production release.
2. In that preview, enrol a staging staff account in MFA, save a draft product with real-format photos and a PDF, review it privately, then publish and unpublish it. Check that public search and fresh media requests follow its status. Use administrator, editor and sales accounts for their respective workflows.
3. Send a product quote and a general quote in staging. Match both customer references to saved enquiries in the staff inbox. Enquiry storage works independently of email. A verified sender and provider credentials are required for alerts to `sales@ssciences.com`.
4. Have the catalogue owner approve the published inventory, specifications, photos, contact details and datasheets. Review the published test entry identified in the original audit. If the authenticator setup key previously shared in chat still belongs to an active staff account, replace that factor and verify a new login before launch. Promote the tested version to the existing production domain after sign-off.
