"use client";

import { useNewItemMotion } from "@/components/motion/motion";
import styles from "./ProductListing.module.css";
import ProductCard from "./ProductCard";
import type { ProductListItem } from "./product-listing.data";

export default function ProductGrid({
  products,
}: {
  products: readonly ProductListItem[];
}) {
  const grid = useNewItemMotion<HTMLDivElement>();
  return (
    <div className={styles.grid} ref={grid}>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
