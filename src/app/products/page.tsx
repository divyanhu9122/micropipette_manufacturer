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
  title: "Laboratory products",
  description:
    "Browse micropipettes and other laboratory products by category, brand and volume range. Compare specifications and request a quotation.",
  alternates: { canonical: "/products" },
};
export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<CatalogueQuery>;
}) {
  const [products, categories] = await Promise.all([
    getCatalogueProducts(),
    getCategories(),
  ]);
  return (
    <PublicFrame>
      <ProductListing
        initialQuery={catalogueQueryString(await searchParams)}
        products={products.map((p) => productListItem(p, categories))}
      />
    </PublicFrame>
  );
}
