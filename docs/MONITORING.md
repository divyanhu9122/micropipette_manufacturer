# Monitoring

No outside monitoring service is connected yet. The application provides two signals for one.

## Health check

`GET /api/health` performs one small public database read. It returns HTTP 200 with `{"status":"ok"}`, or HTTP 503 with `{"status":"unavailable"}` when the database cannot be read within five seconds. Responses are never cached and contain no error details.

Point an uptime monitor at this address and alert on any status other than 200. Monitor the homepage as well: cached pages can keep working while the database is down.

## Error log

`src/instrumentation.ts` writes one JSON line for each failed server request, with `event` set to `request_error`. It records the route, method, error type and digest. It leaves out query strings, headers and error messages because they can contain customer details.

Visitors see the same digest as "Error reference" on the error page. Search the hosting logs for that number to find the failing route. The Vercel Hobby plan keeps runtime logs for one hour, so connect a log or error-tracking service, or use a plan with longer retention, before relying on them.

Nothing alerts staff automatically until one of these services is connected. Email queue monitoring is covered in the [notification operations guide](NOTIFICATION_OPERATIONS.md).
