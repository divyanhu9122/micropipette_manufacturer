import type { MetadataRoute } from "next";
import {
  getProductLinks,
  getBrands,
  getPageSummaries,
  getArticleSummaries,
} from "@/lib/cms/public";
import { getSiteOrigin } from "@/lib/config/site";
// Avoid a second route cache hiding freshly invalidated CMS entries.
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = getSiteOrigin();
  const [products, brands, pages, articles] = await Promise.all([
    getProductLinks(),
    getBrands(),
    getPageSummaries(),
    getArticleSummaries(),
  ]);
  const paths = [
    "",
    "/products",
    "/products/micropipettes",
    "/brands",
    "/blog",
    "/resources",
    "/about",
    "/oem",
    "/applications",
    "/contact",
    "/request-quote",
    "/faq",
    "/privacy-policy",
    "/terms",
    ...products.map((p) => `/products/${p.slug}`),
    ...brands.map((b) => `/brands/${b.slug}`),
    ...articles.map((a) => `/blog/${a.slug}`),
    ...pages
      .filter(
        (p) =>
          !["home", "about", "oem", "applications", "faq"].includes(p.slug),
      )
      .map((p) => `/pages/${p.slug}`),
  ];
  return Array.from(new Set(paths)).map((path) => ({ url: origin + path }));
}
