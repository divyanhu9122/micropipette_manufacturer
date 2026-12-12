import {
  catalogueQueryString,
  type CatalogueQuery,
} from "@/features/products/product-listing/query";
import PublicFrame from "@/components/layout/PublicFrame";
import { getCatalogueProducts, getCategories } from "@/lib/cms/public";
import { notFound } from "next/navigation";
import ProductListing from "@/components/products/ProductListing";
import { productListItem } from "@/lib/cms/presentation";
export const revalidate = 300;
type Props = {
  searchParams: Promise<CatalogueQuery>;
  params: Promise<{ subcategory: string }>;
};
export async function generateStaticParams() {
  return (await getCategories())
    .filter((c) => c.parent_id)
    .map((c) => ({ subcategory: c.slug }));
}
export async function generateMetadata({ params }: Props) {
  const { subcategory } = await params;
  const category = (await getCategories()).find((c) => c.slug === subcategory);
  return {
    title: category?.name || "Category not found",
    description: category?.description || undefined,
    alternates: { canonical: `/products/micropipettes/${subcategory}` },
  };
}
export default async function CategoryPage({ params, searchParams }: Props) {
  const { subcategory } = await params;
  const [categories, products] = await Promise.all([
    getCategories(),
    getCatalogueProducts(),
  ]);
  const category = categories.find((c) => c.slug === subcategory);
  if (!category) notFound();
  return (
    <PublicFrame>
      <ProductListing
        initialQuery={catalogueQueryString(await searchParams)}
        title={category.name}
        products={products
          .filter((p) => p.category_id === category.id)
          .map((p) => productListItem(p, categories))}
      />
    </PublicFrame>
  );
}
