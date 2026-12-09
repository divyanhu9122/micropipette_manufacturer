import "server-only";
import { unstable_cache } from "next/cache";
import { createPublicSupabaseClient } from "./client";
import { getSupabasePublicConfig } from "@/lib/config/supabase";
import type {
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
): Promise<T[]> {
  const client = createPublicSupabaseClient();
  const rows: T[] = [];
  for (let start = 0; ; start += 500) {
    let query = client.from(table).select(selection).eq(flag, true);
    query = ["products", "brands", "categories"].includes(table)
      ? query.order("sort_order")
      : query.order("created_at", { ascending: false });
    const { data, error } = await query.order("id").range(start, start + 499);
    if (error) throw new Error("Public content is temporarily unavailable.");
    rows.push(...(data as unknown as T[]));
    if (data.length < 500) break;
  }
  return rows;
}

const publicKey = process.env.NEXT_PUBLIC_SUPABASE_URL || "unconfigured";
function collection<T>(table: string, flag: string, selection = "*") {
  return unstable_cache(
    async (): Promise<T[]> =>
      getSupabasePublicConfig() ? publishedRows<T>(table, flag, selection) : [],
    ["public-collection-v3", publicKey, table, selection],
    { revalidate: 60, tags: ["public-cms", "cms-" + table] },
  );
}

export const getProducts = collection<Product>(
  "products",
  "is_active",
  "*,brands(id,slug,name),categories(id,slug,name,parent_id)",
);
export const getCatalogueProducts = collection<CatalogueProduct>(
  "products",
  "is_active",
  "id,slug,title,model_number,brand_id,category_id,description,short_description,volume_min,volume_max,volume_unit,channels,is_autoclavable,autoclave_type,mechanism,specifications,images,is_featured,brands(id,slug,name),categories(id,slug,name,parent_id)",
);
export const getQuoteOptions = collection<
  Pick<Product, "slug" | "title" | "model_number" | "categories" | "brands">
>(
  "products",
  "is_active",
  "slug,title,model_number,categories(name),brands(name)",
);
export const getBrands = collection<Brand>("brands", "is_active");
export const getCategories = collection<Category>("categories", "is_active");
export const getArticles = collection<BlogArticle>(
  "blog_articles",
  "is_published",
);
export const getResources = collection<Resource>(
  "resources",
  "is_public",
  "*,brands(name,slug)",
);
export const getPages = collection<CmsPage>("pages", "is_active");
export const getSettings = collection<CmsSetting>("settings", "is_public");
export const getProductLinks = collection<Pick<Product, "slug" | "title">>(
  "products",
  "is_active",
  "slug,title",
);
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
  const [products, brands, categories] = await Promise.all([
    getProductLinks(),
    brandLinks(),
    categoryLinks(),
  ]);
  return { products, brands, categories };
}
const productSelection =
  "*,brands(id,slug,name),categories(id,slug,name,parent_id)";
export const getPublishedProduct = unstable_cache(
  async (slug: string): Promise<Product | null> => {
    if (!getSupabasePublicConfig() || !/^[a-z0-9-]{1,160}$/.test(slug))
      return null;
    const { data, error } = await createPublicSupabaseClient()
      .from("products")
      .select(productSelection)
      .eq("slug", slug)
      .eq("is_active", true)
      .maybeSingle();
    if (error)
      throw new Error("Public product information is temporarily unavailable.");
    return data as unknown as Product | null;
  },
  ["public-product-v3", publicKey],
  {
    revalidate: 60,
    tags: ["public-cms", "cms-products", "cms-brands", "cms-categories"],
  },
);

export const getRelatedProducts = unstable_cache(
  async (
    id: string,
    categoryId: string,
  ): Promise<RelatedCatalogueProduct[]> => {
    const { data, error } = await createPublicSupabaseClient()
      .from("products")
      .select(
        "id,slug,title,category_id,images,short_description,mechanism,brands(name),categories(name)",
      )
      .eq("is_active", true)
      .eq("category_id", categoryId)
      .neq("id", id)
      .order("sort_order")
      .order("id")
      .limit(3);
    if (error) throw new Error("Related products are temporarily unavailable.");
    return data as unknown as RelatedCatalogueProduct[];
  },
  ["related-products-v3", publicKey],
  {
    revalidate: 60,
    tags: ["public-cms", "cms-products", "cms-brands", "cms-categories"],
  },
);
