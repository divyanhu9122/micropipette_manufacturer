import PublicFrame from "@/components/layout/PublicFrame";
import { getBrands } from "@/lib/cms/public";
import BrandListingApp from "@/features/brands/BrandListingApp";
import { brandCard } from "@/lib/cms/presentation";
export const revalidate = 300;
export const metadata = {
  title: "Our brands",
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
