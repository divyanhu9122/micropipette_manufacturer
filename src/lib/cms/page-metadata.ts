import "server-only";
import type { Metadata } from "next";
import { getPublishedPage } from "./public";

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
      managed?.meta_description || managed?.description || defaults.description,
    alternates: { canonical: path },
  };
}
