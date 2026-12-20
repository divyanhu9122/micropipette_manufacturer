import {
  getFeaturedCatalogue,
  getCategories,
  getBrands,
  getPublishedPage,
} from "@/lib/cms/public";
import ManagedPage from "@/components/layout/ManagedPage";
import { productListItem } from "@/lib/cms/presentation";
import { managedPageMetadata } from "@/lib/cms/page-metadata";
import HomePageApp from "@/features/home/HomePageApp";

export const revalidate = 300;
export function generateMetadata() {
  return managedPageMetadata("home", "/", {
    title:
      "Micropipette Manufacturer — Precision Liquid Handling & OEM Solutions",
    description:
      "Central B2B platform for precision micropipettes, multichannel pipettes, laboratory plasticware, and custom OEM manufacturing across LABXE, SSCIENCES, and DANWER brands.",
  });
}
export default async function Home() {
  const managed = await getPublishedPage("home");
  if (managed) return <ManagedPage page={managed} />;
  const [categories, brands, products] = await Promise.all([
    getCategories(),
    getBrands(),
    getFeaturedCatalogue(),
  ]);
  return (
    <HomePageApp
      categories={categories}
      brands={brands}
      products={products.map((p) => productListItem(p, categories))}
    />
  );
}
