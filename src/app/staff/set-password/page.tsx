import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/cms/server";
import { authorizeStaff, type StaffAccess } from "@/lib/auth/authorize";
import SetPassword from "@/features/auth/SetPassword";
export const metadata = {
  title: "Set your password",
  robots: { index: false, follow: false },
};
export default async function PasswordPage() {
  let access: StaffAccess;
  try {
    const client = await createServerSupabaseClient({ readOnly: true });
    access = await authorizeStaff(client, "staff:access", {
      requireMfa: false,
    });
  } catch {
    redirect("/staff/login");
  }
  const factors = access.requiresMfa
    ? await access.client.auth.mfa.listFactors()
    : undefined;
  return <SetPassword factorId={factors?.data?.totp[0]?.id} />;
}
