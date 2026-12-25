import type { CSSProperties, ReactEventHandler } from "react";
import { catalogueWidths } from "@/lib/cms/media";

type Props = {
  src: string;
  alt: string;
  width: number;
  height: number;
  sizes: string;
  style?: CSSProperties;
  className?: string;
  loading?: "lazy" | "eager";
  fetchPriority?: "high" | "auto" | "low";
  onLoad?: ReactEventHandler<HTMLImageElement>;
  onError?: ReactEventHandler<HTMLImageElement>;
};

export default function CatalogueImage({
  src,
  sizes,
  loading = "lazy",
  ...props
}: Props) {
  const managed = src.startsWith("/api/media/images/") && !src.includes("?");
  const srcSet = managed
    ? catalogueWidths
        .map((width) => src + "?width=" + width + " " + width + "w")
        .join(", ")
    : undefined;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- These renditions are resized by the public media route after a storage policy check.
    <img
      {...props}
      alt={props.alt}
      loading={loading}
      decoding="async"
      sizes={managed ? sizes : undefined}
      srcSet={srcSet}
      src={managed ? src + "?width=480" : src}
    />
  );
}
