// Each list changes independently from the rows used by detail pages.
export const publicCacheSeconds = 300;
export const detailTag = (table: string, slug?: string) =>
  "cms-detail-" + table + (slug ? ":" + slug : "");
export const relatedTag = (category?: string) =>
  "cms-related" + (category ? ":" + category : "");

export type CacheIdentity = { slug?: string; category_id?: string };

export function publicChangeTags(entity: string, rows: CacheIdentity[] = []) {
  const table = entity === "blog" ? "blog_articles" : entity;
  const tags = new Set(["cms-" + table]);
  if (["products", "pages", "blog_articles"].includes(table)) {
    // Compatibility endpoints may supply no identity. Expire the whole
    // detail group in that case, including previously cached misses.
    if (rows.length && rows.every((row) => row.slug)) {
      for (const row of rows) tags.add(detailTag(table, row.slug));
    } else tags.add(detailTag(table));
  }
  if (table === "products") {
    if (rows.length && rows.every((row) => row.category_id)) {
      for (const row of rows) tags.add(relatedTag(row.category_id));
    } else tags.add(relatedTag());
  }
  if (table === "brands" || table === "categories") {
    tags.add("cms-products");
    tags.add(detailTag("products"));
    tags.add(relatedTag());
  }
  if (table === "brands") tags.add("cms-resources");
  return [...tags];
}
