import "server-only";
import type { Metadata } from "next";
import { metaDescription } from "@/lib/seo/text";
import { getPublishedPage } from "./public";
import { getSiteIdentity } from "./site-identity";

/** A page's own photo for shared links. Without one the site image is used. */
export async function sharedImage(
  image: string | null | undefined,
  alt: string,
): Promise<Metadata> {
  if (!image) return {};
  // Setting openGraph here replaces the site-wide block, so repeat the name.
  const { name } = await getSiteIdentity();
  const images = [{ url: image, alt }];
  return {
    openGraph: { siteName: name, type: "website", images },
    twitter: { card: "summary_large_image", images },
  };
}

/** Staff can replace these built-in pages; their search text then wins. */
export async function managedPageMetadata(
  slug: string,
  path: string,
  defaults: { title: string; description: string },
): Promise<Metadata> {
  const managed = await getPublishedPage(slug);
  return {
    title: managed?.meta_title || managed?.title || defaults.title,
    description:
      metaDescription(managed?.meta_description || managed?.description) ||
      defaults.description,
    alternates: { canonical: path },
  };
}
