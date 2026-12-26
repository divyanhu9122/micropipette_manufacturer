import { HttpError } from "@/lib/http/errors";
export const catalogueWidths: number[] = [96, 160, 320, 480, 768, 1200];
// Banners fill the screen, so they also need one larger size.
export const bannerWidths: number[] = [768, 1200, 1920];
export const mediaWidths: number[] = [...catalogueWidths, 1920];

export function mediaLocation(bucket: string, path: string[]) {
  if (
    !["images", "documents"].includes(bucket) ||
    !path.length ||
    path.join("/").length > 512 ||
    path.some(
      (part) =>
        !part ||
        part === "." ||
        part === ".." ||
        !/^[a-zA-Z0-9._-]+$/.test(part),
    )
  )
    throw new HttpError(404, "NOT_FOUND", "The file was not found.");
  return { bucket, path: path.join("/") };
}
