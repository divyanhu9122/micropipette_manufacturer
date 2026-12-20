import "server-only";
import { revalidateTag } from "next/cache";
import { publicChangeTags, type CacheIdentity } from "./public-cache";

export function invalidatePublicContent(
  entity: string,
  rows?: CacheIdentity[],
) {
  try {
    for (const tag of publicChangeTags(entity, rows)) {
      revalidateTag(tag, { expire: 0 });
    }
  } catch {
    console.warn(
      "[CMS] Cache refresh deferred. Public content will refresh on its normal interval.",
    );
  }
}
