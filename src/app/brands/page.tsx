import PublicFrame from "@/components/layout/PublicFrame";
import { getBrands } from "@/lib/cms/public";
import BrandListingApp from "@/features/brands/BrandListingApp";
import { brandCard } from "@/lib/cms/presentation";
export const revalidate = 300;
export const metadata = {
  title: "Our brands",
  description:
    "See the laboratory equipment brands we supply, the products published for each one, and how to request a quotation.",
  alternates: { canonical: "/brands" },
};
export default async function BrandsPage() {
  const brands = await getBrands();
  return (
    <PublicFrame>
      <BrandListingApp brands={brands.map(brandCard)} />
    </PublicFrame>
  );
}
