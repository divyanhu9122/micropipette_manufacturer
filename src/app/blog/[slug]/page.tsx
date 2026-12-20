import PublicFrame from "@/components/layout/PublicFrame";
import { getPublishedArticle, getArticleSummaries } from "@/lib/cms/public";
import { notFound } from "next/navigation";
import BlogDetailApp from "@/features/blog/BlogDetailApp";
import { blogPost } from "@/lib/cms/presentation";
export const revalidate = 300;
type Props = { params: Promise<{ slug: string }> };
export async function generateStaticParams() {
  return (await getArticleSummaries()).map(({ slug }) => ({ slug }));
}
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const post = await getPublishedArticle(slug);
  if (!post) notFound();
  return {
    title: post.meta_title || post.title,
    description: post.meta_description || post.excerpt || undefined,
    alternates: { canonical: `/blog/${slug}` },
  };
}
export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const [post, articles] = await Promise.all([
    getPublishedArticle(slug),
    getArticleSummaries(),
  ]);
  if (!post) notFound();
  return (
    <PublicFrame>
      <BlogDetailApp
        post={blogPost(post)}
        relatedPosts={articles
          .filter((p) => p.id !== post.id)
          .slice(0, 3)
          .map(blogPost)}
      />
    </PublicFrame>
  );
}
