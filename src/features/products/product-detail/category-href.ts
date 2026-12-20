import type { ProductDetailItem } from "./product-detail.data";

export function categoryHref(
  product: Pick<ProductDetailItem, "category" | "categoryFilter">,
) {
  return `/products?category=${encodeURIComponent(product.categoryFilter || product.category)}`;
}
