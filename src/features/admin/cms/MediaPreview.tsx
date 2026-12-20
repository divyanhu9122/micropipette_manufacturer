import Image from "next/image";
import css from "./Cms.module.css";

export default function MediaPreview({
  value,
  bucket,
}: {
  value: string;
  bucket: "images" | "documents";
}) {
  const urls = value.split("\n").filter(Boolean);
  return (
    <div className={css.mediaPreviews}>
      {urls.map((url) => {
        const prefix = `/api/media/${bucket}/`;
        const href = url.startsWith(prefix)
          ? `/api/admin/media?bucket=${bucket}&path=${encodeURIComponent(url.slice(prefix.length))}`
          : url;
        if (!/^(?:\/(?!\/)|https:\/\/)/.test(href)) return null;
        return (
          <a key={url} href={href} target="_blank" rel="noopener noreferrer">
            {bucket === "images" ? (
              <Image
                unoptimized
                src={href}
                alt="Uploaded image preview"
                width={120}
                height={90}
              />
            ) : (
              "Open PDF"
            )}
          </a>
        );
      })}
    </div>
  );
}
