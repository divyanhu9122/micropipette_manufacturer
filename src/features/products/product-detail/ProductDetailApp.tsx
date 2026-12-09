import Link from "next/link";
import styles from "./ProductDetail.module.css";
import ProductGallery from "./ProductGallery";
import ProductHeroSummary from "./ProductHeroSummary";
import ProductSideNav from "./ProductSideNav";
import ProductSpecTable from "./ProductSpecTable";
import ProductFeaturesGrid from "./ProductFeaturesGrid";
import ProductDownloads from "./ProductDownloads";
import ProductEnquiryBanner from "./ProductEnquiryBanner";
import ProductRelatedGrid from "./ProductRelatedGrid";
import type {
  ProductDetailItem,
  RelatedProductItem,
} from "./product-detail.data";

export default function ProductDetailApp({
  product,
  relatedProducts = [],
}: {
  product: ProductDetailItem;
  relatedProducts?: RelatedProductItem[];
}) {
  const downloads = product.downloads.filter((doc) => doc.url);
  const sections = [
    {
      id: "overview",
      label: "Overview",
      show: product.longOverview.length > 0,
      content: (
        <section className={styles.pdPanel} id="overview">
          <h2 className={styles.sectionTitle}>Product overview</h2>
          {product.longOverview.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </section>
      ),
    },
    {
      id: "specifications",
      label: "Specifications",
      show: product.specifications.length > 0,
      content: <ProductSpecTable specifications={product.specifications} />,
    },
    {
      id: "features",
      label: "Features",
      show: product.features.length > 0,
      content: <ProductFeaturesGrid features={product.features} />,
    },
    {
      id: "applications",
      label: "Applications",
      show: product.applications.length > 0,
      content: (
        <section className={styles.pdPanel} id="applications">
          <h2 className={styles.sectionTitle}>Applications</h2>
          <ul>
            {product.applications.map((app, i) => (
              <li key={i}>{app}</li>
            ))}
          </ul>
        </section>
      ),
    },
    {
      id: "downloads",
      label: "Downloads",
      show: downloads.length > 0,
      content: <ProductDownloads slug={product.slug} downloads={downloads} />,
    },
    {
      id: "enquiry",
      label: "Enquiry",
      show: true,
      content: <ProductEnquiryBanner slug={product.slug} />,
    },
  ].filter((section) => section.show);
  return (
    <div className={styles.page}>
      <div className={styles.wrap}>
        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          <Link href="/">Home</Link> › <Link href="/products">Products</Link>
          {product.category && (
            <>
              {" "}
              ›{" "}
              <Link
                href={`/products?category=${encodeURIComponent(product.categoryFilter || product.category)}`}
              >
                {product.category}
              </Link>
            </>
          )}
        </nav>
        <div className={styles.pdHeroCard}>
          <ProductHeroSummary product={product} />
          {Boolean(product.images?.length) && (
            <ProductGallery title={product.title} images={product.images} />
          )}
        </div>
        <div className={styles.pdLayout}>
          {sections.length > 1 && (
            <ProductSideNav
              items={sections.map(({ id, label }) => ({ id, label }))}
            />
          )}
          <div className={styles.pdContent}>
            {sections.map((section) => (
              <div key={section.id}>{section.content}</div>
            ))}
          </div>
        </div>
        <ProductRelatedGrid products={relatedProducts} />
      </div>
    </div>
  );
}
