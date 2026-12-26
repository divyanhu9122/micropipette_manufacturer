import HeroSlider from "@/components/home/HeroSlider";
import ArticleBody from "@/features/blog/ArticleBody";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { requireStaffPage } from "@/lib/auth/page";
import {
  CONTENT_DEFINITIONS,
  isContentEntity,
} from "@/features/admin/cms/content-config";
import type { Banner } from "@/types/cms";
import { parseRecordId } from "@/lib/validation/admin";
import styles from "@/features/admin/Admin.module.css";
import css from "@/features/admin/cms/Cms.module.css";

function staffMediaUrl(url: string, bucket = "images") {
  const prefix = `/api/media/${bucket}/`;
  return url.startsWith(prefix)
    ? `/api/admin/media?bucket=${bucket}&path=${encodeURIComponent(url.slice(prefix.length))}`
    : url;
}

export const metadata = { title: "Private content preview" };

export default async function ContentPreview({
  params,
}: {
  params: Promise<{ entity: string; id: string }>;
}) {
  const { entity, id } = await params;
  if (!isContentEntity(entity) || entity === "settings") notFound();
  try {
    parseRecordId(id);
  } catch {
    notFound();
  }
  const { client } = await requireStaffPage("content:read");
  const definition = CONTENT_DEFINITIONS[entity];
  const { data, error } = await client
    .from(definition.table)
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error)
    throw new Error("The saved preview could not load. Please try again.");
  if (!data) notFound();
  const notice = (
    <>
      <p className={css.notice}>
        Private staff preview of the saved record.{" "}
        {data[definition.publication]
          ? "This record is published."
          : "This draft is not visible to visitors."}{" "}
        Save your editor to preview new changes.
      </p>
      <Link href={`/admin/${entity}`}>← Back to {definition.title}</Link>
    </>
  );
  // A banner is shown the way visitors see it.
  if (entity === "banners")
    return (
      <div className={styles.workspace}>
        {notice}
        <div style={{ marginTop: 16 }}>
          <HeroSlider
            banners={[
              {
                ...(data as Banner),
                image_url: data.image_url && staffMediaUrl(data.image_url),
              },
            ]}
          />
        </div>
      </div>
    );
  const linkedNames = new Map<string, string>();
  await Promise.all(
    definition.fields
      .filter((field) => field.lookup && data[field.key])
      .map(async (field) => {
        const { data: linked } = await client
          .from(field.lookup!)
          .select("name")
          .eq("id", data[field.key])
          .maybeSingle();
        linkedNames.set(field.key, linked?.name || "Linked record unavailable");
      }),
  );
  return (
    <div className={styles.workspace}>
      {notice}
      <h1>{String(data[definition.nameField])}</h1>
      {definition.fields
        .filter(
          (field) =>
            ![definition.nameField, definition.publication].includes(field.key),
        )
        .map((field) => {
          const value = data[field.key];
          if (
            value === null ||
            value === "" ||
            value === undefined ||
            (typeof value === "object" && Object.keys(value).length === 0)
          )
            return null;
          const values = Array.isArray(value) ? value : [value];
          return (
            <section
              key={field.key}
              className={styles.panel}
              style={{ padding: 20, marginTop: 16 }}
            >
              <h2>{field.label}</h2>
              {entity === "blog" && field.key === "content" ? (
                <ArticleBody source={String(value)} preview />
              ) : field.upload ? (
                values.map((url: string) => {
                  const href = staffMediaUrl(url, field.upload);
                  return (
                    <div key={url}>
                      {field.upload === "images" && (
                        <Image
                          unoptimized
                          src={href}
                          alt={String(data[definition.nameField])}
                          width={480}
                          height={320}
                          style={{
                            objectFit: "contain",
                            maxWidth: "100%",
                            height: "auto",
                          }}
                        />
                      )}
                      <p>
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Open {field.upload === "images" ? "image" : "PDF"}
                        </a>
                      </p>
                    </div>
                  );
                })
              ) : (
                <div className={css.detail}>
                  {linkedNames.has(field.key) ? (
                    linkedNames.get(field.key)
                  ) : typeof value === "object" ? (
                    <pre style={{ whiteSpace: "pre-wrap" }}>
                      {JSON.stringify(value, null, 2)}
                    </pre>
                  ) : typeof value === "boolean" ? (
                    value ? (
                      "Yes"
                    ) : (
                      "No"
                    )
                  ) : (
                    String(value)
                  )}
                </div>
              )}
            </section>
          );
        })}
    </div>
  );
}
