import { Link } from "react-router-dom";
import PageFrame from "../components/PageFrame";
import { PROFILES, pages } from "../data/seo";
import { formatDate, linksOut, postDate, postImage, postSlug, readingMinutes, usePosts, type Post } from "../lib/posts";
import { usePageMeta } from "../lib/usePageMeta";

/* /blog: list of the articles published in the workshop (Website > Blogs). */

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

/** Shown until the first article is published, or when the articles can't be loaded. */
function NoPosts({ failed }: { failed: boolean }) {
  return (
    <div className="mt-12 rounded-[28px] bg-white p-8 sm:p-12">
      <h2 className="text-[clamp(24px,3vw,32px)] font-bold leading-tight tracking-[-0.02em]">{failed ? "The articles didn't load." : "The first article is on its way."}</h2>
      <p className="mt-3 max-w-[46ch] text-lg leading-relaxed text-ink-soft">
        {failed ? "Please refresh the page in a moment." : "Until then, the case studies show how the work gets done."}
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
        <Link to="/projects" className="rounded-full bg-brand px-6 py-3.5 font-semibold leading-none text-white transition-colors hover:bg-brand-600">
          See projects
        </Link>
        <a href={PROFILES.medium} target="_blank" rel="noopener noreferrer" className="font-semibold text-rose underline-offset-8 hover:underline">
          Read on Medium
        </a>
      </div>
    </div>
  );
}

export default function BlogPage() {
  usePageMeta(pages["/blog"], "/blog");
  const { posts, failed } = usePosts();
  return (
    <PageFrame>
      <h1 className="text-[clamp(44px,7vw,80px)] font-bold leading-none tracking-[-0.035em]">Blog</h1>
      <p className="mt-4 max-w-[40ch] text-pretty text-xl leading-relaxed text-ink-soft">Notes on UX, product design and designing with AI.</p>
      {posts && posts.length > 0 ? <PostList posts={posts} /> : (posts || failed) && <NoPosts failed={failed} />}
    </PageFrame>
  );
}
