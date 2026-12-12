import PublicFrame from "@/components/layout/PublicFrame";
import {
  getCategories,
  getProductLinks,
  getPublishedProduct,
} from "@/lib/cms/public";
import { notFound } from "next/navigation";
import ProductEnquiry from "@/components/products/ProductEnquiry";
import { productDetail } from "@/lib/cms/presentation";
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
    title: `Request quote — ${product.title}`,
    description: `Request a quotation for ${product.title}.`,
    alternates: { canonical: `/products/${slug}/request-quote` },
  };
}
export default async function QuotePage({ params }: Props) {
  const { slug } = await params;
  const product = await getPublishedProduct(slug);
  if (!product) notFound();
  return (
    <PublicFrame>
      <ProductEnquiry
        product={productDetail(product, [], await getCategories())}
      />
    </PublicFrame>
  );
}
