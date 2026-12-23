import type { MetadataRoute } from "next";
import {
  getProductLinks,
  getBrands,
  getPageSummaries,
  getArticleSummaries,
  getResources,
} from "@/lib/cms/public";
import { getSiteOrigin } from "@/lib/config/site";
// Avoid a second route cache hiding freshly invalidated CMS entries.
export const dynamic = "force-dynamic";

type Dated = { slug: string; updated_at?: string | null };

// Staff can replace these built-in pages, which keep their own addresses.
const managedPaths = ["home", "about", "oem", "applications", "faq"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = getSiteOrigin();
  const [products, brands, pages, articles, resources] = await Promise.all([
    getProductLinks(),
    getBrands(),
    getPageSummaries(),
    getArticleSummaries(),
    getResources(),
  ]);
  const paths = [
    "",
    "/products",
    "/products/micropipettes",
    "/brands",
    ...(articles.length ? ["/blog"] : []),
    ...(resources.length ? ["/resources"] : []),
    "/about",
    "/oem",
    "/applications",
    "/contact",
    "/request-quote",
    "/faq",
    "/privacy-policy",
    "/terms",
  ];
  const dated = (prefix: string, rows: Dated[]) =>
    rows.map((row) => ({
      url: `${origin}${prefix}/${row.slug}`,
      lastModified: row.updated_at || undefined,
    }));
  return [
    ...paths.map((path) => ({ url: origin + path })),
    ...dated("/products", products),
    ...dated("/brands", brands),
    ...dated("/blog", articles),
    ...dated(
      "/pages",
      pages.filter((page) => !managedPaths.includes(page.slug)),
    ),
  ];
}
