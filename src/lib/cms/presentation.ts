import { productFamily } from "./product-fields";
import type {
  CatalogueProduct,
  Product,
  Brand,
  BlogArticle,
  Resource,
  Category,
} from "@/types/cms";
import type { ProductDetailItem } from "@/features/products/product-detail/product-detail.data";
import type { ProductListItem } from "@/features/products/product-listing/product-listing.data";
import type { BlogPost } from "@/features/blog/blog.data";
import type {
  BrandDetailItem,
  BrandListingCard,
} from "@/features/brands/brands.data";
import type { ResourceItem } from "@/features/resources/resources.data";

const paragraphs = (value: string | null) =>
  (value || "")
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean);
export function volumeRange(product: CatalogueProduct) {
  const { volume_min: min, volume_max: max, volume_unit: unit } = product;
  if (min == null && max == null) return "Not specified";
  if (min == null) return `Up to ${max} ${unit}`;
  if (max == null) return `From ${min} ${unit}`;
  return min === max ? `${min} ${unit}` : `${min} – ${max} ${unit}`;
}
const channelLabel = (channels: number) =>
  channels > 1
    ? `${channels} channels`
    : channels === 1
      ? "Single Channel"
      : "Not specified";
function specRows(
  value: unknown,
  label = "",
): { label: string; value: string }[] {
  if (value == null || value === "") return [];
  if (typeof value !== "object")
    return [
      {
        label,
        value:
          typeof value === "boolean" ? (value ? "Yes" : "No") : String(value),
      },
    ];
  return Object.entries(value).flatMap(([key, entry]) => {
    const name = Array.isArray(value) ? String(Number(key) + 1) : key;
    return specRows(entry, label ? label + " › " + name : name);
  });
}
function categoryLabel(product: CatalogueProduct) {
  return product.categories?.slug === "micropipettes"
    ? "Micropipette"
    : product.categories?.name || "Laboratory Instruments";
}
function technicalFacts(
  product: CatalogueProduct,
  categories: readonly Category[],
) {
  const pipette = productFamily(product.categories, categories) === "pipette";
  const incrementValues = [
    ...new Set(
      Object.entries(product.specifications || {})
        .filter(([key]) => key.trim().toLowerCase() === "increment")
        .map(([, value]) => value)
        .filter(
          (value) => typeof value === "number" || typeof value === "string",
        )
        .map(String)
        .filter(Boolean),
    ),
  ];
  const keySpecs = {
    volumeRange: volumeRange(product),
    increment:
      incrementValues.length === 1 ? incrementValues[0] : "Not specified",
    channel: channelLabel(product.channels),
    autoclavable:
      product.autoclave_type ||
      (product.is_autoclavable ? "Autoclavable" : "Not specified"),
  };
  const summarySpecs = pipette
    ? [
        { label: "Volume range", value: keySpecs.volumeRange },
        { label: "Increment", value: keySpecs.increment },
        { label: "Channels", value: keySpecs.channel },
        { label: "Autoclavable", value: keySpecs.autoclavable },
      ].filter((row) => row.value !== "Not specified")
    : specRows(product.specifications).slice(0, 3);
  return { pipette, keySpecs, summarySpecs };
}
export function productListItem(
  product: CatalogueProduct,
  categories: readonly Category[] = [],
): ProductListItem {
  const family = categoryLabel(product);
  const { pipette, keySpecs, summarySpecs } = technicalFacts(
    product,
    categories,
  );
  return {
    id: product.id,
    slug: product.slug,
    brandLabel: product.brands?.name || "",
    typeLabel: product.mechanism || product.categories?.name || "",
    title: product.title,
    description: product.short_description || product.description || "",
    modelNumber: product.model_number || undefined,
    specs: summarySpecs
      .slice(0, 3)
      .map((row) => (pipette ? row.value : row.label + ": " + row.value)),
    family,
    subtype: product.mechanism || undefined,
    channelType:
      pipette && product.channels > 0
        ? product.channels > 1
          ? "Multichannel"
          : "Single Channel"
        : undefined,
    volumeRange:
      pipette && keySpecs.volumeRange !== "Not specified"
        ? keySpecs.volumeRange
        : undefined,
    imageUrl: product.images[0],
  };
}
export function productDetail(
  product: Product,
  all: readonly Pick<Product, "id" | "slug" | "category_id">[] = [],
  categories: readonly Category[] = [],
): ProductDetailItem {
  const specifications = [
    ...specRows(product.specifications),
    ...specRows(product.accuracy_tolerances, "Tolerance"),
  ];
  const { keySpecs, summarySpecs } = technicalFacts(product, categories);
  return {
    id: product.id,
    slug: product.slug,
    title: product.title,
    brand: product.brands?.name || "",
    typeLabel: product.mechanism || product.categories?.name || "",
    shortOverview: product.short_description || "",
    productCode: product.model_number || "",
    category: product.categories?.name || "",
    keySpecs,
    summarySpecs,
    categoryFilter: categoryLabel(product),
    longOverview: paragraphs(product.description),
    specifications,
    features: (product.features || []).map((title, index) => ({
      num: String(index + 1).padStart(2, "0"),
      title,
      desc: "",
    })),
    applications: product.applications || [],
    downloads: product.datasheet_url
      ? [
          {
            title: "Product datasheet",
            format: "PDF",
            size: "",
            url: product.datasheet_url,
          },
        ]
      : [],
    relatedSlugs: all
      .filter(
        (other) =>
          other.id !== product.id && other.category_id === product.category_id,
      )
      .slice(0, 3)
      .map((other) => other.slug),
    images: product.images,
  };
}
export function blogPost(
  article: BlogArticle | Omit<BlogArticle, "content">,
): BlogPost {
  const content = "content" in article ? article.content : null;
  const minutes =
    article.read_time_minutes ||
    (content && Math.max(1, Math.ceil(content.split(/\s+/).length / 200)));
  return {
    id: article.id,
    slug: article.slug,
    title: article.title,
    excerpt: article.excerpt || "",
    body: content ? content.split("\n\n") : [],
    coverImage: article.cover_image || undefined,
    category: article.category || "Articles",
    tags: article.tags,
    author: { name: article.author, role: "Editorial team" },
    publishedDate: article.published_at || article.created_at,
    readingTime: minutes ? `${minutes} min read` : "",
    featured: false,
  };
}
export function brandCard(brand: Brand): BrandListingCard {
  return {
    id: brand.id,
    slug: brand.slug,
    name: brand.name,
    badge: brand.tagline || "",
    logoClass: ["labxe", "ssciences", "danwer"].includes(brand.slug)
      ? (brand.slug as "labxe" | "ssciences" | "danwer")
      : undefined,
    shortIntro: brand.description || "",
    tags: [],
    logoUrl: brand.logo_url || undefined,
  };
}
export function brandDetail(
  brand: Brand,
  products: CatalogueProduct[],
  resources: Resource[],
): BrandDetailItem {
  return {
    id: brand.id,
    slug: brand.slug,
    name: brand.name,
    brandLogoClass: brand.slug,
    badge: "",
    tagline: brand.tagline || "",
    shortIntro: brand.description || "",
    tags: [],
    aboutStory: paragraphs(brand.description),
    facts: [],
    featuredProducts: products
      .filter((p) => p.brand_id === brand.id)
      .slice(0, 6)
      .map((p) => ({
        id: p.id,
        slug: p.slug,
        title: p.title,
        brandTag: brand.name,
        imageUrl: p.images[0],
        description: p.short_description || "",
        typeLabel: p.mechanism || "",
      })),
    capabilities: [],
    resources: resources
      .filter((r) => r.brand_id === brand.id && r.file_url)
      .map((r) => ({
        id: r.id,
        title: r.title,
        format: "PDF",
        size: r.file_size_kb ? `${r.file_size_kb} KB` : "",
        url: r.file_url!,
      })),
    officialWebsiteUrl: brand.website || "",
  };
}
export function resourceItem(resource: Resource): ResourceItem {
  const categories: Record<string, ResourceItem["category"]> = {
    brochure: "catalogue",
    manual: "manual",
    datasheet: "datasheet",
    certificate: "quality",
    other: "guide",
  };
  return {
    id: resource.id,
    title: resource.title,
    category: categories[resource.type],
    brand: resource.brands?.slug || "all",
    format: "PDF",
    fileSize: resource.file_size_kb ? `${resource.file_size_kb} KB` : "",
    description: resource.description || "",
    url: resource.file_url || undefined,
  };
}
