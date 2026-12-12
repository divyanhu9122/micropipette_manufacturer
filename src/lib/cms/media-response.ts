import "server-only";
import type { NextRequest } from "next/server";
import { HttpError } from "@/lib/http/errors";

export const mediaHeaders = {
  "Cache-Control": "public, max-age=0, must-revalidate",
  "Vercel-CDN-Cache-Control": "public, max-age=30, must-revalidate",
  "Referrer-Policy": "no-referrer",
  "X-Content-Type-Options": "nosniff",
};
const privateHeaders = { "Cache-Control": "private, no-store" };

export function unchanged(request: NextRequest, etag: string) {
  return request.headers
    .get("if-none-match")
    ?.split(",")
    .some(
      (value) => value.trim().replace(/^W\//, "") === etag.replace(/^W\//, ""),
    );
}

export async function pdfResponse(
  request: NextRequest,
  upstream: Response,
  requestedRange: boolean,
) {
  const range = request.headers.get("range");
  const contentRange = upstream.headers.get("content-range");
  const partial = upstream.status === 206;
  if (upstream.status === 416) {
    await upstream.body?.cancel();
    const headers = new Headers(privateHeaders);
    if (contentRange && /^bytes \*\/\d+$/.test(contentRange))
      headers.set("Content-Range", contentRange);
    return new Response(null, { status: 416, headers });
  }
  if (
    (upstream.status !== 200 && !partial) ||
    upstream.headers.get("content-type")?.split(";")[0].trim() !==
      "application/pdf" ||
    (partial &&
      (!requestedRange ||
        !contentRange ||
        !/^bytes \d+-\d+\/\d+$/.test(contentRange)))
  ) {
    await upstream.body?.cancel();
    if (upstream.status >= 500)
      throw new HttpError(
        503,
        "UNAVAILABLE",
        "The document is temporarily unavailable.",
      );
    throw new HttpError(404, "NOT_FOUND", "The file was not found.");
  }

  const headers = new Headers(mediaHeaders);
  // A partial response must never populate the shared full-document URL.
  if (partial || range) {
    headers.delete("Vercel-CDN-Cache-Control");
    headers.set("Cache-Control", privateHeaders["Cache-Control"]);
  }
  if (partial && contentRange) headers.set("Content-Range", contentRange);
  if (partial || upstream.headers.get("accept-ranges") === "bytes")
    headers.set("Accept-Ranges", "bytes");
  const name = request.nextUrl.searchParams.get("download");
  headers.set(
    "Content-Disposition",
    name && /^[a-z0-9-]{1,160}\.pdf$/i.test(name)
      ? 'attachment; filename="' + name + '"'
      : "inline",
  );
  headers.set("Content-Type", "application/pdf");
  const etag = upstream.headers.get("etag");
  if (etag) {
    headers.set("ETag", etag);
    if (!range && unchanged(request, etag)) {
      await upstream.body?.cancel();
      return new Response(null, { status: 304, headers });
    }
  }
  const size = upstream.headers.get("content-length");
  if (size && !upstream.headers.has("content-encoding"))
    headers.set("Content-Length", size);
  return new Response(upstream.body, { status: upstream.status, headers });
}
