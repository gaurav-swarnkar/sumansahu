import Markdown from "react-markdown";
import { Link, useParams } from "react-router-dom";
import remarkGfm from "remark-gfm";
import PageFrame from "../components/PageFrame";
import { notFound } from "../data/seo";
import { formatDate, linksOut, postDate, postSlug, readingMinutes, usePosts } from "../lib/posts";
import { usePageMeta } from "../lib/usePageMeta";
import NotFoundPage from "./NotFoundPage";

/* /blog/<title>-<number>: one article. The number at the end finds it, so a new title never breaks old links. */
export default function BlogPostPage() {
  const { slug = "" } = useParams();
  const { posts, failed } = usePosts();
  const id = Number(slug.match(/(\d+)$/)?.[1]);
  const post = posts?.find((p) => p.id === id && !linksOut(p));
  const next = posts?.find((p) => p.id !== id && !linksOut(p));
  usePageMeta(post ? { title: `${post.seo_title || post.title} | Suman Sahu`, description: post.seo_description || post.summary } : posts ? notFound : undefined, post ? `/blog/${postSlug(post)}` : `/blog/${slug}`);

  if (posts && !post) return <NotFoundPage />;
  return (
    <PageFrame>
      {failed && <p className="mx-auto max-w-[680px] text-lg">The article didn't load. Please refresh the page in a moment.</p>}
      {post && (
        <article className="mx-auto max-w-[680px]">
          <Link to="/blog" className="font-semibold text-rose underline-offset-8 hover:underline">
            All articles
          </Link>
          {post.category && (
            <p className="mt-8 font-semibold text-muted">
              <Link to={`/blog?category=${post.category_slug}`} className="underline-offset-4 hover:text-brand hover:underline">
                {post.category}
              </Link>
            </p>
          )}
          <h1 className={`${post.category ? "mt-2" : "mt-8"} text-balance text-[clamp(34px,5.6vw,56px)] font-bold leading-[1.06] tracking-[-0.03em]`}>{post.title}</h1>
          <p className="mt-6 font-medium text-muted">
            By{" "}
            <Link to="/about" className="text-ink underline-offset-4 hover:underline">
              Suman Sahu
            </Link>
            , <time dateTime={postDate(post)}>{formatDate(postDate(post))}</time>, {readingMinutes(post)} min read
          </p>
          {post.cover && <img src={post.cover} alt={post.cover_alt ?? ""} className="mt-10 w-full rounded-2xl" />}
          <div className="article mt-10">
            <Markdown
              remarkPlugins={[remarkGfm]}
              components={{
                // the page has its own main heading
                h1: ({ children }) => <h2>{children}</h2>,
                img: ({ src, alt }) => <img src={src} alt={alt ?? ""} loading="lazy" />,
                a: ({ href, children }) => (
                  <a href={href} {...(/^https?:\/\/(?!sumansahu\.in)/.test(href ?? "") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                    {children}
                  </a>
                ),
              }}
            >
              {post.body}
            </Markdown>
          </div>
          {next && (
            <Link to={`/blog/${postSlug(next)}`} className="group mt-16 block rounded-[28px] bg-white p-8">
              <span className="font-medium text-muted">Read next</span>
              <span className="mt-2 block text-balance text-2xl font-bold leading-tight tracking-[-0.02em] transition-colors group-hover:text-brand">{next.title}</span>
            </Link>
          )}
        </article>
      )}
    </PageFrame>
  );
}
