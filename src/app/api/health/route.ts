import { createPublicSupabaseClient } from "@/lib/cms/client";
import { privateJson } from "@/lib/http/responses";

export const dynamic = "force-dynamic";

/** For uptime monitors: 200 when the public catalogue can be read, else 503. */
export async function GET() {
  try {
    const { error } = await createPublicSupabaseClient()
      .from("products")
      .select("id")
      .limit(1)
      .abortSignal(AbortSignal.timeout(5000));
    if (!error) return privateJson({ status: "ok" });
  } catch {
    // Missing configuration also counts as unavailable. Give callers no details.
  }
  console.error("[Health] The catalogue database could not be read");
  return privateJson({ status: "unavailable" }, 503);
}
