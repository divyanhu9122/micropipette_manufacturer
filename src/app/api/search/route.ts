import type { NextRequest } from "next/server";
import {
  getSearchProducts,
  getBrands,
  getCategories,
  getArticleSummaries,
  getPageSummaries,
} from "@/lib/cms/public";
import { searchPublishedContent } from "@/lib/cms/search";
export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q")?.trim() || "";
  const headers = { "Cache-Control": "no-store" };
  if (!query) return Response.json({ items: [] }, { headers });
  if (query.length > 200)
    return Response.json(
      { error: "Search is too long." },
      { status: 400, headers },
    );
  try {
    const [products, brands, categories, articles, pages] = await Promise.all([
      getSearchProducts(),
      getBrands(),
      getCategories(),
      getArticleSummaries(),
      getPageSummaries(),
    ]);
    return Response.json(
      {
        items: searchPublishedContent(
          { products, brands, categories, articles, pages },
          query,
        ).slice(0, 200),
      },
      { headers },
    );
  } catch {
    return Response.json(
      { error: "Search is temporarily unavailable." },
      { status: 503, headers },
    );
  }
}
