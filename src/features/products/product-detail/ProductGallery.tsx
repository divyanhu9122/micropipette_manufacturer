"use client";

import { useState } from "react";
import CatalogueImage from "@/components/products/CatalogueImage";
import styles from "./ProductDetail.module.css";

interface ProductGalleryProps {
  title: string;
  images?: string[];
}

export default function ProductGallery({
  title,
  images = [],
}: ProductGalleryProps) {
  // Photos in the order they were chosen, and the ones that have arrived.
  const [chosen, setChosen] = useState([0]);
  const [arrived, setArrived] = useState([0]);
  const activeThumb = chosen[chosen.length - 1];
  // Keep the last photo on screen until the new one has loaded.
  const shown = chosen.findLast(
    (index) => index < images.length && arrived.includes(index),
  );

  const choose = (index: number) =>
    setChosen((last) => [...last.filter((item) => item !== index), index]);
  const arrive = (index: number) =>
    setArrived((last) => (last.includes(index) ? last : [...last, index]));

  return (
    <div className={styles.pdGallery}>
      <div className={styles.pdMainImage} aria-label={title}>
        {images.length ? (
          images.map(
            (image, index) =>
              chosen.includes(index) && (
                <CatalogueImage
                  key={image + index}
                  className={`${styles.pdPhoto} ${index === shown ? styles.pdPhotoShown : ""}`}
                  src={image}
                  alt={index === shown ? title : ""}
                  loading="eager"
                  fetchPriority="high"
                  sizes="(max-width: 980px) 90vw, 520px"
                  width={700}
                  height={700}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "contain",
                  }}
                  onLoad={() => arrive(index)}
                  onError={() => arrive(index)}
                />
              ),
          )
        ) : (
          <span>Product image pending</span>
        )}
      </div>

      {images.length > 1 && (
        <div className={styles.pdThumbs} aria-label="Product gallery">
          {images.map((image, index) => (
            <button
              key={image + index}
              type="button"
              className={`${styles.pdThumb} ${activeThumb === index ? styles.pdThumbActive : ""}`}
              onClick={() => choose(index)}
              aria-pressed={activeThumb === index}
              aria-label={`View image ${index + 1}`}
            >
              <CatalogueImage
                src={image}
                alt={`${title} — view ${index + 1}`}
                sizes="80px"
                width={80}
                height={80}
                style={{ width: "100%", height: "100%", objectFit: "contain" }}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
