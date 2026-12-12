import {
  getFeaturedCatalogue,
  getCategories,
  getBrands,
  getPublishedPage,
} from "@/lib/cms/public";
import ManagedPage from "@/components/layout/ManagedPage";
import { productListItem } from "@/lib/cms/presentation";
import type { Metadata } from "next";
import HomePageApp from "@/features/home/HomePageApp";

const defaultMetadata: Metadata = {
  title:
    "Micropipette Manufacturer — Precision Liquid Handling & OEM Solutions | LABXE · SSCIENCES · DANWER",
  description:
    "Central B2B platform for precision micropipettes, multichannel pipettes, laboratory plasticware, and custom OEM manufacturing across LABXE, SSCIENCES, and DANWER brands.",
  alternates: {
    canonical: "/",
  },
};

export const revalidate = 300;
export async function generateMetadata() {
  const managed = await getPublishedPage("home");
  return {
    ...defaultMetadata,
    title:
      managed?.meta_title ||
      managed?.title ||
      (typeof defaultMetadata.title === "string"
        ? defaultMetadata.title.split("|")[0].trim()
        : defaultMetadata.title),
    description:
      managed?.meta_description ||
      managed?.description ||
      defaultMetadata.description,
    alternates: { canonical: "/" },
  };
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
