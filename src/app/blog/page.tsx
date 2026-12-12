import PublicFrame from "@/components/layout/PublicFrame";
import { getArticleSummaries } from "@/lib/cms/public";
import BlogListingApp from "@/features/blog/BlogListingApp";
import { blogPost } from "@/lib/cms/presentation";
export const revalidate = 300;
export const metadata = {
  title: "Articles & technical guides",
  alternates: { canonical: "/blog" },
};
export default async function BlogPage() {
  const articles = await getArticleSummaries();
  return (
    <PublicFrame>
      <BlogListingApp posts={articles.map(blogPost)} />
    </PublicFrame>
  );
}
