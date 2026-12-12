import "server-only";
import sharp from "sharp";
import { createHash } from "node:crypto";
import { createPublicSupabaseClient } from "./client";
import { HttpError } from "@/lib/http/errors";

type ImageResult = { blob: Blob; etag: string };

// A burst of identical edge misses on one instance shares the work. Remove
// settled promises so the next origin read always runs the Storage policy.
const inFlight = new Map<string, Promise<ImageResult>>();

async function renderImage(path: string, width?: number): Promise<ImageResult> {
  const { data, error } = await createPublicSupabaseClient()
    .storage.from("images")
    .download(
      path,
      {},
      {
        cache: "no-store",
        signal: AbortSignal.timeout(15000),
      },
    );
  if (
    error ||
    !data ||
    !["image/jpeg", "image/png", "image/webp"].includes(data.type)
  )
    throw new HttpError(404, "NOT_FOUND", "The file was not found.");

  let bytes: Buffer = Buffer.from(await data.arrayBuffer());
  let blob = data;
  if (width && data.size <= 5 * 1024 * 1024) {
    try {
      const rendition = await sharp(bytes, { limitInputPixels: 40_000_000 })
        .rotate()
        .resize({ width, withoutEnlargement: true })
        .webp({ quality: 78 })
        .toBuffer();
      blob = new Blob([new Uint8Array(rendition)], { type: "image/webp" });
      bytes = rendition;
    } catch {
      // Keep the validated original if Sharp cannot decode this photo.
    }
  }

  const hash = createHash("sha256").update(bytes).digest("base64url");
  return { blob, etag: '"' + hash + '"' };
}

export function publicImage(path: string, width?: number) {
  const key = path + ":" + (width ?? "original");
  const running = inFlight.get(key);
  if (running) return running;
  const work = renderImage(path, width).finally(() => inFlight.delete(key));
  inFlight.set(key, work);
  return work;
}
