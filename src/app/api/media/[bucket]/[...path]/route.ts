import { NextResponse, type NextRequest } from "next/server";
import sharp from "sharp";
import { createPublicSupabaseClient } from "@/lib/cms/client";
import { catalogueWidths, mediaLocation } from "@/lib/cms/media";
import { HttpError } from "@/lib/http/errors";
import { errorResponse } from "@/lib/http/responses";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ bucket: string; path: string[] }> },
) {
  try {
    const values = await params;
    const location = mediaLocation(values.bucket, values.path);
    const bucket = createPublicSupabaseClient().storage.from(location.bucket);
    const query = request.nextUrl.searchParams;
    const headers = {
      "Cache-Control": "public, max-age=30, s-maxage=30, must-revalidate",
      "Referrer-Policy": "no-referrer",
    };
    if (query.has("width")) {
      const width = Number(query.get("width"));
      if (location.bucket !== "images" || !catalogueWidths.includes(width))
        throw new HttpError(
          400,
          "INVALID_INPUT",
          "Choose a supported image size.",
        );
      // The anonymous storage read applies the same published-reference policy as signing.
      const { data: source, error } = await bucket.download(location.path);
      if (error || !source)
        throw new HttpError(404, "NOT_FOUND", "The file was not found.");
      if (source.size <= 5 * 1024 * 1024) {
        try {
          const image = await sharp(Buffer.from(await source.arrayBuffer()), {
            limitInputPixels: 40_000_000,
          })
            .rotate()
            .resize({ width, withoutEnlargement: true })
            .webp({ quality: 78 })
            .toBuffer();
          return new Response(new Uint8Array(image), {
            headers: {
              ...headers,
              "Content-Type": "image/webp",
              "Content-Length": String(image.length),
            },
          });
        } catch {
          /* Serve the original when this decoder cannot produce a rendition. */
        }
      }
    }
    const name = query.get("download");
    const download =
      location.bucket === "documents" &&
      name &&
      /^[a-z0-9-]{1,160}\.pdf$/i.test(name)
        ? name
        : undefined;
    const { data, error } = await bucket.createSignedUrl(location.path, 60, {
      download,
    });
    if (error || !data?.signedUrl)
      throw new HttpError(404, "NOT_FOUND", "The file was not found.");
    return NextResponse.redirect(data.signedUrl, { headers });
  } catch (error) {
    return errorResponse(error, "public media");
  }
}
