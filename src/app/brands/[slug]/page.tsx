import PublicFrame from "@/components/layout/PublicFrame";
import {
  getCatalogueProducts,
  getBrands,
  getResources,
} from "@/lib/cms/public";
import { notFound } from "next/navigation";
import BrandDetailApp from "@/features/brands/BrandDetailApp";
import { brandDetail } from "@/lib/cms/presentation";
import { metaDescription } from "@/lib/seo/text";
export const revalidate = 300;
type Props = { params: Promise<{ slug: string }> };
export async function generateStaticParams() {
  return (await getBrands()).map(({ slug }) => ({ slug }));
}
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const brand = (await getBrands()).find((b) => b.slug === slug);
  if (!brand) notFound();
  return {
    title: brand.name,
    description: metaDescription(brand.description),
    alternates: { canonical: `/brands/${slug}` },
  };
}
export default async function BrandPage({ params }: Props) {
  const { slug } = await params;
  const [brands, products, resources] = await Promise.all([
    getBrands(),
    getCatalogueProducts(),
    getResources(),
  ]);
  const brand = brands.find((b) => b.slug === slug);
  if (!brand) notFound();
  return (
    <PublicFrame>
      <BrandDetailApp brand={brandDetail(brand, products, resources)} />
    </PublicFrame>
  );
}
