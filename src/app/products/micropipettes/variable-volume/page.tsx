import { productFamily } from "@/lib/cms/product-fields";
import {
  catalogueQueryString,
  type CatalogueQuery,
} from "@/features/products/product-listing/query";
import PublicFrame from "@/components/layout/PublicFrame";
import { getCatalogueProducts, getCategories } from "@/lib/cms/public";
import ProductListing from "@/components/products/ProductListing";
import { productListItem } from "@/lib/cms/presentation";
export const revalidate = 300;
export const metadata = {
  title: "Variable volume micropipettes",
  description:
    "Adjustable-volume micropipettes for routine liquid handling. Compare models and volume ranges, then request a quotation.",
  alternates: { canonical: "/products/micropipettes/variable-volume" },
};
export default async function CataloguePage({
  searchParams,
}: {
  searchParams: Promise<CatalogueQuery>;
}) {
  const [products, categories] = await Promise.all([
    getCatalogueProducts(),
    getCategories(),
  ]);
  const categoryIds = new Set(
    categories
      .filter(
        (c) =>
          productFamily(c, categories) === "pipette" ||
          c.slug === "variable-volume",
      )
      .map((c) => c.id),
  );
  let records = products.filter((p) => categoryIds.has(p.category_id));
  records = records.filter(
    (p) =>
      p.categories?.slug === "variable-volume" ||
      p.mechanism?.toLowerCase().replace(/\s+/g, "-") === "variable-volume",
  );
  return (
    <PublicFrame>
      <ProductListing
        initialQuery={catalogueQueryString(await searchParams)}
        title="Variable volume micropipettes"
        products={records.map((p) => productListItem(p, categories))}
      />
    </PublicFrame>
  );
}
