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
  title: "Micropipettes",
  description:
    "Compare our micropipettes by brand, channel count and volume range, read their specifications and request a quotation.",
  alternates: { canonical: "/products/micropipettes" },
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
      .filter((c) => productFamily(c, categories) === "pipette")
      .map((c) => c.id),
  );
  const records = products.filter((p) => categoryIds.has(p.category_id));
  return (
    <PublicFrame>
      <ProductListing
        initialQuery={catalogueQueryString(await searchParams)}
        title="Micropipettes"
        products={records.map((p) => productListItem(p, categories))}
      />
    </PublicFrame>
  );
}
