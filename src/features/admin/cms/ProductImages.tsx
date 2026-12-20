"use client";
import { useCallback, useState } from "react";
import Image from "next/image";
import css from "./Cms.module.css";

export type ProductImageEntry = string | File;
function Preview({ entry }: { entry: ProductImageEntry }) {
  const attachFile = useCallback(
    (element: HTMLImageElement | null) => {
      if (!element || typeof entry === "string") return;
      const url = URL.createObjectURL(entry);
      element.src = url;
      return () => URL.revokeObjectURL(url);
    },
    [entry],
  );
  if (typeof entry !== "string") {
    // eslint-disable-next-line @next/next/no-img-element -- This local file preview has no server URL.
    return <img ref={attachFile} alt="" width={72} height={54} />;
  }
  const prefix = "/api/media/images/";
  const src = entry.startsWith(prefix)
    ? "/api/admin/media?bucket=images&path=" +
      encodeURIComponent(entry.slice(prefix.length))
    : entry;
  return src && /^(?:\/(?!\/)|https:\/\/|blob:)/.test(src) ? (
    <Image unoptimized src={src} alt="" width={72} height={54} />
  ) : null;
}
export default function ProductImages({
  entries,
  onChange,
  error,
}: {
  entries: ProductImageEntry[];
  onChange: (images: ProductImageEntry[]) => void;
  error?: string;
}) {
  const [url, setUrl] = useState("");
  const [warning, setWarning] = useState("");
  function add(files: ProductImageEntry[]) {
    if (entries.length + files.length > 20) {
      setWarning("Choose up to 20 product images.");
      return;
    }
    if (
      files.some(
        (f) =>
          typeof f !== "string" &&
          (!["image/jpeg", "image/png", "image/webp"].includes(f.type) ||
            f.size > 5 * 1024 * 1024 ||
            !f.size),
      )
    ) {
      setWarning("Choose JPG, PNG or WebP files up to 5 MiB each.");
      return;
    }
    setWarning("");
    onChange([...entries, ...files]);
    setUrl("");
  }
  return (
    <fieldset
      id="field-images"
      className={css.imageGroup}
      aria-describedby={error ? "error-images" : undefined}
    >
      <legend>Product images</legend>
      <label htmlFor="product-photos">
        {entries.length ? "Add gallery photos" : "Primary photo"}
      </label>
      <input
        id="product-photos"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        onChange={(e) => {
          add(Array.from(e.target.files || []));
          e.target.value = "";
        }}
      />
      <small>
        The first photo appears on catalogue cards. Up to 20 images, 5 MiB each.
      </small>
      {entries.length > 0 && (
        <ol>
          {entries.map((entry, i) => (
            <li
              key={
                typeof entry === "string"
                  ? entry + "-" + i
                  : entry.name + "-" + i
              }
            >
              <Preview entry={entry} />
              <span>
                {i === 0 ? "Primary photo" : "Photo " + (i + 1)}
                {typeof entry !== "string" && " · " + entry.name}
              </span>
              {i > 0 && (
                <button
                  className="btn secondary"
                  type="button"
                  onClick={() =>
                    onChange([entry, ...entries.filter((_, n) => n !== i)])
                  }
                >
                  Make primary
                </button>
              )}
              <button
                className="btn secondary"
                type="button"
                aria-label={"Remove photo " + (i + 1)}
                onClick={() => onChange(entries.filter((_, n) => n !== i))}
              >
                Remove
              </button>
            </li>
          ))}
        </ol>
      )}
      <details>
        <summary>Add an image URL</summary>
        <label htmlFor="product-photo-url">HTTPS URL or local asset path</label>
        <input
          id="product-photo-url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />
        <button
          className="btn secondary"
          type="button"
          onClick={() => {
            const value = url.trim();
            if (
              !/^(?:\/(?!\/)|https:\/\/)/.test(value) ||
              value.length > 2048
            ) {
              setWarning("Enter an HTTPS URL or local asset path.");
              return;
            }
            add([value]);
          }}
        >
          Add image
        </button>
      </details>
      {(warning || error) && (
        <p role="alert" id="error-images">
          {warning || error}
        </p>
      )}
    </fieldset>
  );
}
