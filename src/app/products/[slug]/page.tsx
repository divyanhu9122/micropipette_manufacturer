import PublicFrame from "@/components/layout/PublicFrame";
import {
  getCategories,
  getRelatedProducts,
  getProductLinks,
  getPublishedProduct,
} from "@/lib/cms/public";
import { notFound } from "next/navigation";
import ProductDetail from "@/components/products/ProductDetail";
import { productDetail } from "@/lib/cms/presentation";
import JsonLd from "@/components/seo/JsonLd";
import { productJsonLd } from "@/features/products/product-detail/product-json-ld";
import { getSiteOrigin } from "@/lib/config/site";
import { sharedImage } from "@/lib/cms/page-metadata";
import { metaDescription } from "@/lib/seo/text";
export const revalidate = 300;
type Props = { params: Promise<{ slug: string }> };
export async function generateStaticParams() {
  return (await getProductLinks()).map(({ slug }) => ({ slug }));
}
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const product = await getPublishedProduct(slug);
  if (!product) notFound();
  return {
    title: product.meta_title || product.title,
    description: metaDescription(
      product.meta_description || product.short_description,
    ),
    alternates: { canonical: `/products/${slug}` },
    ...(await sharedImage(product.images?.[0], product.title)),
  };
}
export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getPublishedProduct(slug);
  if (!product) notFound();
  const [related, categories] = await Promise.all([
    getRelatedProducts(product.id, product.category_id),
    getCategories(),
  ]);
  const detail = productDetail(product, related, categories);
  return (
    <PublicFrame>
      <JsonLd data={productJsonLd(detail, getSiteOrigin())} />
      <ProductDetail
        product={detail}
        relatedProducts={related.map((record) => ({
          id: record.id,
          slug: record.slug,
          title: record.title,
          images: record.images,
          brand: record.brands?.name || "",
          typeLabel: record.mechanism || record.categories?.name || "",
          shortOverview: record.short_description || "",
        }))}
      />
    </PublicFrame>
  );
}
