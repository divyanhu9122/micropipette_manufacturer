import { createBrowserSupabaseClient } from "@/lib/cms/browser";

const extensions: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "application/pdf": "pdf",
};

export async function uploadMedia(bucket: "images" | "documents", file: File) {
  const client = createBrowserSupabaseClient();
  const { data: identity, error: identityError } = await client.auth.getUser();
  if (identityError || !identity.user)
    throw new Error("Sign in again before uploading.");
  const path = `${identity.user.id}/${crypto.randomUUID()}.${extensions[file.type]}`;
  const { error } = await client.storage.from(bucket).upload(path, file, {
    upsert: false,
    contentType: file.type,
    cacheControl: "0",
  });
  if (error)
    throw new Error(
      "The upload failed. Check your session and file size, then retry.",
    );
  return `/api/media/${bucket}/${path}`;
}
