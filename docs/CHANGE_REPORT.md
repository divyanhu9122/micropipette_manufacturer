# Production backend change report

Updated 29 November 2026. This report describes the current implementation; earlier prototype percentages and scratch checks are historical. See [QA remediation](QA_REMEDIATION.md) for the subsequent public/admin fixes and [project status](../PROJECT_STATUS.md) for the remaining owner actions.

## Implemented

- Consolidated the maintained app at the repository root; preserved reference archives and inactive prototypes.
- Connected the intended Supabase project and applied three versioned migrations covering all business data, staff authorization, storage, auditing, shared rate limits and notification jobs.
- Replaced active local-only admin editors/dashboard/enquiries with persistent, paginated API-backed interfaces. Added staff management, managed pages, private uploads and publication controls.
- Connected public catalogue, detail pages, brands, blog, resources, home sections, settings, navigation, search and sitemap to published Supabase data. Removed fabricated fallback detail records and fake download success.
- Added staff password/TOTP flows, SSR session refresh, onboarding/password setup, current membership and session checks, user-scoped APIs and independent RLS/column grants.
- Connected all six enquiry form variants, preserving quantity and OEM requirements. Added confirmed receipts, idempotent retries, private reference attachments, shared limits and durable optional notification delivery.
- Added repeatable offline database/route/workflow tests, opt-in live integration checks, safe connection checks and setup/import commands.

## Verification

The latest application release passed 65 backend/database/workflow tests and eight server-rendered UI tests, plus lint, TypeScript and a production build. These cover negative access, real PostgreSQL policies/grants, inactive/revoked sessions, editor publication restrictions, sales column limits, storage correlation/privacy, upload cleanup, failures, idempotency and the reviewed UI regressions. The full dependency audit last reported zero known vulnerabilities, including development tools.

The release passed 34 local production HTTP checks and 14 live HTTP checks. Earlier opt-in integration verification passed 12 groups covering TOTP, SSR cookies, one-time onboarding/password setup, publication, role boundaries, private storage, idempotent intake and revocation. Authenticated live admin testing subsequently verified draft saving/reopening, validation, staged PNG/PDF uploads, private previews, settings controls and mobile navigation; its temporary records/files were removed. Separate editor/sales production accounts, final published catalogue/PDF journeys, delivered email, physical devices and additional browsers still need acceptance checks.

[Pull request #1](https://github.com/divyanhu9122/micropipette_manufacturer/pull/1) is merged into `main`. Its merge revision `719c061` automatically deployed to the existing URL as Production deployment `dpl_4hzaRSuLo5vZ2xqB8AsB69N1hj5z`. Fourteen further live HTTP checks and the signed-in admin dashboard passed after release; the merge tree matched the verified PR head. GitHub verification also starts the built production server and runs expanded HTTP smoke checks without production secrets; all 45 passed locally with backend credentials disabled and in GitHub CI. See [release operations](BACKEND_SETUP.md#existing-vercel-deployment) for subsequent changes.

## Remaining launch dependencies

- Final verified product/brand information, images, PDFs, approved public business contacts and legal/marketing copy. The 12 imported products, four categories, eight articles and 19 document descriptions remain drafts; one brand is published. Owner-created draft content is preserved.
- Email provider/verified sender and optional Supabase SMTP. Until configured, enquiries are stored in the admin inbox and alerts are queued.
- Enable Supabase leaked-password protection where supported, and replace the authenticator setup secret previously shared in chat if it is still active. The first administrator has signed in successfully; no staff access or MFA factor was changed by the QA fixes.
- Business decisions for retention, backups, monitoring, storage quotas and any future CAPTCHA/antivirus requirements.

No public customer accounts, checkout, payments or multi-tenant organization layer are included in the agreed scope. Custom visual page-building is not included; the CMS edits supported fields and managed page bodies.
