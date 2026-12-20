# Work progress

## Resume here

The catalogue and admin UI changes reached `main` through [PR #2](https://github.com/divyanhu9122/micropipette_manufacturer/pull/2). Commit `4885bf7` on `codex/catalogue-staging` includes those changes and the enquiry monitoring work from `ff5bd2c`.

Use `git worktree list` to locate the staging checkout. Review `AGENTS.md` and `git status` before editing. Check Vercel for the deployed commit before treating a change as live.

## Current scope

Improve enquiry notification reliability, verify sales/editor isolation, and prepare capacity testing. The user requested isolated accounts and no outgoing email because no email provider exists.

## Implemented

- Enquiry persistence and its durable notification job happen before returning a receipt.
- Next.js after schedules email attempts after the response, preventing the provider timeout from delaying the customer receipt.
- Scheduling failures retain the saved enquiry and its retry job.
- Per-job database completion errors no longer abort processing of the remaining batch.
- Unsuccessful retry batches return HTTP 503 for monitoring.
- An admin-only queue health function reports pending, exhausted and provider-accepted counts without exposing customer data.
- The dashboard explains missing email configuration and shows retry exhaustion. It distinguishes provider acceptance from inbox delivery.
- Added isolated notification failure tests and database permission tests.

The additive queue summary migration was applied to the connected Supabase project as 20261216153416_notification_monitoring.sql. Post-application checks verified installation, absence of anonymous EXECUTE permission and rejection of a session without approved staff access. No staff roles or enquiry records were changed remotely.

## Verification

Before these fixes, the existing main checkout passed 81 tests and staging passed 100. Separate local staff sessions passed 104 browser/API assertions on staging. Production database policies were inspected read-only. Production has one admin and no separate sales/editor accounts.

A bounded local baseline completed 400 read requests at concurrency 1, 5, 10 and 20 without response/content failures. It used a synthetic database and files. It cannot establish Vercel or real Supabase capacity.

The notification changes at `ff5bd2c` passed 113 tests, including 12 notification tests and the added database permission check. Type checking, lint, production build and git diff --check passed. Post-change local browser/API verification passed 104 assertions. A production-mode HTTP test returned an enquiry receipt in 562 ms while a simulated email took 2200 ms. Background completion was verified and zero external emails were sent.

## Pending work in order

1. Run the test suite against the merged staging revision before release. The results above cover the earlier notification changes.
2. Queue monitoring migration is installed and its access checks verified. Verify the deployed dashboard using an approved admin session after releasing the application changes. Keep isolated accounts for role testing.
3. Configure a sender once the owner has a provider. RESEND_API_KEY and RESEND_FROM_EMAIL are currently absent in production. Confirm NOTIFICATION_EMAIL points to the intended sales mailbox. Never paste secrets into chat or documentation.
4. Inspect the existing pending alert before enabling sending. Enabling a provider may deliver older queued notifications.
5. Configure a frequent retry worker appropriate to the hosting plan. Current Vercel cron is once daily and processes at most 10 jobs per invocation. Five-minute eligibility in the database does not create a five-minute schedule. Do not silently change the schedule beyond the hosting plan limits.
6. Add verified delivery/bounce webhook handling and provider message IDs before claiming automated inbox-delivery monitoring. Provider acceptance alone is currently measured.
7. Run a permitted hosted staging load test with separate Supabase data, realistic catalogue/files and outbound email disabled. Include search, uncached content, enquiry idempotency, RLS and shared-IP rate limiting. Agree on traffic shape and provider limits first.
8. Verify deployment environment configuration, deploy tested preview, then promote the selected release. Confirm the deployed revision and check the live enquiry flow after release.

## Production observations

The enquiry limiter allows five attempts per IP per minute. Test shared laboratory/office addresses under realistic usage before adjusting this limit.

The queue stops after five claims. An exhausted job needs investigation. Avoid automatically resetting attempts indefinitely. Provider idempotency windows and uncertain prior acceptance must be considered before manual replay.

Customers receive an on-screen receipt. The current integration emails the sales recipient. It does not send automatic buyer acknowledgements or status-change emails.

## Operational recovery

The local QA scripts and fixtures are in the sibling `qa` folder outside the staging checkout. Use them only with isolated accounts and a local database. See the [notification operations guide](NOTIFICATION_OPERATIONS.md) for delivery and retry checks.

No external emails, real staff changes, live enquiry submissions or remote load tests were performed in this implementation pass.
