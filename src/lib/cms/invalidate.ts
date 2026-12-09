import "server-only";
import { revalidateTag, revalidatePath } from "next/cache";
export function invalidatePublicContent(entity?: string) {
  try {
    const table = entity === "blog" ? "blog_articles" : entity;
    revalidateTag(table ? "cms-" + table : "public-cms", { expire: 0 });
    if (entity === "brands" || entity === "categories")
      revalidateTag("cms-products", { expire: 0 });
    if (entity === "brands") revalidateTag("cms-resources", { expire: 0 });
    if (!entity) revalidatePath("/", "layout");
    revalidatePath("/sitemap.xml");
  } catch {
    console.warn(
      "[CMS] Cache refresh deferred; public content will refresh on its normal interval.",
    );
  }
}
