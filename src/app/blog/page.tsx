import type { Metadata } from "next";
import PublicFrame from "@/components/layout/PublicFrame";
import { getArticleSummaries } from "@/lib/cms/public";
import BlogListingApp from "@/features/blog/BlogListingApp";
import { blogPost } from "@/lib/cms/presentation";
export const revalidate = 300;
export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Articles & technical guides",
    description:
      "Articles and technical guides on choosing, using and maintaining micropipettes and other laboratory liquid handling equipment.",
    alternates: { canonical: "/blog" },
    // Keep the page out of search results until something is published.
    robots: (await getArticleSummaries()).length ? undefined : { index: false },
  };
}
export default async function BlogPage() {
  const articles = await getArticleSummaries();
  return (
    <PublicFrame>
      <BlogListingApp posts={articles.map(blogPost)} />
    </PublicFrame>
  );
}
