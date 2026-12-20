import { categoryHref } from "./category-href";
import type { ProductDetailItem } from "./product-detail.data";

/** Published facts only: products have no recorded price, stock or rating. */
export function productJsonLd(product: ProductDetailItem, origin: string) {
  const url = `${origin}/products/${product.slug}`;
  const trail = [
    { name: "Home", item: origin },
    { name: "Products", item: `${origin}/products` },
    ...(product.category
      ? [{ name: product.category, item: origin + categoryHref(product) }]
      : []),
    { name: product.title, item: url },
  ];
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        "@id": `${url}#product`,
        url,
        name: product.title,
        description:
          product.shortOverview || product.longOverview[0] || undefined,
        image: product.images?.length
          ? product.images.map((image) => new URL(image, origin).href)
          : undefined,
        model: product.productCode || undefined,
        brand: product.brand
          ? { "@type": "Brand", name: product.brand }
          : undefined,
        category: product.category || undefined,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: trail.map((step, index) => ({
          "@type": "ListItem",
          position: index + 1,
          ...step,
        })),
      },
    ],
  };
}
