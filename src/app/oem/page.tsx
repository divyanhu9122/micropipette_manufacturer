import { getPublishedPage } from "@/lib/cms/public";
import ManagedPage from "@/components/layout/ManagedPage";
import { managedPageMetadata } from "@/lib/cms/page-metadata";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import OemPageApp from "@/features/oem/OemPageApp";

export const revalidate = 300;
export function generateMetadata() {
  return managedPageMetadata("oem", "/oem", {
    title: "OEM & Private Label Micropipette Manufacturing",
    description:
      "Custom logo printing, private-label packaging, bespoke volume ranges, and ISO 8655 gravimetric certified contract micropipette manufacturing for global brands and distributors.",
  });
}
export default async function OemPage() {
  const managed = await getPublishedPage("oem");
  if (managed) return <ManagedPage page={managed} />;
  return (
    <main>
      <Header />
      <OemPageApp />
      <Footer />
    </main>
  );
}
