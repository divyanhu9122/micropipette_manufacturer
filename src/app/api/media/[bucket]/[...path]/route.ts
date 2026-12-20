import type { NextRequest } from "next/server";
import { requireCatalogueConfig } from "@/lib/cms/client";
import { catalogueWidths, mediaLocation } from "@/lib/cms/media";
import { publicImage } from "@/lib/cms/public-images";
import { HttpError } from "@/lib/http/errors";
import { errorResponse } from "@/lib/http/responses";

import { mediaHeaders, unchanged, pdfResponse } from "@/lib/cms/media-response";

async function documentResponse(request: NextRequest, path: string) {
  // Use the Storage download endpoint directly to retain byte ranges and a
  // streaming body. Never forward a visitor's cookies or staff credentials.
  const { url, publishableKey } = requireCatalogueConfig();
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
  return pdfResponse(request, upstream, storageHeaders.has("range"));
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ bucket: string; path: string[] }> },
) {
  try {
    const values = await params;
    const location = mediaLocation(values.bucket, values.path);
    const { search, searchParams } = request.nextUrl;
    const width = catalogueWidths.find((size) => search === "?width=" + size);
    // The CDN caches each full URL separately. Accept one spelling per image
    // size so unused parameters cannot force repeated downloads and resizing.
    if (
      location.bucket === "images"
        ? search && !width
        : searchParams.has("width")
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
