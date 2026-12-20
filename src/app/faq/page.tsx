import { getPublishedPage } from "@/lib/cms/public";
import ManagedPage from "@/components/layout/ManagedPage";
import { managedPageMetadata } from "@/lib/cms/page-metadata";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import JsonLd from "@/components/seo/JsonLd";
import FaqPageApp from "@/features/faq/FaqPageApp";
import { FAQ_ITEMS } from "@/features/faq/faq.data";

export const revalidate = 300;
export function generateMetadata() {
  return managedPageMetadata("faq", "/faq", {
    title: "Frequently Asked Questions (FAQs)",
    description:
      "Find quick answers about products, product selection, calibration and support, OEM/private-label requirements, resources and business enquiries.",
  });
}
export default async function FaqPage() {
  const managed = await getPublishedPage("faq");
  if (managed) return <ManagedPage page={managed} />;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <main>
      <JsonLd data={jsonLd} />
      <Header />
      <FaqPageApp />
      <Footer />
    </main>
  );
}
