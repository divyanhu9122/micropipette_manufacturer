import "server-only";
import { defaultSiteName } from "@/lib/config/site";
import { getSettings } from "./public";

export async function getSiteIdentity() {
  const settings = Object.fromEntries(
    (await getSettings()).map((row) => [row.key, row.value]),
  );
  return {
    settings,
    name: settings.site?.name || defaultSiteName,
    email: settings.contact?.email || null,
  };
}
