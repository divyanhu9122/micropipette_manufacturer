import type { Instrumentation } from "next";

/**
 * Writes one searchable log line for each failed server request. An
 * error-tracking service can be connected here. Query strings, headers and
 * error messages are left out because they can contain customer details.
 */
export const onRequestError: Instrumentation.onRequestError = (
  error,
  request,
  context,
) => {
  const digest =
    typeof error === "object" && error !== null && "digest" in error
      ? String(error.digest)
      : undefined;
  console.error(
    JSON.stringify({
      event: "request_error",
      digest,
      errorType: error instanceof Error ? error.name : "UnknownError",
      method: request.method,
      route: context.routePath,
      routeType: context.routeType,
    }),
  );
};
