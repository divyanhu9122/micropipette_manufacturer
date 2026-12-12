import Link from "next/link";
import styles from "./ProductDetail.module.css";
import type { ProductDetailItem } from "./product-detail.data";

export default function ProductHeroSummary({
  product,
}: {
  product: ProductDetailItem;
}) {
  const facts = product.summarySpecs || [];
  return (
    <div className={styles.pdSummary}>
      <div className={styles.pdTags}>
        {product.brand && (
          <span className={styles.brandTag}>{product.brand}</span>
        )}
        {product.typeLabel && (
          <span className={styles.typeTag}>{product.typeLabel}</span>
        )}
      </div>
      <h1 className={styles.pdTitle}>{product.title}</h1>
      {product.productCode && (
        <p className={styles.pdModel}>Model {product.productCode}</p>
      )}
      {product.shortOverview && (
        <p className={styles.pdShortCopy}>{product.shortOverview}</p>
      )}
      {facts.length > 0 && (
        <dl className={styles.pdKeySpecs}>
          {facts.map((row) => (
            <div key={row.label} className={styles.pdKeySpec}>
              <dt className={styles.keySpecLabel}>{row.label}</dt>
              <dd className={styles.keySpecValue}>{row.value}</dd>
            </div>
          ))}
        </dl>
      )}
      <div className={styles.pdActions}>
        <Link
          href={`/products/${product.slug}/request-quote`}
          className={`btn primary ${styles.actionBtnPrimary}`}
        >
          Request Quote →
        </Link>
        {product.downloads.some((doc) => doc.url) && (
          <a
            href="#downloads"
            className={`btn secondary ${styles.actionBtnSecondary}`}
          >
            Product datasheet
          </a>
        )}
      </div>
    </div>
  );
}
