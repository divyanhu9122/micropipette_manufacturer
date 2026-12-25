import BrandDrop from "@/components/brand/BrandDrop";
import styles from "./loading.module.css";

export default function Loading() {
  return (
    <div className={styles.loading} role="status" aria-live="polite">
      <BrandDrop motion="loop" className={styles.icon} />
      <p>Loading staff workspace…</p>
    </div>
  );
}
