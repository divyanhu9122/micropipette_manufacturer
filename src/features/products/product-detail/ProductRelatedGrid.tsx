import CatalogueImage from "@/components/products/CatalogueImage";
import Link from "next/link";
import featuredStyles from "@/features/home/featured-products/FeaturedProducts.module.css";
import productCardStyles from "@/features/home/product-categories/ProductCategories.module.css";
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
    <section
      className={`${productCardStyles.panel} ${featuredStyles.section} ${styles.pdRelated}`}
    >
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
            className={`${productCardStyles.card} ${featuredStyles.card} ${styles.pdRelatedCard}`}
          >
            <div
              className={`${productCardStyles.media} ${featuredStyles.media} ${styles.pdRelatedMedia}`}
            >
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
              <span className={featuredStyles.typeTag}>
                {product.typeLabel}
              </span>
            </div>
            <div className={styles.pdRelatedBody}>
              <span className={featuredStyles.brandTag}>{product.brand}</span>
              <h3>{product.title}</h3>
              <p>{product.shortOverview}</p>
              <Link
                href={`/products/${product.slug}`}
                className={`btn secondary ${featuredStyles.details} ${styles.pdRelatedAction}`}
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
