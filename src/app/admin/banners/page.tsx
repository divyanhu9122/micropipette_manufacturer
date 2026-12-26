import ContentManager from "@/features/admin/cms/ContentManager";
import { requireStaffPage } from "@/lib/auth/page";
export const metadata = {
  title: "Home page banners — Admin",
  robots: { index: false, follow: false },
};
export default async function BannersManagementPage() {
  const { staff } = await requireStaffPage("content:read");
  return <ContentManager entity="banners" role={staff.role} />;
}
