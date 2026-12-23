import { getQuoteOptions, getCategories, getBrands } from "@/lib/cms/public";
import type { Metadata } from "next";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import UniversalQuoteApp from "@/features/products/universal-quote/UniversalQuoteApp";

export const metadata: Metadata = {
  title: "Request Quote",
  description:
    "Universal quotation request for micropipettes, bottle top dispensers, laboratory balances, bulk OEM manufacturing, and distributor pricing.",
  alternates: {
    canonical: "/request-quote",
  },
};

export default async function RequestQuotePage() {
  const [products, categories, brands] = await Promise.all([
    getQuoteOptions(),
    getCategories(),
    getBrands(),
  ]);
  return (
    <main>
      <Header />
      <UniversalQuoteApp
        products={products.map((product) => ({
          id: product.slug,
          name: product.title,
          model: product.model_number || undefined,
          category: product.categories?.name || "",
          brand: product.brands?.name || "",
          image: product.images?.[0],
        }))}
        categories={categories.map((category) => category.name)}
        brands={brands.map((brand) => brand.name)}
      />
      <Footer />
    </main>
  );
}
