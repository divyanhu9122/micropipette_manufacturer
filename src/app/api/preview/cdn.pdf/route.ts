import type { NextRequest } from "next/server";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { pdfResponse } from "@/lib/cms/media-response";

// Exercise the real CDN response path without creating or publishing a
// customer-visible Storage object. This route never accepts a file path.
export async function GET(request: NextRequest) {
  if (
    process.env.VERCEL_ENV !== "preview" ||
    !process.env.PREVIEW_CATALOGUE_URL
  )
    return new Response(null, {
      status: 404,
      headers: { "Cache-Control": "private, no-store" },
    });
  const sample = await readFile(
    join(process.cwd(), "tests/fixtures/cdn-check.pdf"),
  );
  return pdfResponse(
    request,
    new Response(new Uint8Array(sample), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Length": String(sample.length),
      },
    }),
    false,
  );
}
