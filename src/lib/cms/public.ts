import "server-only";
import { cache } from "react";
import { detailTag, relatedTag, publicCacheSeconds } from "./public-cache";
import { unstable_cache } from "next/cache";
import { createPublicSupabaseClient } from "./client";
import { getCatalogueConfig } from "@/lib/config/supabase";
import type {
  Banner,
  Brand,
  Category,
  Product,
  CatalogueProduct,
  RelatedCatalogueProduct,
  BlogArticle,
  Resource,
} from "@/types/cms";

export type CmsPage = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  body: string;
  image_url: string | null;
  is_active: boolean;
  meta_title: string | null;
  meta_description: string | null;
  updated_at: string;
};
export type CmsSetting = {
  id: string;
  key: string;
  value: Record<string, string | null>;
  is_public: boolean;
};
export type PublicContent = {
  products: Product[];
  brands: Brand[];
  categories: Category[];
  articles: BlogArticle[];
  resources: Resource[];
  pages: CmsPage[];
  settings: CmsSetting[];
};

async function publishedRows<T>(
  table: string,
  flag: string,
  selection = "*",
  featured = false,
): Promise<T[]> {
  const client = createPublicSupabaseClient();
  const rows: T[] = [];
  for (let start = 0; ; start += 500) {
    let query = client.from(table).select(selection).eq(flag, true);
    if (featured) query = query.eq("is_featured", true);
    query = ["products", "brands", "categories", "banners"].includes(table)
      ? query.order("sort_order")
      : query.order("created_at", { ascending: false });
    const { data, error } = await query.order("id").range(start, start + 499);
    // Until the banner table is set up, the home page keeps its standard banners.
    if (table === "banners" && error?.code === "PGRST205") return [];
    if (error) throw new Error("Public content is temporarily unavailable.");
    rows.push(...(data as unknown as T[]));
    if (data.length < 500) break;
  }
  return rows;
}

const publicKey = getCatalogueConfig()?.url || "unconfigured";
function collection<T>(
  table: string,
  flag: string,
  selection = "*",
  featured = false,
) {
  return unstable_cache(
    async (): Promise<T[]> =>
      getCatalogueConfig()
        ? publishedRows<T>(table, flag, selection, featured)
        : [],
    [
      "public-collection-v4",
      publicKey,
      table,
      flag,
      selection,
      String(featured),
    ],
    { revalidate: publicCacheSeconds, tags: ["public-cms", "cms-" + table] },
  );
}

export const getProducts = collection<Product>(
  "products",
  "is_active",
  "*,brands(id,slug,name),categories(id,slug,name,parent_id)",
);
const catalogueFields =
  "id,slug,title,model_number,brand_id,category_id,description,short_description,volume_min,volume_max,volume_unit,channels,is_autoclavable,autoclave_type,mechanism,specifications,images,is_featured,brands(id,slug,name),categories(id,slug,name,parent_id)";
export const getCatalogueProducts = collection<CatalogueProduct>(
  "products",
  "is_active",
  catalogueFields,
);
export const getFeaturedCatalogue = collection<CatalogueProduct>(
  "products",
  "is_active",
  catalogueFields,
  true,
);

export type SearchProduct = Pick<
  Product,
  "id" | "title" | "slug" | "short_description" | "description" | "model_number"
> & {
  brands?: { name: string } | null;
  categories?: { name: string } | null;
};
export const getSearchProducts = collection<SearchProduct>(
  "products",
  "is_active",
  "id,title,slug,short_description,description,model_number,brands(name),categories(name)",
);
export const getQuoteOptions = collection<
  Pick<
    Product,
    "slug" | "title" | "model_number" | "images" | "categories" | "brands"
  >
>(
  "products",
  "is_active",
  "slug,title,model_number,images,categories(name),brands(name)",
);
export const getBanners = collection<Banner>(
  "banners",
  "is_active",
  "id,title,label,description,image_url,button_text,button_link,second_button_text,second_button_link",
);
export const getBrands = collection<Brand>("brands", "is_active");
export const getCategories = collection<Category>("categories", "is_active");
export const getArticleSummaries = collection<Omit<BlogArticle, "content">>(
  "blog_articles",
  "is_published",
  "id,slug,title,excerpt,author,cover_image,tags,category,read_time_minutes,is_published,published_at,meta_title,meta_description,created_at,updated_at",
);
export const getResources = collection<Resource>(
  "resources",
  "is_public",
  "*,brands(name,slug)",
);
export const getPageSummaries = collection<
  Pick<CmsPage, "id" | "title" | "slug" | "description" | "updated_at">
>("pages", "is_active", "id,slug,title,description,updated_at");
export const getSettings = collection<CmsSetting>("settings", "is_public");
export const getProductLinks = collection<
  Pick<Product, "slug" | "title" | "updated_at">
>("products", "is_active", "slug,title,updated_at");
const brandLinks = collection<Pick<Brand, "slug" | "name">>(
  "brands",
  "is_active",
  "slug,name",
);
const categoryLinks = collection<Pick<Category, "slug" | "name">>(
  "categories",
  "is_active",
  "slug,name",
);

export async function getNavigation() {
  const [brands, categories] = await Promise.all([
    brandLinks(),
    categoryLinks(),
  ]);
  return { brands, categories };
}

// React shares one lookup between metadata and body during a render.
// Next persists the anonymous result, including misses, until a matching edit.
function publishedDetail<T>(table: string, flag: string, selection = "*") {
  return cache(async (slug: string): Promise<T | null> => {
    if (!getCatalogueConfig() || !/^[a-z0-9-]{1,160}$/.test(slug)) return null;
    return unstable_cache(
      async () => {
        const { data, error } = await createPublicSupabaseClient()
          .from(table)
          .select(selection)
          .eq("slug", slug)
          .eq(flag, true)
          .maybeSingle();
        if (error)
          throw new Error("Public content is temporarily unavailable.");
        return data as unknown as T | null;
      },
      ["public-detail-v4", publicKey, table, flag, selection, slug],
      {
        revalidate: publicCacheSeconds,
        tags: ["public-cms", detailTag(table), detailTag(table, slug)],
      },
    )();
  });
}

export const getPublishedProduct = publishedDetail<Product>(
  "products",
  "is_active",
  "*,brands(id,slug,name),categories(id,slug,name,parent_id)",
);
export const getPublishedPage = publishedDetail<CmsPage>("pages", "is_active");
export const getPublishedArticle = publishedDetail<BlogArticle>(
  "blog_articles",
  "is_published",
);

export async function getRelatedProducts(id: string, categoryId: string) {
  // All products in one category share the same candidates. Fetch one
  // extra so the current product can be removed without a separate query.
  const candidates = await unstable_cache(
    async () => {
      const { data, error } = await createPublicSupabaseClient()
        .from("products")
        .select(
          "id,slug,title,category_id,images,short_description,mechanism,brands(name),categories(name)",
        )
        .eq("is_active", true)
        .eq("category_id", categoryId)
        .order("sort_order")
        .order("id")
        .limit(4);
      if (error)
        throw new Error("Related products are temporarily unavailable.");
      return data as unknown as RelatedCatalogueProduct[];
    },
    ["related-products-v4", publicKey, categoryId],
    {
      revalidate: publicCacheSeconds,
      tags: ["public-cms", relatedTag(), relatedTag(categoryId)],
    },
  )();
  return candidates.filter((product) => product.id !== id).slice(0, 3);
}
