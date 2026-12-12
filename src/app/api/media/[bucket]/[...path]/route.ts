import type { NextRequest } from "next/server";
import { requireSupabasePublicConfig } from "@/lib/config/supabase";
import { catalogueWidths, mediaLocation } from "@/lib/cms/media";
import { publicImage } from "@/lib/cms/public-images";
import { HttpError } from "@/lib/http/errors";
import { errorResponse } from "@/lib/http/responses";

const mediaHeaders = {
  "Cache-Control": "public, max-age=0, must-revalidate",
  "Vercel-CDN-Cache-Control": "public, max-age=30, must-revalidate",
  "Referrer-Policy": "no-referrer",
  "X-Content-Type-Options": "nosniff",
};
const privateHeaders = { "Cache-Control": "private, no-store" };

function unchanged(request: NextRequest, etag: string) {
  return request.headers
    .get("if-none-match")
    ?.split(",")
    .some(
      (value) => value.trim().replace(/^W\//, "") === etag.replace(/^W\//, ""),
    );
}

async function documentResponse(request: NextRequest, path: string) {
  // Use the Storage download endpoint directly to retain byte ranges and a
  // streaming body. Never forward a visitor's cookies or staff credentials.
  const { url, publishableKey } = requireSupabasePublicConfig();
  const storageHeaders = new Headers({
    apikey: publishableKey,
    "Accept-Encoding": "identity",
  });
  if (publishableKey.startsWith("eyJ"))
    storageHeaders.set("Authorization", "Bearer " + publishableKey);
  const range = request.headers.get("range");
  if (
    range &&
    !request.headers.has("if-range") &&
    /^bytes=(?:\d{1,16}-\d{0,16}|-\d{1,16})$/.test(range)
  )
    storageHeaders.set("Range", range);
  const upstream = await fetch(url + "/storage/v1/object/documents/" + path, {
    headers: storageHeaders,
    cache: "no-store",
    redirect: "error",
    signal: request.signal,
  });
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
      (!storageHeaders.has("range") ||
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

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ bucket: string; path: string[] }> },
) {
  try {
    const values = await params;
    const location = mediaLocation(values.bucket, values.path);
    const query = request.nextUrl.searchParams;
    const width = query.has("width") ? Number(query.get("width")) : undefined;
    if (
      width !== undefined &&
      (location.bucket !== "images" || !catalogueWidths.includes(width))
    ) {
      throw new HttpError(
        400,
        "INVALID_INPUT",
        "Choose a supported image size.",
      );
    }
    if (location.bucket === "documents")
      return await documentResponse(request, location.path);

    const { blob, etag } = await publicImage(location.path, width);
    const headers = { ...mediaHeaders, ETag: etag, "Content-Type": blob.type };
    if (unchanged(request, etag))
      return new Response(null, { status: 304, headers });
    return new Response(blob.stream(), {
      headers: { ...headers, "Content-Length": String(blob.size) },
    });
  } catch (error) {
    return errorResponse(error, "public media");
  }
}
