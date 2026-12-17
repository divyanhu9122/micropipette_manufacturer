"use client";

import Link from "next/link";
import styles from "./ProductDetail.module.css";
import type { ProductDetailItem } from "./product-detail.data";

interface ProductHeroSummaryProps {
  product: ProductDetailItem;
  onOpenQuote?: () => void;
}

export default function ProductHeroSummary({
  product,
}: ProductHeroSummaryProps) {
  return (
    <div className={styles.pdSummary}>
      <div className={styles.pdTags}>
        <span className={styles.brandTag}>{product.brand}</span>
        <span className={styles.typeTag}>{product.typeLabel}</span>
      </div>

      <h1 className={styles.pdTitle}>{product.title}</h1>
      <ProductIntro text={product.shortOverview} />
      <div className={styles.pdKeySpecs}>
        <div className={styles.pdKeySpec}>
          <span className={styles.keySpecLabel}>Volume Range</span>
          <strong className={styles.keySpecValue}>
            {product.keySpecs.volumeRange}
          </strong>
        </div>
        <div className={styles.pdKeySpec}>
          <span className={styles.keySpecLabel}>Increment</span>
          <strong className={styles.keySpecValue}>
            {product.keySpecs.increment}
          </strong>
        </div>
        <div className={styles.pdKeySpec}>
          <span className={styles.keySpecLabel}>Channel</span>
          <strong className={styles.keySpecValue}>
            {product.keySpecs.channel}
          </strong>
        </div>
        <div className={styles.pdKeySpec}>
          <span className={styles.keySpecLabel}>Autoclavable</span>
          <strong className={styles.keySpecValue}>
            {product.keySpecs.autoclavable}
          </strong>
        </div>
      </div>

      <div className={styles.pdActions}>
        <Link
          href={`/products/${product.slug}/request-quote`}
          className={styles.actionBtnPrimary}
        >
          Request Quote →
        </Link>
        <a href="#downloads" className={styles.actionBtnSecondary}>
          Download Datasheet
        </a>
      </div>

      <div className={styles.pdMetaStrip}>
        <div>
          <span className={styles.metaLabel}>Product Code</span>
          <strong className={styles.metaValue}>{product.productCode}</strong>
        </div>
        <div>
          <span className={styles.metaLabel}>Brand</span>
          <strong className={styles.metaValue}>{product.brand}</strong>
        </div>
        <div>
          <span className={styles.metaLabel}>Category</span>
          <strong className={styles.metaValue}>{product.category}</strong>
        </div>
      </div>
    </div>
  );
}

function ProductIntro({ text }: { text: string }) {
  if (!text) return null;

  // Keep the first sentence together when a long CMS summary includes features.
  const sentence = text.slice(0, 180).lastIndexOf(". ") + 1;
  const cut = sentence >= 60 ? sentence : text.lastIndexOf(" ", 180);
  if (text.length <= 220 || cut <= 0) {
    return <p className={styles.pdShortCopy}>{text}</p>;
  }

  return (
    <div className={styles.pdShortCopy}>
      {text.slice(0, cut)}
      <details className={styles.moreCopy}>
        <summary>
          <span>Read more</span>
          <span>Show less</span>
        </summary>
        {text.slice(cut).trimStart()}
      </details>
    </div>
  );
}
