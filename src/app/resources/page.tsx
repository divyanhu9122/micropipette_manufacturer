import type { Metadata } from "next";
import PublicFrame from "@/components/layout/PublicFrame";
import { getResources } from "@/lib/cms/public";
import ResourcesApp from "@/features/resources/ResourcesApp";
import { resourceItem } from "@/lib/cms/presentation";
export const revalidate = 300;
export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Resources & downloads",
    description:
      "Product catalogues, manuals and technical documents for our laboratory products, with document requests for anything not listed.",
    alternates: { canonical: "/resources" },
    // Keep the page out of search results until something is published.
    robots: (await getResources()).length ? undefined : { index: false },
  };
}
export default async function ResourcesPage() {
  const resources = await getResources();
  return (
    <PublicFrame>
      <ResourcesApp resources={resources.map(resourceItem)} />
    </PublicFrame>
  );
}
