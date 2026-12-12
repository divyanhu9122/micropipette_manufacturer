import { getBrands, getPublishedPage } from "@/lib/cms/public";
import ManagedPage from "@/components/layout/ManagedPage";
import type { Metadata } from "next";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import AboutPageApp from "@/features/about/AboutPageApp";

const defaultMetadata: Metadata = {
  title: "About Us | MicropipetteManufacturer.in",
  description:
    "Learn about MicropipetteManufacturer.in, bringing together laboratory, liquid-handling and scientific-instrument capabilities across LABXE, SSCIENCES and DANWER in one focused B2B product-discovery platform.",
  alternates: {
    canonical: "/about",
  },
};

export const revalidate = 300;
export async function generateMetadata() {
  const managed = await getPublishedPage("about");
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
    alternates: { canonical: "/about" },
  };
}
export default async function AboutPage() {
  const managed = await getPublishedPage("about");
  if (managed) return <ManagedPage page={managed} />;
  const brands = await getBrands();
  return (
    <main>
      <Header />
      <AboutPageApp brands={brands} />
      <Footer />
    </main>
  );
}
