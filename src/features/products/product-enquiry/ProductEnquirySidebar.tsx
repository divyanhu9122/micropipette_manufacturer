import CatalogueImage from "@/components/products/CatalogueImage";
import styles from "./ProductEnquiry.module.css";
import type { ProductDetailItem } from "../product-detail/product-detail.data";
export default function ProductEnquirySidebar({
  product,
}: {
  product: ProductDetailItem;
}) {
  return (
    <aside className={styles.rqProduct} aria-label="Selected product">
      {product.images?.[0] && (
        <CatalogueImage
          src={product.images[0]}
          alt={product.title}
          width={420}
          height={260}
          sizes="(max-width: 700px) 90vw, 360px"
          style={{ maxWidth: "100%", height: "auto", objectFit: "contain" }}
        />
      )}
      <div className={styles.rqProductBody}>
        <div className={styles.pdTags}>
          {product.brand && (
            <span className={styles.brandTag}>{product.brand}</span>
          )}
          {product.typeLabel && (
            <span className={styles.typeTag}>{product.typeLabel}</span>
          )}
        </div>
        <h2>{product.title}</h2>
        {product.productCode && <p>Model {product.productCode}</p>}
        {product.shortOverview && <p>{product.shortOverview}</p>}
        <dl className={styles.rqSpecs}>
          {product.summarySpecs?.map((fact) => (
            <div key={fact.label}>
              <dt>{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </aside>
  );
}
