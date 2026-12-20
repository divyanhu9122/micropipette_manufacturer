# Enquiry email operations

The website saves an enquiry and a notification job atomically. Customers receive a receipt after storage succeeds. A background attempt follows the response. Interrupted or failed attempts remain in the database queue.

The retry endpoint is /api/jobs/notifications. It requires Authorization bearer authentication with CRON_SECRET. It returns private no-store responses. HTTP 503 means a batch had failed or unconfirmed attempts. HTTP 200 with configured false means delivery is disabled, and should trigger an operational configuration alert once email is expected to be enabled.

The current schedule runs daily at 08:00 UTC. A configured frequent worker should call this endpoint every five minutes, with no overlapping runs, on a plan that supports the frequency. Configure its secret directly in the scheduler secret store. Never put it in a URL. The endpoint processes ten jobs per run. Measure queue age and size to determine whether that capacity is enough.

An admin with MFA can inspect aggregate queue health in the dashboard. Exhausted jobs have reached five claims and need investigation. Counts marked accepted represent successful provider responses with recorded completion, not confirmed delivery to a mailbox.

Before activating the provider, verify the sending domain, sender address and recipient, then inspect old pending jobs. Follow the provider's DNS verification instructions and preserve the existing mailbox's receiving configuration. Configure RESEND_API_KEY and RESEND_FROM_EMAIL only in server environments. NOTIFICATION_EMAIL selects the sales recipient. The public contact email is separate.

Acceptance testing after setup requires a labelled enquiry, a database receipt, provider message evidence, and confirmation at the recipient mailbox including spam. Reply-To should address the customer. Verify a provider failure followed by successful retry, with no duplicate enquiry. This acceptance test remains pending while email sending is prohibited.

For delivery monitoring, add signature-verified provider webhooks and persist message/event IDs with duplicate-event handling. Track accepted, delivered, delayed and bounced states separately. Validate signatures against the raw request body and never log enquiry contents or secrets.

Before production load testing, coordinate with hosting providers and test separate staging data. Use realistic read/write proportions, cache states and file sizes. Observe p95/p99 latency, unexpected error rate, database CPU and locks, queue age, rate-limit responses and duplicate submissions. Stop on data-integrity or access-control failure. Local synthetic request tests provide a regression baseline only.
