"use client";

import Link from "next/link";
import CatalogueImage from "@/components/products/CatalogueImage";
import styles from "./ProductListing.module.css";
import type { ProductListItem } from "./product-listing.data";

export default function ProductCard({ product }: { product: ProductListItem }) {
  return (
    <article className={`${styles.productCard} linked-card`}>
      <div className={styles.media} aria-hidden="true">
        {product.imageUrl ? (
          <CatalogueImage
            src={product.imageUrl}
            alt={product.title}
            sizes="(max-width: 640px) 95vw, 360px"
            width={360}
            height={260}
            style={{ width: "100%", height: "100%", objectFit: "contain" }}
          />
        ) : (
          <span style={{ fontSize: 13, color: "var(--slate-blue-gray)" }}>
            {product.brandLabel} • {product.family}
          </span>
        )}
      </div>
      <div className={styles.tagRow} style={{ flexWrap: "wrap", gap: "6px" }}>
        <span className={styles.brandTag}>{product.brandLabel}</span>
        <span className={styles.typeTag}>{product.typeLabel}</span>
      </div>
      <h3>{product.title}</h3>
      {product.modelNumber && <small>Model {product.modelNumber}</small>}
      <p>{product.description}</p>
      <div className={styles.specs}>
        {product.specs.map((spec, index) => (
          <span key={`${product.id}-spec-${index}`} className={styles.spec}>
            {spec}
          </span>
        ))}
      </div>
      <div className={styles.actions}>
        <Link
          className="btn secondary card-link"
          aria-label={`View details for ${product.title}`}
          href={`/products/${product.slug}`}
        >
          View Details →
        </Link>
        <Link
          className="btn primary card-action"
          aria-label={`Get quote for ${product.title}`}
          href={`/products/${product.slug}/request-quote`}
        >
          Get Quote
        </Link>
      </div>
    </article>
  );
}
