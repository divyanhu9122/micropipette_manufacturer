import { getPublishedPage } from "@/lib/cms/public";
import ManagedPage from "@/components/layout/ManagedPage";
import { managedPageMetadata } from "@/lib/cms/page-metadata";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import ApplicationsListingApp from "@/features/applications/ApplicationsListingApp";

export const revalidate = 300;
export function generateMetadata() {
  return managedPageMetadata("applications", "/applications", {
    title: "Laboratory Applications & Pipetting Solutions",
    description:
      "Explore precision liquid handling applications across molecular biology, clinical diagnostics, pharmaceutical research, food testing, environmental analysis, and academic laboratories.",
  });
}
export default async function ApplicationsPage() {
  const managed = await getPublishedPage("applications");
  if (managed) return <ManagedPage page={managed} />;
  return (
    <main>
      <Header />
      <ApplicationsListingApp />
      <Footer />
    </main>
  );
}
