import PublicFrame from "@/components/layout/PublicFrame";
import { getPublishedArticle, getArticleSummaries } from "@/lib/cms/public";
import { notFound } from "next/navigation";
import BlogDetailApp from "@/features/blog/BlogDetailApp";
import { blogPost } from "@/lib/cms/presentation";
import { sharedImage } from "@/lib/cms/page-metadata";
import { metaDescription } from "@/lib/seo/text";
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
    description: metaDescription(post.meta_description || post.excerpt),
    alternates: { canonical: `/blog/${slug}` },
    ...(await sharedImage(post.cover_image, post.title)),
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
