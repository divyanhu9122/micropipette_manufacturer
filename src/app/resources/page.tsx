import PublicFrame from "@/components/layout/PublicFrame";
import { getResources } from "@/lib/cms/public";
import ResourcesApp from "@/features/resources/ResourcesApp";
import { resourceItem } from "@/lib/cms/presentation";
export const revalidate = 300;
export const metadata = {
  title: "Resources & downloads",
  alternates: { canonical: "/resources" },
};
export default async function ResourcesPage() {
  const resources = await getResources();
  return (
    <PublicFrame>
      <ResourcesApp resources={resources.map(resourceItem)} />
    </PublicFrame>
  );
}
