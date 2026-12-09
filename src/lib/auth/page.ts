import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/cms/server";
import { HttpError } from "@/lib/http/errors";
import { authorizeStaff } from "./authorize";
import { hasPermission, type Permission } from "./permissions";

const verifiedPageStaff = cache(async () => {
  const client = await createServerSupabaseClient({ readOnly: true });
  return authorizeStaff(client, "staff:access");
});

export async function requireStaffPage(
  permission: Permission = "staff:access",
) {
  try {
    const access = await verifiedPageStaff();
    if (!hasPermission(access.staff.role, permission))
      redirect("/staff/access-denied");
    return access;
  } catch (error) {
    if (error instanceof HttpError) {
      if (error.status === 401 || error.code === "MFA_REQUIRED")
        redirect("/staff/login");
      if (error.status === 503) redirect("/staff/login?reason=unavailable");
      redirect("/staff/access-denied");
    }
    throw error;
  }
}
