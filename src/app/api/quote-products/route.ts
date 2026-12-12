import { getProductLinks } from "@/lib/cms/public";

export async function GET() {
  // Keep the list in the tagged CMS cache only. A browser copy can outlive
  // an unpublish event and cause the form to offer a discontinued item.
  const headers = { "Cache-Control": "no-store" };
  try {
    const products = await getProductLinks();
    return Response.json(
      products.map(({ title }) => title),
      { headers },
    );
  } catch {
    return Response.json([], { status: 503, headers });
  }
}
