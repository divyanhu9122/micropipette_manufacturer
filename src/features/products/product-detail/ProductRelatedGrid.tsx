import CatalogueImage from "@/components/products/CatalogueImage";
import Link from "next/link";
import styles from "./ProductDetail.module.css";
import type { RelatedProductItem } from "./product-detail.data";

interface ProductRelatedGridProps {
  products?: RelatedProductItem[];
}

export default function ProductRelatedGrid({
  products = [],
}: ProductRelatedGridProps) {
  const relatedProducts = products;
  if (!relatedProducts.length) return null;

  return (
    <section className={styles.pdRelated}>
      <div className={styles.pdRelatedHead}>
        <h2 className={styles.sectionTitle}>RELATED PRODUCTS</h2>
        <Link href="/products" className={styles.viewAllLink}>
          View all products →
        </Link>
      </div>

      <div className={styles.pdRelatedGrid}>
        {relatedProducts.map((product) => (
          <article
            key={product.id}
            className={`${styles.pdRelatedCard} linked-card`}
          >
            <div className={styles.pdRelatedMedia}>
              {product.images?.[0] && (
                <CatalogueImage
                  src={product.images?.[0]}
                  alt={product.title}
                  width={320}
                  height={185}
                  sizes="(max-width: 640px) 90vw, 320px"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "contain",
                  }}
                />
              )}
              <span className={styles.typeTag}>{product.typeLabel}</span>
            </div>
            <div className={styles.pdRelatedBody}>
              <span className={styles.brandTag}>{product.brand}</span>
              <h3>{product.title}</h3>
              <p>{product.shortOverview}</p>
              <Link
                aria-label={`View details for ${product.title}`}
                href={`/products/${product.slug}`}
                className={`btn secondary card-link ${styles.pdRelatedAction}`}
              >
                View Details →
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
