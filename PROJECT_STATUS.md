# Project status and handover

Updated 29 November 2026, Asia/Kolkata. This replaces the obsolete prototype plan; earlier versions remain in Git history.

The agreed scope is a product catalogue and quote-enquiry website with an internal CMS and separate admin, editor and sales permissions. Customer accounts, orders and payments are outside this scope.

## Completed

- One maintained Next.js application at the repository root; reference archives are not deployed applications.
- Supabase PostgreSQL, staff Auth with MFA, role permissions, RLS, private Storage, auditing, persistent enquiries, shared limits and a notification outbox.
- Persistent content/settings editors, publication controls, private draft previews, staged uploads, validation and unsaved-change protection.
- Public pages, navigation, search, sitemap and quote selections use published records. Unpublished records stay private.
- The reviewed public/admin defects are fixed. See [QA remediation](docs/QA_REMEDIATION.md) for the individual findings and verification limits.
- [Pull request #1](https://github.com/divyanhu9122/micropipette_manufacturer/pull/1) is merged into `main`. Its application tree was verified live at [the existing website](https://micropipette-manufacturer.vercel.app/) on merge revision `719c061`, Production deployment `dpl_4hzaRSuLo5vZ2xqB8AsB69N1hj5z`. The existing domain assignment and signed-in admin session were verified after deployment.

## Verification and release

The latest application release passed 65 backend/database/workflow tests, eight UI regression tests, lint, TypeScript, a production build, 34 local production smoke checks and 14 live HTTP checks. Authenticated admin checks covered draft persistence, validation, PNG/PDF uploads, private previews, settings controls and mobile navigation; temporary fixtures were removed.

The verification workflow now also starts the built server and runs the expanded HTTP smoke suite without production credentials; all 45 checks passed locally with backend credentials disabled. Separate editor/sales accounts on the live site, final published product/PDF journeys, email delivery, physical devices and additional browsers still need acceptance checks.

The default branch `main` now contains the tested implementation and automatically deploys to Production in the existing Vercel project. The merge had exactly the verified PR tree and passed 14 further live HTTP checks; the admin session and original database counts were preserved. The release uses Production environment values. A successful branch Preview build does not establish that its backend is configured. See [release operations](docs/BACKEND_SETUP.md#existing-vercel-deployment).

## Required before the full catalogue launch

1. Supply and approve real product data, specifications, images, PDFs and company/legal copy. Existing unverified catalogue records remain drafts.
2. Enter approved public company contact details and business hours in Settings. The staff login and enquiry-recipient emails are not automatically public contacts.
3. Choose an email provider, verify its sender domain and configure private production credentials. Enquiries are saved in the CMS; outbound notifications remain pending. Auth SMTP is separate.
4. Enable Supabase leaked-password protection where supported and replace the authenticator setup secret previously shared in chat if it remains active. These account-owner actions have not been performed.
5. Approve retention, backup/restore and monitoring arrangements. Use a separate Supabase project for development and preview before further live-data testing.

No completion percentage is assigned: code delivery, content approval and operational readiness are separate acceptance items. Connection commands are in [backend setup](docs/BACKEND_SETUP.md), and implementation details are in [architecture](docs/ARCHITECTURE.md).
