import {
  getBanners,
  getFeaturedCatalogue,
  getCategories,
  getBrands,
  getPublishedPage,
} from "@/lib/cms/public";
import ManagedPage from "@/components/layout/ManagedPage";
import { productListItem } from "@/lib/cms/presentation";
import { managedPageMetadata } from "@/lib/cms/page-metadata";
import HomePageApp from "@/features/home/HomePageApp";
import JsonLd from "@/components/seo/JsonLd";
import { getSiteIdentity } from "@/lib/cms/site-identity";
import { getSiteOrigin } from "@/lib/config/site";
import { organizationJsonLd } from "@/lib/seo/organization-json-ld";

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
  const [managed, { settings, name }] = await Promise.all([
    getPublishedPage("home"),
    getSiteIdentity(),
  ]);
  const organization = (
    <JsonLd data={organizationJsonLd(getSiteOrigin(), name, settings)} />
  );
  if (managed)
    return (
      <>
        {organization}
        <ManagedPage page={managed} />
      </>
    );
  const [banners, categories, brands, products] = await Promise.all([
    getBanners(),
    getCategories(),
    getBrands(),
    getFeaturedCatalogue(),
  ]);
  return (
    <>
      {organization}
      <HomePageApp
        banners={banners}
        categories={categories}
        brands={brands}
        products={products.map((p) => productListItem(p, categories))}
      />
    </>
  );
}
