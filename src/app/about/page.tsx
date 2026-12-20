import { getBrands, getPublishedPage } from "@/lib/cms/public";
import ManagedPage from "@/components/layout/ManagedPage";
import { managedPageMetadata } from "@/lib/cms/page-metadata";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import AboutPageApp from "@/features/about/AboutPageApp";

export const revalidate = 300;
export function generateMetadata() {
  return managedPageMetadata("about", "/about", {
    title: "About Us",
    description:
      "Learn how we bring together laboratory, liquid-handling and scientific-instrument capabilities across LABXE, SSCIENCES and DANWER in one focused B2B product-discovery platform.",
  });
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
