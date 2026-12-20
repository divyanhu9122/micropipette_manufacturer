import styles from "./ProductDetail.module.css";
import type { ProductDetailDownload } from "./product-detail.data";

export default function ProductDownloads({
  slug,
  downloads,
}: {
  slug: string;
  downloads: ProductDetailDownload[];
}) {
  return (
    <section className={styles.pdPanel} id="downloads">
      <h2 className={styles.sectionTitle}>Downloads</h2>
      {downloads.map(
        (doc) =>
          doc.url && (
            <div className={`linked-card ${styles.downloadItem}`} key={doc.url}>
              <a
                className="card-link"
                href={doc.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                View {doc.title.toLowerCase()} (PDF)
              </a>
              {doc.url.startsWith("/api/media/documents/") && (
                <a
                  className={`btn secondary card-action ${styles.downloadBtn}`}
                  href={
                    doc.url + "?download=" + encodeURIComponent(slug + ".pdf")
                  }
                >
                  Download PDF
                </a>
              )}
            </div>
          ),
      )}
    </section>
  );
}
