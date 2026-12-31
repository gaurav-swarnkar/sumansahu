import { Link, useSearchParams } from "react-router-dom";
import PageFrame from "../components/PageFrame";
import { pages } from "../data/seo";
import { formatDate, linksOut, postDate, postImage, postSlug, readingMinutes, usePosts, type Post } from "../lib/posts";
import { usePageMeta } from "../lib/usePageMeta";

/* /blog: list of the articles published in the workshop (Blog). ?category=ux shows one category. */

function PostLink({ post, className, children }: { post: Post; className: string; children: React.ReactNode }) {
  return linksOut(post) ? (
    <a href={post.url} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  ) : (
    <Link to={`/blog/${postSlug(post)}`} className={className}>
      {children}
    </Link>
  );
}

function Facts({ post }: { post: Post }) {
  return (
    <p className="text-[15px] font-medium text-muted">
      {post.category && <span className="text-rose">{post.category}, </span>}
      {formatDate(postDate(post))}
      {", "}
      {linksOut(post) ? `on ${new URL(post.url).hostname.replace(/^www\./, "")}` : `${readingMinutes(post)} min read`}
    </p>
  );
}

function PostList({ posts }: { posts: Post[] }) {
  const [first, ...older] = posts;
  const image = postImage(first);
  return (
    <>
      <article className="mt-12 lg:mt-16">
        <PostLink post={first} className={`group grid items-center gap-8 rounded-[28px] bg-white p-6 sm:p-10 ${image ? "lg:grid-cols-2 lg:gap-12" : ""}`}>
          <div>
            <Facts post={first} />
            <h2 className="mt-4 text-balance text-[clamp(28px,4vw,44px)] font-bold leading-[1.1] tracking-[-0.025em] transition-colors group-hover:text-brand">{first.title}</h2>
            {first.summary && <p className="mt-4 max-w-[52ch] text-pretty text-lg leading-relaxed text-ink-soft">{first.summary}</p>}
          </div>
          {image && <img src={image} alt="" className="aspect-[3/2] w-full rounded-2xl object-cover object-top max-lg:-order-1" />}
        </PostLink>
      </article>
      {older.length > 0 && (
        <ul className="mt-6">
          {older.map((post) => (
            <li key={post.id} className="border-b border-ink/15">
              <PostLink post={post} className="group grid gap-2 py-8 lg:grid-cols-[1fr_auto] lg:gap-x-12">
                <h2 className="text-balance text-[clamp(22px,2.6vw,28px)] font-semibold leading-tight tracking-[-0.015em] transition-colors group-hover:text-brand">{post.title}</h2>
                <div className="lg:order-none lg:pt-1.5 lg:text-right">
                  <Facts post={post} />
                </div>
                {post.summary && <p className="max-w-[60ch] text-pretty leading-relaxed text-ink-soft">{post.summary}</p>}
              </PostLink>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

/** The categories that have articles. Not shown for a single one. */
function Categories({ posts, current }: { posts: Post[]; current: string | null }) {
  const used = [...new Map(posts.filter((p) => p.category_slug).map((p) => [p.category_slug!, p.category!]))];
  if (used.length < 2) return null;
  return (
    <nav aria-label="Categories" className="mt-8">
      <ul className="flex flex-wrap gap-2">
        {[[null, "All"] as const, ...used].map(([slug, name]) => (
          <li key={slug}>
            <Link
              to={slug ? `/blog?category=${slug}` : "/blog"}
              aria-current={slug === current ? "true" : undefined}
              className={`flex min-h-11 items-center rounded-full px-5 font-medium transition-colors ${slug === current ? "bg-brand text-white" : "bg-white text-ink hover:text-brand"}`}
            >
              {name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default function BlogPage() {
  usePageMeta(pages["/blog"], "/blog");
  const { posts, failed } = usePosts();
  const wanted = useSearchParams()[0].get("category");
  const current = posts?.some((p) => p.category_slug === wanted) ? wanted : null;
  const shown = current ? posts!.filter((p) => p.category_slug === current) : posts;
  return (
    <PageFrame>
      <h1 className="text-[clamp(44px,7vw,80px)] font-bold leading-none tracking-[-0.035em]">Blog</h1>
      <p className="mt-4 max-w-[40ch] text-pretty text-xl leading-relaxed text-ink-soft">Notes on UX, product design and designing with AI.</p>
      {posts && <Categories posts={posts} current={current} />}
      {shown && shown.length > 0 ? <PostList posts={shown} /> : (posts || failed) && <p className="mt-12 border-t border-ink/15 pt-8 text-lg text-muted">{failed ? "The posts didn't load. Please refresh the page in a moment." : "No posts yet."}</p>}
    </PageFrame>
  );
}
